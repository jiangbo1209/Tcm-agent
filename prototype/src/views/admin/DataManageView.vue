<template>
  <div class="admin-page">
    <div class="mgmt-body">
      <LiteratureLibrary
        v-if="activeKind === 'literature'"
        embedded
        :initial-record-id="recordId"
        @cancel="handleEditorCancel"
        @saved="handleEditorSaved"
      />
      <ProtocolLibrary
        v-else-if="activeKind === 'protocol'"
        embedded
        :initial-record-id="recordId"
        @cancel="handleEditorCancel"
        @saved="handleEditorSaved"
      />
      <CaseLibrary
        v-else
        embedded
        :initial-record-id="recordId"
        @cancel="handleEditorCancel"
        @saved="handleEditorSaved"
      />
    </div>
  </div>
</template>

<script setup>
import { computed } from "vue";
import { useRoute, useRouter } from "vue-router";
import LiteratureLibrary from "./LiteratureLibrary.vue";
import CaseLibrary from "./CaseLibrary.vue";
import ProtocolLibrary from "./ProtocolLibrary.vue";

const route = useRoute();
const router = useRouter();

const activeKind = computed(() => {
  const kind = String(route.query.kind || "");
  if (kind === "case" || kind === "protocol") return kind;
  return "literature";
});
const recordId = computed(() => String(route.query.record || ""));

function isFromSources() {
  return String(route.query.from || "") === "sources";
}

function handleEditorCancel() {
  if (!isFromSources()) return;
  router.push({ path: "/admin/sources/resources", query: { restore: "1" } });
}

function handleEditorSaved() {
  if (!isFromSources()) return;
  router.replace({ path: "/admin/data", query: { kind: activeKind.value } });
}
</script>

<style scoped>
.admin-page { width: 100%; height: 100%; padding: 24px 32px; display: flex; flex-direction: column; }

.mgmt-body { flex: 1 1 auto; min-height: 0; display: flex; }
</style>
