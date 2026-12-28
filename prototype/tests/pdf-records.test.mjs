import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { createServer } from "vite";

test("PDF 样例分库、字段及原文对应关系", async (t) => {
  const server = await createServer({ server: { middlewareMode: true, ws: false, hmr: false } });
  t.after(() => server.close());
  const load = path => server.ssrLoadModule("/src/" + path + ".js");
  const { LIT_RECORDS, CASE_RECORDS } = await load("data/dorMock");
  const { PROTOCOL_RECORDS } = await load("data/protocolMock");
  const { resolveOriginal } = await load("data/originals");
  const { etlStore } = await load("stores/etl");
  const fields = await load("constants/dorFields");
  const files = new Set();
  for (const [kind, records, groups, numbers] of [
    ["lit", LIT_RECORDS, fields.LIT_BASIC_GROUPS, ["03", "04", "06"]],
    ["case", CASE_RECORDS, fields.CASE_GROUPS, ["05"]],
    ["protocol", PROTOCOL_RECORDS, fields.PROTOCOL_GROUPS, ["01", "02", "07", "08"]],
  ]) {
    const rows = records.filter(r => r.file);
    assert.deepEqual(rows.map(r => r.id.slice(-2)).sort(), numbers);
    const schema = groups.flatMap(g => g.fields);
    for (const row of rows) {
      const doc = etlStore.get(row.id);
      assert.equal(doc.kind, kind);
      assert.equal(doc.state, "review");
      const { pdf } = resolveOriginal(doc);
      assert.ok(decodeURI(pdf).endsWith("/" + row.file));
      const bytes = readFileSync("../requirements/不同研究类型文献/" + row.file);
      assert.equal(bytes.toString("ascii", 0, 5), "%PDF-");
      files.add(row.file);
      for (const [key, value] of Object.entries(doc.values)) {
        const field = schema.find(f => f.key === key);
        assert.ok(field, key);
        if (field.options) assert.ok(field.options.includes(value), value);
      }
    }
  }
  assert.equal(files.size, 8);
});

test("按类型合并旧任务，刷新保留暂存与整批提交进度", async t => {
  const oldKey = "tcm-dor-annotation-tasks-v3";
  const rows = JSON.parse(readFileSync("src/data/literature.json", "utf8"));
  const oldTasks = rows.map(r => ({ id: `AT-${r.id}`, docIds: [r.id], status: "assigned" }));
  const cache = new Map([
    [oldKey, JSON.stringify(oldTasks)],
    ["tcm-dor-etl-doc-states-v1", JSON.stringify({ "CASE-PDF-05": "confirmed" })],
  ]);
  const previous = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    value: {
      getItem: key => cache.get(key) ?? null,
      setItem: (key, value) => cache.set(key, value),
      removeItem: key => cache.delete(key),
    },
  });
  t.after(() => {
    if (previous) Object.defineProperty(globalThis, "localStorage", previous);
    else delete globalThis.localStorage;
  });

  async function loadTasks() {
    const server = await createServer({ server: { middlewareMode: true, ws: false, hmr: false } });
    t.after(() => server.close());
    return (await server.ssrLoadModule("/src/stores/annotation.js")).annotationStore;
  }

  const store = await loadTasks();
  assert.ok(!cache.has(oldKey));
  assert.equal(store.tasks.length, 3);
  assert.equal(new Set(store.tasks.map(task => task.id)).size, 3);
  assert.deepEqual(store.tasks.map(t => t.docIds.length), [3, 1, 4]);
  for (const { id, kind } of rows) {
    const [task] = store.tasksOfDoc(id);
    assert.equal(task.kind, kind);
    assert.equal(task.assignee, "demo_annotator");
    assert.equal(task.status, "assigned");
    assert.deepEqual(task.docIds, rows.filter(r => r.kind === kind).map(r => r.id));
    assert.ok(store.assignedDocs(kind).some(doc => doc.id === id));
    assert.ok(!store.availableDocs().some(doc => doc.id === id));
  }
  const [lit] = store.tasks;
  const id = lit.docIds[0];
  store.stageItem(lit.id, { id, values: { lit_1: "修改后的题名" } });
  assert.equal(store.submitByDocs([id]), 0);
  assert.equal(store.submitByDocs(["CASE-PDF-05"]), 1);
  const refreshed = await loadTasks();
  assert.equal(refreshed.reviewTasks.length, 1);
  assert.equal(refreshed.tasks[0].drafts[id].lit_1, "修改后的题名");
  assert.equal(refreshed.submitByDocs(lit.docIds), 1);
  assert.equal(refreshed.tasks.filter(task => task.status === "assigned").length, 1);
});

test("区分合并效应、不同分母及联合治疗", () => {
  const rows = JSON.parse(readFileSync("src/data/literature.json", "utf8"));
  const get = suffix => rows.find(row => row.id === "PROTO-PDF-" + suffix).values;
  const meta = get("01");
  for (const key of ["lit_34", "lit_40", "lit_50", "lit_52"]) assert.equal(meta[key], undefined);
  assert.match(meta.lit_63, /RR 1.71/);
  assert.match(get("02").lit_60, /7\/55.*17\/46/);
  assert.match(get("02").lit_47, /6\/7.*2\/17/);
  assert.match(get("07").lit_62, /6例.*按未活产统计/);
  assert.equal(get("08").lit_18, "中西医结合");
  assert.match(get("08").lit_49, /38\/40.*31\/40/);
});
