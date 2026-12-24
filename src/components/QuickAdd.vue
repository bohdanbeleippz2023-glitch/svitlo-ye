<script setup>
import { useHome } from '../composables/useHome.js'
import { presets } from '../data/presets.js'

const QUICK_KINDS = ['coffee', 'microwave', 'computer']
const quickPresets = presets.filter((preset) => QUICK_KINDS.includes(preset.kind))

const { addDevice, hasFreeSlot } = useHome()
</script>

<template>
  <div v-if="hasFreeSlot" class="quick" role="group" aria-label="Додати одним дотиком">
    <span class="soft" aria-hidden="true">Додати одним дотиком:</span>
    <button
      v-for="preset in quickPresets"
      :key="preset.kind"
      type="button"
      @click="addDevice({ ...preset }, 'quick_add')"
    >
      <span aria-hidden="true">+</span> {{ preset.name }}
    </button>
  </div>
</template>

<style scoped>
.quick {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.625rem;
  margin-top: 0.875rem;
}

button {
  border-color: var(--light);
  color: var(--light);
}
</style>
