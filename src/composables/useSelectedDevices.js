import { ref, watch } from 'vue'
import { devices } from '../data/devices.js'

const STORAGE_KEY = 'svitlo-ye:selected-devices'

function readSelectedIds() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY))
    if (!Array.isArray(saved)) return []

    // Залишаємо лише прилади, які є в каталозі, без повторів.
    return devices.map((device) => device.id).filter((id) => saved.includes(id))
  } catch {
    // Сховище недоступне або дані пошкоджені: починаємо з порожнього вибору.
    return []
  }
}

function saveSelectedIds(ids) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(ids))
  } catch {
    // Без сховища вибір працює до оновлення сторінки.
  }
}

// Стан спільний для всього застосунку, тому створюється один раз на модуль.
const selectedIds = ref(readSelectedIds())
watch(selectedIds, saveSelectedIds, { deep: true })

export function useSelectedDevices() {
  return { selectedIds }
}
