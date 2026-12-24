<script setup>
import { computed } from 'vue'
import { useSelectedDevices } from '../composables/useSelectedDevices.js'
import { devices } from '../data/devices.js'
import { getTotalLoad } from '../domain/load.js'

const { selectedIds } = useSelectedDevices()
const totalLoad = computed(() => getTotalLoad(devices, selectedIds.value))
</script>

<template>
  <section class="catalog" aria-labelledby="catalog-title">
    <h2 id="catalog-title">Що має працювати без світла?</h2>
    <p class="catalog-hint">
      Вибери прилади. Потужність вказана приблизно, це типові середні значення.
    </p>

    <ul class="device-grid" role="list">
      <li v-for="device in devices" :key="device.id">
        <label class="device-card">
          <input v-model="selectedIds" type="checkbox" :value="device.id" />
          <span class="device-name">{{ device.name }}</span>
          <span class="device-watts">{{ device.averageWatts }} Вт</span>
        </label>
      </li>
    </ul>

    <p class="total" aria-live="polite" aria-atomic="true">
      Разом: <strong>{{ totalLoad }} Вт</strong>
    </p>
  </section>
</template>

<style scoped>
.catalog-hint {
  margin-top: 0.5rem;
  color: var(--text-muted);
}

.device-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 16rem), 1fr));
  gap: 0.75rem;
  margin: 1.5rem 0;
  padding: 0;
  list-style: none;
}

.device-card {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  min-height: 4rem;
  padding: 0.75rem 1rem;
  border: 1px solid var(--card-border);
  border-radius: 0.75rem;
  background: var(--card);
  cursor: pointer;
  transition:
    background-color 0.2s,
    border-color 0.2s,
    box-shadow 0.2s;
}

.device-card:hover {
  border-color: var(--warm);
}

.device-card:has(input:checked) {
  border-color: var(--warm);
  background: var(--card-lit);
  box-shadow: 0 0 1.25rem rgb(255 198 92 / 25%);
}

.device-card:has(input:focus-visible) {
  outline: 3px solid var(--text);
  outline-offset: 3px;
}

.device-card input {
  flex: none;
  width: 1.25rem;
  height: 1.25rem;
  margin: 0;
  accent-color: var(--warm);
  cursor: pointer;
}

/* Видимий фокус показує вся картка. */
.device-card input:focus-visible {
  outline: none;
}

.device-name {
  flex: 1;
}

.device-watts {
  color: var(--text-muted);
  white-space: nowrap;
}

.device-card:has(input:checked) .device-watts,
.total strong {
  color: var(--warm);
}

.total {
  font-size: 1.25rem;
}

@media (prefers-reduced-motion: reduce) {
  .device-card {
    transition: none;
  }
}
</style>
