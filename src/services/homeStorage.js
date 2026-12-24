import { devices } from '../data/devices.js'
import { presets } from '../data/presets.js'
import { MAX_NAME_LENGTH, MAX_WATTS } from '../domain/customDevice.js'
import { HOURS_PER_DAY } from '../domain/time.js'
import { slots } from '../scene/layout.js'
import { log, reportError } from '../utils/logger.js'

export const STORAGE_KEY = 'svitlo-ye:home'
export const capacityOptions = [500, 1024, 2048, 3600]
export const startChargeOptions = [1, 0.7, 0.4]

export function getDefaultHome() {
  return {
    selectedIds: ['router', 'led-lights', 'fridge', 'gas-boiler', 'laptop'],
    customDevices: [],
    outageHours: [8, 9, 10, 11, 16, 17, 18, 19],
    capacityWh: 1024,
    startCharge: 1,
  }
}

const unique = (list) => [...new Set(list)]

function isValidCustomDevice(device) {
  return (
    Boolean(slots[device?.slot]) &&
    device.id === `custom-${device.slot}` &&
    typeof device.name === 'string' &&
    device.name.length > 0 &&
    device.name.length <= MAX_NAME_LENGTH &&
    presets.some((preset) => preset.kind === device.kind) &&
    Number.isFinite(device.averageWatts) &&
    device.averageWatts >= 1 &&
    device.averageWatts <= MAX_WATTS &&
    Number.isFinite(device.importance)
  )
}

// Дані в браузері могли змінити або пошкодити, тому кожне поле перевіряється окремо.
function sanitizeHome(saved) {
  const home = getDefaultHome()

  if (Array.isArray(saved.customDevices)) {
    const valid = saved.customDevices.filter(isValidCustomDevice)
    home.customDevices = valid.filter(
      (device, index) => valid.findIndex((other) => other.slot === device.slot) === index,
    )
  }
  if (Array.isArray(saved.selectedIds)) {
    const knownIds = [...devices, ...home.customDevices].map((device) => device.id)
    home.selectedIds = unique(saved.selectedIds).filter((id) => knownIds.includes(id))
  }
  if (Array.isArray(saved.outageHours)) {
    home.outageHours = unique(saved.outageHours).filter(
      (hour) => Number.isInteger(hour) && hour >= 0 && hour < HOURS_PER_DAY,
    )
  }
  if (capacityOptions.includes(saved.capacityWh)) home.capacityWh = saved.capacityWh
  if (startChargeOptions.includes(saved.startCharge)) home.startCharge = saved.startCharge

  return home
}

export function loadHome(storage) {
  try {
    const saved = JSON.parse(storage.getItem(STORAGE_KEY))
    return saved && typeof saved === 'object' ? sanitizeHome(saved) : getDefaultHome()
  } catch (error) {
    // Сховище недоступне або дані пошкоджені: починаємо зі стандартного дому.
    log('warn', 'saved_home_unreadable', { reason: error.name })
    return getDefaultHome()
  }
}

// Повертає false, якщо зберегти не вдалося. Застосунок при цьому працює далі.
export function saveHome(storage, home) {
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(home))
    return true
  } catch (error) {
    reportError(error, { feature: 'home_save', devices: home.selectedIds.length })
    return false
  }
}
