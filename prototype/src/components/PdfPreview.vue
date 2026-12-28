<script setup>
defineProps({
  document: { type: Object, required: true },
  resizing: Boolean,
});
</script>

<template>
  <div class="pdf-preview">
    <iframe
      :key="document.pdf"
      :title="document.title"
      :src="document.pdf + '#view=FitH&pagemode=none'"
      :style="{ pointerEvents: resizing ? 'none' : 'auto' }"
    />
  </div>
</template>

<style scoped>
.pdf-preview { display: flex; flex-direction: column; flex: 1; min-height: 0; }
iframe { flex: 1; width: 100%; min-height: 0; border: 0; }
</style>
