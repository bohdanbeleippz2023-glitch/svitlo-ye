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
