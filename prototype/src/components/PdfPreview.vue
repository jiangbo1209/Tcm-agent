<script setup>
defineProps({
  document: { type: Object, required: true },
  resizing: Boolean,
});
</script>

<template>
  <div class="pdf-preview">
    <a :href="document.pdf" target="_blank" rel="noopener">在新窗口打开 PDF ↗</a>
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
a { align-self: flex-end; padding: 6px 12px; color: var(--teal, #00796b); font-size: 12px; }
iframe { flex: 1; width: 100%; min-height: 0; border: 0; }
</style>
