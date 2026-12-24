<script setup>
import { nextTick, ref } from 'vue'
import { useHome } from '../composables/useHome.js'
import { formatAddedDate } from '../domain/customDevice.js'

const { devices, isOn, toggleDevice, removeDevice, totalWatts } = useHome()
const title = ref(null)

const isCustom = (device) => device.slot !== undefined

// Кнопка зникає разом із приладом, тому фокус повертаємо на заголовок списку.
async function remove(id) {
  removeDevice(id)
  await nextTick()
  title.value.focus()
}
</script>

<template>
  <h2 id="devices-title" ref="title" tabindex="-1">Що має працювати</h2>
  <p class="soft">
    Той самий вибір, що й у будинку. Разом
    <strong data-testid="total">{{ totalWatts }} Вт</strong>
  </p>

  <ul class="devices" role="list">
    <li v-for="device in devices" :key="device.id">
      <button
        type="button"
        class="device"
        :aria-pressed="isOn(device.id)"
        @click="toggleDevice(device.id)"
      >
        <span>
          {{ device.name }}
          <small v-if="isCustom(device)" class="added">{{ formatAddedDate(device.addedAt) }}</small>
        </span>
        <span class="watts">{{ device.averageWatts }} Вт</span>
      </button>
      <button
        v-if="isCustom(device)"
        type="button"
        class="remove"
        :aria-label="`Прибрати: ${device.name}`"
        @click="remove(device.id)"
      >
        ×
      </button>
    </li>
  </ul>
</template>

<style scoped>
h2 {
  margin-bottom: 0.375rem;
}

h2:focus {
  outline: none;
}

strong {
  color: var(--light);
}

.devices {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.625rem;
  margin-block: 0.875rem 1.25rem;
  padding: 0;
  list-style: none;
}

.devices li {
  display: flex;
  gap: 0.375rem;
}

.device {
  display: flex;
  flex: 1;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  min-height: 3.5rem;
  color: var(--soft);
  text-align: left;
  overflow-wrap: anywhere;
}

.device[aria-pressed='true'] {
  border-color: var(--light);
  background: var(--light);
  color: var(--on-light);
  font-weight: 600;
}

.added {
  display: block;
  font-weight: 400;
}

.watts {
  font-weight: 400;
  white-space: nowrap;
}

.remove {
  flex: none;
  width: 2.75rem;
  padding: 0;
  font-size: 1.375rem;
}

@media (max-width: 420px) {
  .devices {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
