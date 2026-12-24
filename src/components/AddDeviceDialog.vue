<script setup>
import { computed, nextTick, reactive, ref } from 'vue'
import { track } from '../analytics/analytics.js'
import { useHome } from '../composables/useHome.js'
import { OTHER_KIND, presets } from '../data/presets.js'
import { getAverageWatts, MAX_NAME_LENGTH, MAX_WATTS } from '../domain/customDevice.js'
import { trackStep } from '../utils/logger.js'

const emit = defineEmits(['added'])
const { addDevice } = useHome()

const dialog = ref(null)
const nameInput = ref(null)
const form = reactive({ ...presets[0] })
const errors = ref({})

const averageHint = computed(() =>
  form.watts > 0 && form.minutesPerHour > 0
    ? `У середньому ${getAverageWatts(form.watts, Math.min(60, form.minutesPerHour))} Вт. Саме це число йде в розрахунок.`
    : 'Потужність зазвичай указана на наклейці приладу.',
)

function choose(preset) {
  Object.assign(form, preset)
  errors.value = {}
}

async function choosePreset(preset) {
  choose(preset)
  trackStep('Вибрано варіант приладу', { kind: preset.kind })
  if (preset.kind !== OTHER_KIND) return
  await nextTick()
  nameInput.value.focus()
}

function open() {
  trackStep('Відкрито форму додавання приладу')
  choose(presets[0])
  dialog.value.showModal()
  track('add_device_dialog_opened')
}

function submit() {
  errors.value = addDevice({ ...form })
  if (Object.keys(errors.value).length > 0) return
  dialog.value.close()
  emit('added')
}

defineExpose({ open })
</script>

<template>
  <dialog ref="dialog" aria-labelledby="add-device-title">
    <h2 id="add-device-title">Додати прилад</h2>

    <div class="presets" role="group" aria-label="Готові варіанти">
      <button
        v-for="preset in presets"
        :key="preset.kind"
        type="button"
        :aria-pressed="preset.kind === form.kind"
        @click="choosePreset(preset)"
      >
        {{ preset.name || 'Інший прилад' }}
      </button>
    </div>

    <form novalidate @submit.prevent="submit">
      <label for="device-name">Назва</label>
      <input
        id="device-name"
        ref="nameInput"
        v-model="form.name"
        :maxlength="MAX_NAME_LENGTH"
        autocomplete="off"
        :aria-invalid="Boolean(errors.name)"
        aria-describedby="device-name-error"
      />
      <p id="device-name-error" class="error">{{ errors.name }}</p>

      <div class="field-pair">
        <div>
          <label for="device-watts">Потужність, Вт</label>
          <input
            id="device-watts"
            v-model.number="form.watts"
            type="number"
            min="1"
            :max="MAX_WATTS"
            :aria-invalid="Boolean(errors.watts)"
            aria-describedby="device-watts-error"
          />
          <p id="device-watts-error" class="error">{{ errors.watts }}</p>
        </div>
        <div>
          <label for="device-minutes">Хвилин на годину</label>
          <input
            id="device-minutes"
            v-model.number="form.minutesPerHour"
            type="number"
            min="1"
            max="60"
            :aria-invalid="Boolean(errors.minutesPerHour)"
            aria-describedby="device-minutes-error"
          />
          <p id="device-minutes-error" class="error">{{ errors.minutesPerHour }}</p>
        </div>
      </div>

      <p class="soft">{{ averageHint }}</p>
      <div class="actions">
        <button type="submit" class="primary">Поставити в дім</button>
        <button type="button" @click="dialog.close()">Скасувати</button>
      </div>
    </form>
  </dialog>
</template>

<style scoped>
dialog {
  width: min(32.5rem, calc(100vw - 2rem));
  max-height: 90vh;
  padding: 1.5rem;
  border: 1px solid var(--line);
  border-radius: 1.25rem;
  background: var(--panel);
  color: var(--ink);
  overflow: auto;
}

dialog::backdrop {
  background: #051516cc;
}

h2 {
  margin-bottom: 0.875rem;
  font-size: 1.375rem;
}

.presets {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.5rem;
  margin-bottom: 1.25rem;
}

.presets button {
  text-align: left;
}

.presets button[aria-pressed='true'] {
  border-color: var(--light);
  color: var(--light);
}

.field-pair {
  margin-bottom: 0.875rem;
}

.error {
  color: #ff9d84;
  font-size: 0.875rem;
}

.error:not(:empty) {
  margin-top: 0.25rem;
}

#device-name-error {
  margin-bottom: 0.75rem;
}

[aria-invalid='true'] {
  border-color: var(--out) !important;
}

.actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.625rem;
  margin-top: 1.125rem;
}
</style>
