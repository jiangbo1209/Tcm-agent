<template>
  <div class="admin-page">
    <div class="mgmt-body">
      <LiteratureLibrary v-if="activeKind === 'literature'" embedded :initial-record-id="recordId" />
      <CaseLibrary v-else embedded :initial-record-id="recordId" />
    </div>
  </div>
</template>

<script setup>
import { computed } from "vue";
import { useRoute } from "vue-router";
import LiteratureLibrary from "./LiteratureLibrary.vue";
import CaseLibrary from "./CaseLibrary.vue";

const route = useRoute();

const activeKind = computed(() => (route.query.kind === "case" ? "case" : "literature"));
const recordId = computed(() => String(route.query.record || ""));
</script>

<style scoped>
.admin-page { width: 100%; height: 100%; padding: 24px 32px; display: flex; flex-direction: column; }

.mgmt-body { flex: 1 1 auto; min-height: 0; display: flex; }
</style>
