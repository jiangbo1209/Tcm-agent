<template>
  <div class="admin-page search-page">
    <div class="search-layout">
      <aside v-if="searched" class="filter-panel card">
        <div class="filter-panel-head">
          <h2>筛选</h2>
          <button v-if="activeFilterCount" class="filter-clear" type="button" @click="clearFilters">清空</button>
        </div>

        <div class="filter-group">
          <h3>来源类别</h3>
          <label v-for="opt in kindOptions" :key="opt.key" class="filter-option">
            <input
              type="checkbox"
              :checked="kinds.includes(opt.key)"
              @change="toggleKind(opt.key)"
            />
            <span class="opt-label">{{ opt.label }}</span>
            <span class="opt-count">{{ opt.count }}</span>
          </label>
        </div>

        <div class="filter-group">
          <h3>研究类型</h3>
          <label v-for="opt in studyTypeOptions" :key="opt.value" class="filter-option">
            <input
              type="checkbox"
              :checked="filters.studyType === opt.value"
              @change="pickSingle('studyType', opt.value)"
            />
            <span class="opt-label">{{ opt.label }}</span>
            <span class="opt-count">{{ opt.count }}</span>
          </label>
          <p v-if="studyTypeOptions.length === 0" class="filter-empty">暂无选项</p>
        </div>

        <div class="filter-group">
          <h3>中医证候</h3>
          <label v-for="opt in syndromeOptions" :key="opt.value" class="filter-option">
            <input
              type="checkbox"
              :checked="filters.syndrome === opt.value"
              @change="pickSingle('syndrome', opt.value)"
            />
            <span class="opt-label">{{ opt.label }}</span>
            <span class="opt-count">{{ opt.count }}</span>
          </label>
          <p v-if="syndromeOptions.length === 0" class="filter-empty">暂无选项</p>
        </div>

        <div class="filter-group">
          <h3>年度</h3>
          <label v-for="opt in yearOptions" :key="opt.value" class="filter-option">
            <input
              type="checkbox"
              :checked="filters.year === opt.value"
              @change="pickSingle('year', opt.value)"
            />
            <span class="opt-label">{{ opt.label }}</span>
            <span class="opt-count">{{ opt.count }}</span>
          </label>
        </div>
      </aside>

      <section class="search-main">
        <div class="search-bar card">
          <input
            v-model="keyword"
            class="search-input"
            type="text"
            placeholder="输入关键词、论文标题、证型、方剂…"
            @keydown.enter="search"
          />
          <button class="btn-primary" type="button" @click="search">搜索</button>
        </div>

        <div v-if="searched" class="result-summary">
          共 <strong>{{ results.length }}</strong> 条结果
        </div>

        <div class="result-area">
          <div v-if="!searched" class="empty-state">
            <p class="empty-title">输入关键词检索 DOR 文献与病案</p>
            <p class="empty-desc">支持按题名、作者、证型、方剂、方案等任意字段匹配</p>
          </div>

          <div v-else-if="results.length === 0" class="empty-state">
            <p class="empty-title">未找到匹配记录</p>
            <p class="empty-desc">请调整关键词或左侧筛选条件</p>
          </div>

          <template v-else>
            <article v-for="item in results" :key="item.key" class="card result-card">
              <div class="result-main">
                <div class="result-title-row">
                  <span class="badge" :class="kindBadge(item.kind)">
                    {{ kindLabel(item.kind) }}
                  </span>
                  <span class="result-id">{{ item.id }}</span>
                  <h3 class="result-title">{{ item.title }}</h3>
                </div>
                <div class="result-meta">
                  <span>{{ item.subtitle }}</span>
                  <span v-if="item.tagA">{{ item.citation ? "研究类型" : tagALabel(item.kind) }}：{{ item.tagA }}</span>
                  <span v-if="item.tagB">{{ tagBLabel(item.kind) }}：{{ item.tagB }}</span>
                  <span class="meta-muted">更新于 {{ item.updatedAt }}</span>
                </div>
                <p class="hit-line">
                  <span class="hit-label">命中</span>
                  <span class="hit-text">{{ item.hitText }}</span>
                </p>
              </div>
              <button class="btn-sm teal" type="button" @click="detail = item">查看详情</button>
            </article>
          </template>
        </div>
      </section>
    </div>

    <div v-if="detail" class="drawer-mask" @click.self="detail = null">
      <aside
        class="detail-drawer"
        :class="{ resizing: drawerResizing }"
        :style="{ width: drawerWidth + 'px' }"
      >
        <div
          class="drawer-resizer"
          title="拖动调整宽度，双击恢复默认"
          @pointerdown.prevent="startDrawerResize"
          @dblclick="resetDrawerWidth"
        ></div>
        <header class="drawer-head">
          <div>
            <span class="badge" :class="kindBadge(detail.kind)">
              {{ kindLabel(detail.kind) }}
            </span>
            <strong>{{ detail.id }}</strong>
          </div>
          <button class="drawer-close" type="button" @click="detail = null">×</button>
        </header>
        <div class="drawer-body">
          <h2 class="drawer-title">{{ detail.title }}</h2>
          <section v-if="detail.summary" class="drawer-group">
            <h3>研究要点 · 待复核</h3>
            <p>{{ detail.summary }}</p>
            <small>{{ detail.source }} · {{ detail.file }}</small>
          </section>
          <div v-for="group in detailGroups" :key="group.label" class="drawer-group">
            <h3>{{ group.label }}</h3>
            <dl>
              <template v-for="field in group.fields" :key="field.key">
                <template v-if="detail.values[field.key]">
                  <dt>{{ field.label }}</dt>
                  <dd>{{ detail.values[field.key] }}</dd>
                </template>
              </template>
            </dl>
          </div>
        </div>
      </aside>
    </div>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, reactive, ref } from "vue";
import { LIT_RECORDS, CASE_RECORDS } from "../../data/dorMock";
import { PROTOCOL_RECORDS } from "../../data/protocolMock";
import {
  LIT_GROUPS,
  CASE_GROUPS,
  PROTOCOL_GROUPS,
  flattenGroups,
} from "../../constants/dorFields";


const FIELD_LABELS = Object.fromEntries(
  [...flattenGroups(LIT_GROUPS), ...flattenGroups(CASE_GROUPS), ...flattenGroups(PROTOCOL_GROUPS)]
    .map((f) => [f.key, f.label]),
);

const keyword = ref("");
const searched = ref(false);
const kinds = ref(["lit", "case", "protocol"]);
const filters = reactive({ studyType: "", syndrome: "", year: "" });
const detail = ref(null);

const KIND_META = {
  lit: { label: "文献", cls: "badge-teal", tagA: "研究类型", tagB: "证型名称" },
  case: { label: "病案", cls: "badge-warn", tagA: "不孕情况", tagB: "中医证候诊断" },
  protocol: { label: "方案", cls: "badge-protocol", tagA: "研究类型", tagB: "证型名称" },
};
function kindLabel(kind) {
  return KIND_META[kind]?.label || kind;
}
function kindBadge(kind) {
  return KIND_META[kind]?.cls || "badge-teal";
}
function tagALabel(kind) {
  return KIND_META[kind]?.tagA || "类型";
}
function tagBLabel(kind) {
  return KIND_META[kind]?.tagB || "中医证候";
}

function buildRecords() {
  const lit = LIT_RECORDS.map((r) => ({
    key: `lit-${r.id}`,
    id: r.id,
    kind: "lit",
    title: r.values.lit_1 || r.id,
    subtitle: `${r.values.lit_2 || "未知作者"} · ${r.values.lit_3 || "—"}`,
    tagA: r.values.lit_4 || "",
    tagB: r.values.lit_15 || "",
    updatedAt: r.updated_at || "—",
    values: r.values,
    summary: r.summary,
    source: r.source,
    file: r.file,
  }));
  const cs = CASE_RECORDS.map((r) => ({
    key: `case-${r.id}`,
    id: r.id,
    kind: "case",
    citation: r.citation,
    title: r.citation?.lit_1 || `病案 ${r.id}`,
    subtitle: `${r.values.age || "—"} 岁 · ${r.values.tcm_diagnosis || "未分型"}`,
    tagA: r.citation?.lit_4 || r.values.infertility || "",
    tagB: r.values.tcm_diagnosis || "",
    updatedAt: r.updated_at || "—",
    values: r.values,
    summary: r.summary,
    source: r.source,
    file: r.file,
  }));
  const protocols = PROTOCOL_RECORDS.map((r) => ({
    key: `protocol-${r.id}`,
    id: r.id,
    kind: "protocol",
    title: r.values.lit_1 || r.id,
    subtitle: `${r.values.lit_2 || "未知机构"} · ${r.values.lit_3 || "—"}`,
    tagA: r.values.lit_4 || "",
    tagB: r.values.lit_15 || "",
    updatedAt: r.updated_at || "—",
    values: r.values,
    summary: r.summary,
    source: r.source,
    file: r.file,
  }));
  return [...lit, ...cs, ...protocols];
}

const allRecords = buildRecords();

function textOf(rec) {
  return [rec.summary, rec.source, ...Object.values(rec.citation || {}), ...Object.values(rec.values)]
    .map((v) => (Array.isArray(v) ? v.join(" ") : String(v ?? "")))
    .join(" ")
    .toLowerCase();
}

const keywordMatches = computed(() => {
  if (!searched.value) return [];
  const words = keyword.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return allRecords;
  return allRecords.filter((rec) => {
    const hay = `${rec.id} ${textOf(rec)}`.toLowerCase();
    return words.every((w) => hay.includes(w));
  });
});

const results = computed(() =>
  keywordMatches.value
    .filter((rec) => kinds.value.includes(rec.kind))
    .filter((rec) => !filters.studyType || rec.tagA === filters.studyType)
    .filter((rec) => !filters.syndrome || rec.tagB === filters.syndrome)
    .filter((rec) => !filters.year || String(rec.citation?.lit_3 || rec.values.lit_3 || "") === filters.year)
    .map((rec) => {
      const words = keyword.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
      const hit = Object.entries(rec.values).find(([, v]) => {
        const s = Array.isArray(v) ? v.join(" ") : String(v ?? "");
        return words.some((w) => s.toLowerCase().includes(w));
      });
      return {
        ...rec,
        hitText: hit
          ? `${FIELD_LABELS[hit[0]] || hit[0]}：${Array.isArray(hit[1]) ? hit[1].join("、") : hit[1]}`.slice(0, 90)
          : rec.summary || "标题/编号匹配",
      };
    }),
);

const filterBase = computed(() => keywordMatches.value);
const countBy = (predicate) => filterBase.value.filter(predicate).length;

const kindOptions = computed(() => [
  { key: "lit", label: "文献", count: countBy((r) => r.kind === "lit") },
  { key: "case", label: "病案", count: countBy((r) => r.kind === "case") },
  { key: "protocol", label: "方案", count: countBy((r) => r.kind === "protocol") },
]);

const studyTypeOptions = computed(() => {
  const map = new Map();
  for (const rec of filterBase.value.filter((r) => r.kind === "lit" || r.kind === "protocol")) {
    if (!rec.tagA) continue;
    map.set(rec.tagA, (map.get(rec.tagA) || 0) + 1);
  }
  return [...map.entries()].map(([value, count]) => ({ value, label: value, count }));
});

const syndromeOptions = computed(() => {
  const map = new Map();
  for (const rec of filterBase.value) {
    if (!rec.tagB) continue;
    map.set(rec.tagB, (map.get(rec.tagB) || 0) + 1);
  }
  return [...map.entries()].map(([value, count]) => ({ value, label: value, count }));
});

const yearOptions = computed(() => {
  const map = new Map();
  for (const rec of filterBase.value) {
    const y = rec.citation?.lit_3 || rec.values.lit_3;
    if (!y) continue;
    map.set(String(y), (map.get(String(y)) || 0) + 1);
  }
  return [...map.entries()]
    .sort((a, b) => String(b[0]).localeCompare(String(a[0])))
    .map(([value, count]) => ({ value, label: value, count }));
});

const activeFilterCount = computed(
  () =>
    (kinds.value.length === 3 ? 0 : 1) +
    (filters.studyType ? 1 : 0) +
    (filters.syndrome ? 1 : 0) +
    (filters.year ? 1 : 0),
);

const detailGroups = computed(() => {
  if (!detail.value) return [];
  const groups =
    detail.value.kind === "protocol"
      ? PROTOCOL_GROUPS
      : detail.value.kind === "case"
        ? CASE_GROUPS
        : LIT_GROUPS;
  return groups.map((group) => ({
    label: group.label,
    fields: flattenGroups([group]),
  })).filter(group => group.fields.some(f => detail.value.values[f.key]));
});

/* ── 详情抽屉拖动缩放 ── */
const drawerWidth = ref(560);
const drawerResizing = ref(false);

function startDrawerResize() {
  drawerResizing.value = true;
  window.addEventListener("pointermove", onDrawerResize);
  window.addEventListener("pointerup", stopDrawerResize);
}
function onDrawerResize(e) {
  const max = Math.max(520, window.innerWidth * 0.92);
  drawerWidth.value = Math.min(max, Math.max(420, window.innerWidth - e.clientX));
}
function stopDrawerResize() {
  drawerResizing.value = false;
  window.removeEventListener("pointermove", onDrawerResize);
  window.removeEventListener("pointerup", stopDrawerResize);
}
function resetDrawerWidth() {
  drawerWidth.value = 560;
}
onBeforeUnmount(stopDrawerResize);

function search() {
  searched.value = true;
}

function toggleKind(key) {
  if (kinds.value.includes(key)) {
    if (kinds.value.length === 1) return;
    kinds.value = kinds.value.filter((k) => k !== key);
  } else {
    kinds.value = [...kinds.value, key];
  }
}

function pickSingle(field, value) {
  filters[field] = filters[field] === value ? "" : value;
}

function clearFilters() {
  kinds.value = ["lit", "case", "protocol"];
  filters.studyType = "";
  filters.syndrome = "";
  filters.year = "";
}
</script>

<style scoped>
.search-layout {
  display: flex;
  gap: 16px;
  align-items: flex-start;
  min-height: calc(100vh - 48px);
}

.filter-panel {
  width: 230px;
  flex-shrink: 0;
  padding: 14px 16px;
  position: sticky;
  top: 0;
}
.filter-panel-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 10px; }
.filter-panel-head h2 { margin: 0; font-size: 14px; }
.filter-clear { border: none; background: transparent; color: var(--teal); font-size: 11px; cursor: pointer; }
.filter-group { padding: 10px 0; border-top: 1px dashed var(--line); }
.filter-group:first-of-type { border-top: none; }
.filter-group h3 { margin: 0 0 8px; font-size: 12px; color: var(--ink-500); font-weight: 600; }
.filter-option { display: flex; align-items: center; gap: 8px; padding: 4px 0; font-size: 12px; color: var(--ink-700); cursor: pointer; }
.filter-option input { accent-color: var(--teal); }
.opt-label { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.opt-count { font-size: 10px; color: var(--ink-400); }
.filter-empty { margin: 4px 0; font-size: 11px; color: var(--ink-400); }

.search-main { flex: 1; min-width: 0; display: flex; flex-direction: column; min-height: calc(100vh - 48px); }
.search-bar { display: flex; gap: 10px; padding: 12px 14px; margin-bottom: 10px; }
.search-input { flex: 1; padding: 9px 12px; border: 1px solid #d0d0d0; border-radius: 8px; font-size: 13px; outline: none; }
.search-input:focus { border-color: var(--teal); }
.result-summary { font-size: 12px; color: var(--ink-400); margin-bottom: 8px; }
.result-summary strong { color: var(--teal-dark); }

.result-area { flex: 1; display: flex; flex-direction: column; gap: 10px; }
.empty-state { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px; color: var(--ink-400); padding: 60px 0; }
.empty-title { margin: 0; font-size: 14px; color: var(--ink-500); }
.empty-desc { margin: 0; font-size: 12px; }

.result-card { display: flex; align-items: flex-start; gap: 14px; padding: 14px 16px; }
.result-main { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 6px; }
.result-title-row { display: flex; align-items: center; gap: 8px; min-width: 0; }
.result-id { font-size: 11px; color: var(--ink-400); font-family: ui-monospace, Consolas, monospace; }
.result-title { margin: 0; font-size: 14px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.result-meta { display: flex; gap: 14px; flex-wrap: wrap; font-size: 11px; color: var(--ink-500); }
.meta-muted { color: var(--ink-400); }
.hit-line { margin: 0; display: flex; gap: 6px; font-size: 11px; color: var(--ink-500); }
.hit-label { flex-shrink: 0; padding: 0 6px; border-radius: 4px; background: #fff7e6; color: #b06a00; }
.hit-text { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

.drawer-mask { position: fixed; inset: 0; background: rgba(0, 0, 0, 0.35); z-index: 80; display: flex; justify-content: flex-end; }
.detail-drawer { position: relative; width: 560px; max-width: 92vw; height: 100%; background: #fff; display: flex; flex-direction: column; box-shadow: -8px 0 30px rgba(0, 0, 0, 0.15); }
.detail-drawer.resizing { user-select: none; }
.drawer-resizer { position: absolute; left: 0; top: 0; bottom: 0; width: 10px; cursor: col-resize; touch-action: none; z-index: 3; }
.drawer-resizer::after { content: ""; position: absolute; top: 50%; left: 3px; width: 3px; height: 46px; transform: translateY(-50%); border-radius: 3px; background: #cfdcda; transition: background 0.15s; }
.drawer-resizer:hover::after, .detail-drawer.resizing .drawer-resizer::after { background: var(--teal, #00796b); }
.drawer-head { display: flex; align-items: center; justify-content: space-between; padding: 12px 16px 12px 20px; border-bottom: 1px solid var(--line); }
.drawer-head > div { display: flex; align-items: center; gap: 8px; font-size: 13px; }
.drawer-close { border: none; background: transparent; font-size: 20px; color: var(--ink-400); cursor: pointer; }
.drawer-body { flex: 1; overflow-y: auto; padding: 16px 20px; }
.drawer-title { margin: 0 0 14px; font-size: 16px; }
.drawer-group { margin-bottom: 16px; }
.drawer-group h3 { margin: 0 0 8px; font-size: 12px; color: var(--teal-dark); }
.drawer-group dl { margin: 0; display: grid; grid-template-columns: 110px 1fr; gap: 6px 10px; font-size: 12px; }
.drawer-group dt { color: var(--ink-400); }
.drawer-group dd { margin: 0; color: var(--ink-700); word-break: break-all; }
</style>
