import { OTHER_KIND, presets } from '../data/presets.js'

export const MAX_NAME_LENGTH = 24
export const MAX_WATTS = 5000
// Власні прилади порада пропонує вимкнути першими.
const CUSTOM_IMPORTANCE = 0

export function getAverageWatts(watts, minutesPerHour) {
  return Math.max(1, Math.round((watts * minutesPerHour) / 60))
}

const isInRange = (value, min, max) => Number.isFinite(value) && value >= min && value <= max

// Повертає помилки за назвами полів. Порожній об’єкт означає, що все гаразд.
export function validateDevice({ name, watts, minutesPerHour }) {
  const errors = {}
  const trimmed = String(name ?? '').trim()

  if (!trimmed) errors.name = 'Напиши назву приладу'
  else if (trimmed.length > MAX_NAME_LENGTH) {
    errors.name = `Назва має бути до ${MAX_NAME_LENGTH} символів`
  }
  if (!isInRange(watts, 1, MAX_WATTS)) {
    errors.watts = `Потужність має бути від 1 до ${MAX_WATTS} Вт`
  }
  if (!isInRange(minutesPerHour, 1, 60)) errors.minutesPerHour = 'Вкажи від 1 до 60 хвилин'

  return errors
}

export function createCustomDevice(
  { kind, name, watts, minutesPerHour },
  slot,
  addedAt = Date.now(),
) {
  return {
    id: `custom-${slot}`,
    kind: presets.some((preset) => preset.kind === kind) ? kind : OTHER_KIND,
    name: name.trim(),
    averageWatts: getAverageWatts(watts, minutesPerHour),
    importance: CUSTOM_IMPORTANCE,
    slot,
    addedAt,
  }
}

const dayFormat = new Intl.DateTimeFormat('uk-UA', { day: 'numeric', month: 'short' })

// У приладів, збережених до появи цього поля, дати немає.
export function formatAddedDate(addedAt) {
  const date = new Date(addedAt ?? NaN)
  return Number.isNaN(date.getTime()) ? '' : `додано ${dayFormat.format(date)}`
}
