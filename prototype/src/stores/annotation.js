import literature from "../data/literature.json";
import { reactive } from "vue";
import { etlStore } from "./etl";

/**
 * 统一标注任务模型（原型）：
 * ETL review 文档 → 管理员建任务下发 → 标注员标注 → 提交 → 复核
 * 通过 → 文档 confirmed（已确认、数据可用）；驳回 → 任务进入返工箱。
 */

const now = () => new Date().toISOString().slice(0, 16).replace("T", " ");

const STORAGE_KEY = "tcm-dor-annotation-tasks-v4";

function initialTasks() {
  const createdAt = now();
  return ["lit", "case", "protocol"].map(kind => ({
    id: `AT-PDF-${kind.toUpperCase()}`,
    kind,
    assignee: "demo_annotator",
    status: "assigned",
    docIds: literature.filter(row => row.kind === kind).map(row => row.id),
    createdAt,
    rejectedAt: "",
    deadline: "",
  }));
}

let restored = null;
try {
  restored = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
} catch {
  restored = null;
}

function migrateTasks() {
  const groups = initialTasks();
  let previous;
  try {
    previous = JSON.parse(localStorage.getItem("tcm-dor-annotation-tasks-v3"));
  } catch {
    return groups;
  }
  if (!Array.isArray(previous)) return groups;

  const seedIds = new Set(literature.map(row => `AT-${row.id}`));
  for (const group of groups) {
    const entries = previous.filter(t => group.docIds.some(id => t.id === `AT-${id}`));
    if (entries.length !== group.docIds.length) continue;
    group.createdAt = entries[0].createdAt || group.createdAt;
    if (entries.every(t => t.status === entries[0].status)) {
      group.status = entries[0].status;
      group.submittedAt = entries.map(t => t.submittedAt || "").sort().pop();
      group.rejectedAt = entries.map(t => t.rejectedAt || "").sort().pop();
    } else {
      group.status = "drafting";
    }
  }
  return [...groups, ...previous.filter(t => !seedIds.has(t.id))];
}

const tasks = reactive(Array.isArray(restored) ? restored : migrateTasks());
let seq = 1 + Math.max(0, ...tasks.map(t => Number(t.id.match(/^AT-2026-(\d+)$/)?.[1] || 0)));

// 只在切换到 PDF 任务集时重置这八篇，刷新时保留后续标注进度。
if (!Array.isArray(restored)) {
  const ids = tasks.filter(t => t.id.startsWith("AT-PDF-") && t.status !== "approved")
    .flatMap(t => t.docIds).filter(id => etlStore.get(id)?.state !== "review");
  if (ids.length) etlStore.backToReview(ids);
  persist();
}

function persist() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    localStorage.removeItem("tcm-dor-annotation-tasks-v2");
    localStorage.removeItem("tcm-dor-annotation-tasks-v3");
  } catch {
    /* ignore */
  }
}

const ACTIVE = ["assigned", "drafting", "rework", "submitted"];

export const annotationStore = {
  tasks,

  /** review 且未被任何活跃任务占用的文档 */
  availableDocs() {
    const busy = new Set(
      tasks.filter((t) => ACTIVE.includes(t.status)).flatMap((t) => t.docIds),
    );
    return etlStore.docs.filter((d) => d.state === "review" && !busy.has(d.id));
  },

  /** 某类已下发给标注员的文档（assigned/drafting） */
  assignedDocs(kind) {
    const ids = new Set(
      tasks
        .filter((t) => t.kind === kind && ["assigned", "drafting"].includes(t.status))
        .flatMap((t) => t.docIds),
    );
    return etlStore.docs.filter((d) => ids.has(d.id) && d.state === "review");
  },

  tasksOfDoc(docId) {
    return tasks.filter((t) => t.docIds.includes(docId));
  },

  assign(docIds, assignee = "demo_annotator") {
    if (!docIds.length) return null;
    const docs = docIds.map((id) => etlStore.get(id)).filter(Boolean);
    if (!docs.length) return null;
    const kind = docs[0].kind;
    const task = {
      id: `AT-2026-${String(seq++).padStart(3, "0")}`,
      kind,
      assignee,
      status: "assigned",
      docIds: docs.filter((d) => d.kind === kind).map((d) => d.id),
      createdAt: now(),
      rejectedAt: "",
      deadline: "2026-12-05",
    };
    tasks.unshift(task);
    persist();
    return task;
  },

  /** 标注员提交：只提交所有条目均已处理的 assigned/drafting/rework 任务标记为 submitted */
  submitByDocs(docIds) {
    const set = new Set(docIds);
    let changed = 0;
    for (const t of tasks) {
      if (!["assigned", "drafting", "rework"].includes(t.status)) continue;
      if (t.docIds.length && t.docIds.every((id) => set.has(id))) {
        t.status = "submitted";
        t.submittedAt = now();
        changed += 1;
      }
    }
    persist();
    return changed;
  },

  stageItem(taskId, item) {
    const task = tasks.find(t => t.id === taskId);
    if (!task?.docIds.includes(item.id)) return;
    task.drafts ??= {};
    task.drafts[item.id] = { ...item.values };
    task.status = "drafting";
    persist();
  },

  approve(taskId) {
    const t = tasks.find((x) => x.id === taskId);
    if (!t) return;
    etlStore.setState(t.docIds, "confirmed", "标注复核通过，数据已确认");
    t.status = "approved";
    persist();
  },

  reject(taskId) {
    const t = tasks.find((x) => x.id === taskId);
    if (!t) return;
    t.status = "rework";
    t.rejectedAt = now();
    persist();
  },

  resubmit(taskId) {
    const t = tasks.find((x) => x.id === taskId);
    if (!t) return;
    t.status = "submitted";
    t.submittedAt = now();
    persist();
  },

  get reworkTasks() {
    return tasks.filter((t) => t.status === "rework");
  },

  get reviewTasks() {
    return tasks.filter((t) => t.status === "submitted");
  },

  get pendingAssignCount() {
    return this.availableDocs().length;
  },
};
