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
