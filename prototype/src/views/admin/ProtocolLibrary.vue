<template>
  <div class="admin-page" :class="{ 'is-embedded': embedded }">
    <div class="toolbar">
      <div class="search-bar">
        <input
          v-model="searchQuery"
          type="text"
          class="search-input"
          placeholder="搜索方案名称、发布机构或编号..."
        />
        <button v-if="searchQuery" class="btn-clear" @click="searchQuery = ''">清除</button>
      </div>
      <div class="filters">
        <div class="filter-group">
          <label>方案类型</label>
          <select v-model="filterType" class="filter-select">
            <option value="">全部</option>
            <option v-for="opt in typeOptions" :key="opt" :value="opt">{{ opt }}</option>
          </select>
        </div>
        <div class="filter-group">
          <label>状态</label>
          <select v-model="filterStatus" class="filter-select">
            <option value="">全部</option>
            <option v-for="(meta, key) in DOR_STATUS_META" :key="key" :value="key">{{ meta.label }}</option>
          </select>
        </div>
        <span class="result-count">共 {{ filteredRecords.length }} 条</span>
      </div>
    </div>

    <div class="table-wrap">
      <table class="pool-table">
        <thead>
          <tr>
            <th class="col-id">ID</th>
            <th class="col-title">方案名称</th>
            <th class="col-org">发布机构 / 起草人</th>
            <th class="col-num">年份</th>
            <th class="col-type">方案类型</th>
            <th class="col-level">证据等级</th>
            <th class="col-conf">置信度</th>
            <th class="col-status">状态</th>
            <th class="col-actions">操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="record in pagedList" :key="record.id" class="row-clickable" @click="openDetail(record)">
            <td class="cell-id">{{ record.id }}</td>
            <td class="cell-title" :title="record.values.lit_1">{{ record.values.lit_1 || "—" }}</td>
            <td class="cell-org" :title="record.values.lit_2">{{ record.values.lit_2 || "—" }}</td>
            <td class="cell-num">{{ record.values.lit_3 || "—" }}</td>
            <td class="cell-type">
              <span class="badge badge-type">{{ record.values.lit_4 || "—" }}</span>
            </td>
            <td class="cell-type">{{ record.values.lit_5 || "—" }}</td>
            <td>
              <span class="conf" :class="confClass(record.confidence)">{{ formatPct(record.confidence) }}</span>
            </td>
            <td>
              <span class="badge" :class="statusMeta(record.status).cls">{{ statusMeta(record.status).label }}</span>
            </td>
            <td class="cell-actions">
              <button class="btn-sm btn-view" @click.stop="openDetail(record)">查看详情</button>
            </td>
          </tr>
          <tr v-if="filteredRecords.length === 0">
            <td colspan="9" class="empty-row">暂无方案记录</td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="pager-bar">
      <div class="page-size">
        <span>每页</span>
        <select v-model.number="pageSize" class="filter-select">
          <option v-for="n in PAGE_SIZES" :key="n" :value="n">{{ n }}</option>
        </select>
        <span>条</span>
      </div>
      <span class="page-info">第 {{ page }} / {{ pageCount }} 页 · 共 {{ filteredRecords.length }} 条</span>
      <div class="pager-btns">
        <button class="btn-sm" :disabled="page <= 1" @click="page--">上一页</button>
        <button class="btn-sm" :disabled="page >= pageCount" @click="page++">下一页</button>
      </div>
    </div>

    <!-- 方案详情：完整展示全部已抽取字段 -->
    <transition name="detail-fade">
      <div v-if="detailRecord" class="detail-overlay">
        <header class="detail-top">
          <div class="detail-top-main">
            <span class="detail-id">{{ detailRecord.id }}</span>
            <span class="badge" :class="statusMeta(detailRecord.status).cls">
              {{ statusMeta(detailRecord.status).label }}
            </span>
            <span class="detail-meta">
              置信度
              <span class="conf" :class="confClass(detailRecord.confidence)">
                {{ formatPct(detailRecord.confidence) }}
              </span>
            </span>
            <span class="detail-meta">更新于 {{ detailRecord.updated_at }}</span>
            <span class="detail-meta">已抽取 {{ filledFieldCount }} / {{ PROTOCOL_FIELD_COUNT }} 字段</span>
          </div>
          <div class="detail-actions">
            <button class="btn-sm" type="button" @click="prevRecord">上一条</button>
            <button class="btn-sm" type="button" @click="nextRecord">下一条</button>
            <button class="btn-ghost" type="button" @click="closeDetail">关闭</button>
          </div>
        </header>

        <div class="detail-body">
          <section class="detail-hero">
            <div>
              <span class="hero-eyebrow">方案库 · {{ detailRecord.values.lit_4 || "方案" }}</span>
              <h1 class="hero-title">{{ detailRecord.values.lit_1 }}</h1>
            </div>
            <div class="hero-meta">
              <span><strong>发布机构</strong>{{ detailRecord.values.lit_2 || "—" }}</span>
              <span><strong>发布年份</strong>{{ detailRecord.values.lit_3 || "—" }}</span>
              <span><strong>方案类型</strong>{{ detailRecord.values.lit_4 || "—" }}</span>
              <span><strong>证据等级</strong>{{ detailRecord.values.lit_5 || "—" }}</span>
            </div>
          </section>

          <section
            v-for="group in visibleGroups"
            :key="group.label"
            class="detail-card"
          >
            <div class="card-head">
              <h2>{{ group.label }}</h2>
              <span class="card-hint">{{ group.fields.length }} 个字段</span>
            </div>
            <dl class="field-grid">
              <div v-for="field in group.fields" :key="field.key" class="field-row">
                <dt>{{ field.label }}</dt>
                <dd>{{ valueOf(field.key) }}</dd>
              </div>
            </dl>
          </section>

          <section v-if="detailOriginal" class="detail-card source-card">
            <div class="card-head">
              <h2>原文摘录</h2>
              <span class="card-hint">{{ detailOriginal.source }}</span>
            </div>
            <pre class="source-body">{{ detailOriginal.body }}</pre>
          </section>
        </div>
      </div>
    </transition>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue";
import {
  PROTOCOL_GROUPS,
  PROTOCOL_FIELD_COUNT,
} from "../../constants/dorFields";
import { PROTOCOL_RECORDS, protocolOriginal } from "../../data/protocolMock";
import { DOR_STATUS_META } from "../../data/dorMock";

const props = defineProps({
  embedded: { type: Boolean, default: false },
  initialRecordId: { type: String, default: "" },
});

const emit = defineEmits(["cancel"]);

const records = ref(PROTOCOL_RECORDS.map((r) => ({ ...r, values: { ...r.values } })));
const searchQuery = ref("");
const filterType = ref("");
const filterStatus = ref("");
const PAGE_SIZES = [10, 20, 50, 100];
const page = ref(1);
const pageSize = ref(10);

const typeOptions = computed(() => {
  const set = new Set();
  for (const r of records.value) {
    if (r.values.lit_4) set.add(r.values.lit_4);
  }
  return [...set];
});

const filteredRecords = computed(() => {
  const q = searchQuery.value.trim().toLowerCase();
  return records.value.filter((r) => {
    if (filterType.value && r.values.lit_4 !== filterType.value) return false;
    if (filterStatus.value && r.status !== filterStatus.value) return false;
    if (!q) return true;
    const haystack = [r.id, r.values.lit_1, r.values.lit_2, r.values.lit_5]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();
    return haystack.includes(q);
  });
});

const pageCount = computed(() =>
  Math.max(1, Math.ceil(filteredRecords.value.length / pageSize.value)),
);
const pagedList = computed(() => {
  const start = (page.value - 1) * pageSize.value;
  return filteredRecords.value.slice(start, start + pageSize.value);
});

watch([filterType, filterStatus, searchQuery, pageSize], () => {
  page.value = 1;
});
watch(pageCount, (n) => {
  if (page.value > n) page.value = n;
});

function statusMeta(status) {
  return DOR_STATUS_META[status] || { label: status || "—", cls: "badge-default" };
}
function formatPct(value) {
  const num = Number(value);
  if (!Number.isFinite(num)) return "—";
  return Math.round(num * 100) + "%";
}
function confClass(value) {
  const num = Number(value);
  if (!Number.isFinite(num)) return "conf-low";
  if (num >= 0.85) return "conf-high";
  if (num >= 0.6) return "conf-mid";
  return "conf-low";
}

const detailRecord = ref(null);
const visibleGroups = computed(() => {
  if (!detailRecord.value) return [];
  return PROTOCOL_GROUPS.map((group) => ({
    label: group.label,
    fields: group.fields.filter((field) => hasValue(detailRecord.value.values[field.key])),
  })).filter((group) => group.fields.length > 0);
});
const filledFieldCount = computed(() => {
  if (!detailRecord.value) return 0;
  return PROTOCOL_GROUPS.reduce(
    (n, group) =>
      n + group.fields.filter((field) => hasValue(detailRecord.value.values[field.key])).length,
    0,
  );
});
const detailOriginal = computed(() =>
  detailRecord.value ? protocolOriginal(detailRecord.value) : null,
);

function hasValue(value) {
  return value !== undefined && value !== null && String(value).trim() !== "";
}
function valueOf(key) {
  const value = detailRecord.value?.values?.[key];
  if (Array.isArray(value)) return value.join("、");
  return hasValue(value) ? value : "—";
}

function openDetail(record) {
  detailRecord.value = record;
}
function closeDetail() {
  detailRecord.value = null;
  emit("cancel");
}
function stepRecord(delta) {
  if (!detailRecord.value) return;
  const list = filteredRecords.value.length ? filteredRecords.value : records.value;
  const idx = list.findIndex((r) => r.id === detailRecord.value.id);
  const next = list[(idx + delta + list.length) % list.length];
  if (next) detailRecord.value = next;
}
function prevRecord() {
  stepRecord(-1);
}
function nextRecord() {
  stepRecord(1);
}

function handleKeydown(e) {
  if (!detailRecord.value) return;
  if (e.key === "Escape") closeDetail();
  if (e.key === "ArrowLeft") prevRecord();
  if (e.key === "ArrowRight") nextRecord();
}

onMounted(() => {
  window.addEventListener("keydown", handleKeydown);
  if (props.initialRecordId) {
    const target = records.value.find((r) => r.id === props.initialRecordId);
    if (target) openDetail(target);
  }
});
onBeforeUnmount(() => {
  window.removeEventListener("keydown", handleKeydown);
});
</script>

<style scoped>
.admin-page { width: 100%; padding: 24px 32px; }
.admin-page.is-embedded { padding: 0; flex: 1; min-height: 0; display: flex; flex-direction: column; }

.toolbar { display: flex; align-items: center; justify-content: space-between; gap: 16px; flex-wrap: wrap; flex-shrink: 0; margin-bottom: 14px; }
.search-bar { display: flex; gap: 8px; flex: 1; max-width: 380px; }
.search-input { flex: 1; padding: 8px 12px; border: 1px solid #d0d0d0; border-radius: 6px; font-size: 13px; outline: none; transition: border-color 0.2s; }
.search-input:focus { border-color: #00796b; }
.btn-clear { padding: 8px 12px; border: 1px solid #d0d0d0; border-radius: 6px; background: #fff; font-size: 13px; color: #666; cursor: pointer; }
.btn-clear:hover { background: #f5f5f5; }

.filters { display: flex; align-items: center; gap: 18px; flex-wrap: wrap; }
.filter-group { display: flex; align-items: center; gap: 6px; font-size: 12px; color: #666; }
.filter-group label { white-space: nowrap; font-weight: 500; }
.filter-select { padding: 5px 8px; border: 1px solid #d0d0d0; border-radius: 4px; font-size: 12px; color: #333; outline: none; background: #fff; }
.filter-select:focus { border-color: #00796b; }
.result-count { font-size: 12px; color: #888; white-space: nowrap; }

.table-wrap { flex: 1 1 auto; min-height: 0; overflow: auto; border: 1px solid #e8e8e8; border-radius: 8px; }
.pool-table { width: 100%; border-collapse: collapse; font-size: 13px; }
.pool-table th { text-align: left; padding: 10px 12px; background: #f5f5f5; color: #666; font-weight: 500; border-bottom: 2px solid #e0e0e0; white-space: nowrap; }
.pool-table td { padding: 10px 12px; border-bottom: 1px solid #eee; color: #333; vertical-align: middle; }
.pool-table tbody tr:last-child td { border-bottom: none; }
.row-clickable { cursor: pointer; transition: background 0.15s; }
.row-clickable:hover { background: #f0f7f6; }

.col-id { width: 100px; }
.col-title { min-width: 320px; }
.col-org { min-width: 180px; }
.col-num { width: 64px; }
.col-type { min-width: 100px; }
.col-level { min-width: 110px; }
.col-conf { width: 82px; }
.col-status { width: 90px; }
.col-actions { width: 104px; }
.cell-id { color: #888; font-size: 12px; white-space: nowrap; }
.cell-title { max-width: 480px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: #1a1a2e; }
.cell-org { max-width: 220px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: #666; }
.cell-num { white-space: nowrap; }
.cell-type { white-space: nowrap; }
.cell-actions { white-space: nowrap; }
.empty-row { text-align: center; color: #999; padding: 48px 12px !important; }

.badge { display: inline-block; padding: 2px 8px; border-radius: 4px; font-size: 12px; white-space: nowrap; }
.badge-extracted { background: #e8f5e9; color: #2e7d32; }
.badge-review { background: #fff8e1; color: #f57f17; }
.badge-failed { background: #ffebee; color: #c62828; }
.badge-default { background: #f5f5f5; color: #666; }
.badge-type { background: #e3f2fd; color: #1565c0; }
.conf { font-size: 12px; font-weight: 600; }
.conf-high { color: #2e7d32; }
.conf-mid { color: #ef6c00; }
.conf-low { color: #c62828; }

.btn-sm { padding: 3px 10px; border: 1px solid #d0d0d0; border-radius: 4px; font-size: 12px; background: #fff; cursor: pointer; }
.btn-view { color: #00796b; border-color: #b2dfdb; }
.btn-view:hover { background: #e0f2f1; }
.btn-ghost { padding: 5px 14px; border: 1px solid #d0d0d0; border-radius: 6px; background: #fff; font-size: 12px; color: #666; cursor: pointer; }
.btn-ghost:hover { background: #f5f5f5; }

.pager-bar { display: flex; align-items: center; gap: 12px; margin-top: 14px; flex-wrap: wrap; flex-shrink: 0; }
.page-size { display: flex; align-items: center; gap: 6px; font-size: 12px; color: #666; }
.page-info { font-size: 12px; color: #888; margin-left: auto; }
.pager-btns { display: flex; gap: 8px; }
.pager-btns .btn-sm:disabled { opacity: 0.45; cursor: not-allowed; }

/* ───────── 方案详情页 ───────── */
.detail-overlay { position: fixed; inset: 0; z-index: 100; background: #f6f8f8; display: flex; flex-direction: column; }
.detail-top { flex-shrink: 0; height: 58px; padding: 0 24px; display: flex; align-items: center; justify-content: space-between; gap: 18px; background: #fff; border-bottom: 1px solid #e8e8e8; }
.detail-top-main { display: flex; align-items: center; gap: 12px; min-width: 0; flex-wrap: wrap; }
.detail-id { font-family: ui-monospace, Consolas, monospace; font-size: 12px; color: #888; }
.detail-meta { display: inline-flex; align-items: center; gap: 6px; font-size: 12px; color: #777; }
.detail-actions { display: flex; align-items: center; gap: 8px; flex-shrink: 0; }

.detail-body { flex: 1; min-height: 0; overflow-y: auto; padding: 22px 32px 40px; }
.detail-hero { background: #fff; border: 1px solid #e6eceb; border-radius: 12px; padding: 22px 24px; display: flex; justify-content: space-between; gap: 24px; flex-wrap: wrap; margin-bottom: 16px; }
.hero-eyebrow { font-size: 12px; color: #00796b; font-weight: 600; letter-spacing: 0.02em; }
.hero-title { margin: 8px 0 0; font-size: 22px; line-height: 1.45; color: #172b28; max-width: 860px; }
.hero-meta { display: grid; grid-template-columns: repeat(2, minmax(180px, 1fr)); gap: 10px 26px; align-content: center; font-size: 12px; color: #4b5f5b; }
.hero-meta span { display: flex; flex-direction: column; gap: 2px; }
.hero-meta strong { font-size: 11px; color: #8a9a96; font-weight: 500; }

.detail-card { background: #fff; border: 1px solid #e6eceb; border-radius: 12px; padding: 18px 22px; margin-bottom: 14px; }
.card-head { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; margin-bottom: 14px; }
.card-head h2 { margin: 0; font-size: 15px; color: #1f3b36; }
.card-hint { font-size: 11px; color: #8a9a96; }
.source-body { margin: 0; padding: 14px 16px; border-radius: 8px; background: #f7faf9; color: #344a46; font-size: 12px; line-height: 1.8; white-space: pre-wrap; font-family: inherit; }
.field-grid { margin: 0; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0 28px; }
.field-row { display: grid; grid-template-columns: 150px minmax(0, 1fr); gap: 12px; padding: 9px 0; border-bottom: 1px dashed #eef2f1; align-items: start; }
.field-row:last-child { border-bottom: none; }
.field-row dt { color: #7b8c88; font-size: 12px; }
.field-row dd { margin: 0; color: #263b37; font-size: 12.5px; line-height: 1.65; word-break: break-word; white-space: pre-wrap; }

.detail-fade-enter-active, .detail-fade-leave-active { transition: opacity 0.18s ease; }
.detail-fade-enter-from, .detail-fade-leave-to { opacity: 0; }

@media (max-width: 1100px) {
  .field-grid { grid-template-columns: 1fr; }
}
</style>
