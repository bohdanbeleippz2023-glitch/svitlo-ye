<script setup>
import { getAppStatus } from '../config.js'

const status = getAppStatus()
</script>

<template>
  <p class="app-status" :class="status.id" data-testid="app-status">{{ status.label }}</p>
</template>

<style scoped>
.app-status {
  padding: 0.125rem 0.75rem;
  border: 1px solid var(--line);
  border-radius: 1rem;
  color: var(--soft);
  font-size: 0.875rem;
  white-space: nowrap;
}

/* Неробочу версію видно одразу. */
.development,
.preview {
  border-color: var(--out);
  background: var(--out);
  color: var(--on-light);
  font-weight: 600;
}
</style>
