import posthog from 'posthog-js'
import { computed, inject, ref, watch } from 'vue'
import { devices as catalog } from '../data/devices.js'
import { getAdvice } from '../domain/advice.js'
import { createCustomDevice, validateDevice } from '../domain/customDevice.js'
import { getTotalLoad } from '../domain/load.js'
import { simulateDay } from '../domain/simulation.js'
import { getStatus } from '../domain/status.js'
import { slots } from '../scene/layout.js'
import { loadHome, saveHome } from '../services/homeStorage.js'
import { posthogLog } from '../services/posthogLog.js'

export const HOME_KEY = Symbol('home')
const EVENING_STEP = 226

// Назви власних приладів вводить користувач, тому в аналітику йде лише тип.
const deviceProperties = (device) => ({
  device_kind: device.kind ?? device.id,
  is_custom: device.slot !== undefined,
})

const toggled = (list, value) =>
  list.includes(value) ? list.filter((item) => item !== value) : [...list, value]

// Увесь стан дому в одному місці. Сховище передається ззовні, щоб його можна було замінити.
export function createHome({ storage }) {
  const saved = loadHome(storage)
  const selectedIds = ref(saved.selectedIds)
  const customDevices = ref(saved.customDevices)
  const outageHours = ref(saved.outageHours)
  const capacityWh = ref(saved.capacityWh)
  const startCharge = ref(saved.startCharge)
  const step = ref(EVENING_STEP)
  // Остання подія з приладом: текст для користувача та id, щоб підсвітити прилад.
  const notice = ref(null)

  const devices = computed(() => [...catalog, ...customDevices.value])
  const totalWatts = computed(() => getTotalLoad(devices.value, selectedIds.value))
  const day = computed(() =>
    simulateDay({
      capacityWh: capacityWh.value,
      startCharge: startCharge.value,
      loadWatts: totalWatts.value,
      outageHours: outageHours.value,
    }),
  )
  const status = computed(() => getStatus(day.value, outageHours.value, step.value))
  const advice = computed(() =>
    getAdvice({
      devices: devices.value,
      selectedIds: selectedIds.value,
      battery: { capacityWh: capacityWh.value, startCharge: startCharge.value },
      outageHours: outageHours.value,
    }),
  )
  const hasFreeSlot = computed(() => customDevices.value.length < slots.length)

  watch([selectedIds, customDevices, outageHours, capacityWh, startCharge], () =>
    saveHome(storage, {
      selectedIds: selectedIds.value,
      customDevices: customDevices.value,
      outageHours: outageHours.value,
      capacityWh: capacityWh.value,
      startCharge: startCharge.value,
    }),
  )

  const findDevice = (id) => devices.value.find((device) => device.id === id)
  const isOn = (id) => selectedIds.value.includes(id)
  const isRunning = (id) => isOn(id) && status.value.source !== 'none'

  function toggleDevice(id) {
    const device = findDevice(id)
    if (!device) return
    selectedIds.value = toggled(selectedIds.value, id)
    const change = isOn(id) ? 'увімкнено, +' : 'вимкнено, −'
    const text = `${device.name}: ${change}${device.averageWatts} Вт. Разом ${totalWatts.value} Вт.`
    notice.value = { id, text }
    posthog.capture('device_toggled', {
      ...deviceProperties(device),
      enabled: isOn(id),
      total_watts: totalWatts.value,
    })
  }

  function toggleOutage(hour) {
    outageHours.value = toggled(outageHours.value, hour)
    posthog.capture('outage_hour_toggled', {
      hour,
      is_outage: outageHours.value.includes(hour),
      outage_hours_count: outageHours.value.length,
    })
  }

  // Повертає помилки полів. Якщо їх немає, прилад уже стоїть у домі й увімкнений.
  function addDevice(input) {
    const errors = validateDevice(input)
    if (Object.keys(errors).length > 0) {
      posthog.capture('device_add_failed', {
        reason: 'validation',
        invalid_fields: Object.keys(errors),
      })
      return errors
    }

    const slot = slots.findIndex((_, index) =>
      customDevices.value.every((device) => device.slot !== index),
    )
    if (slot === -1) {
      posthog.capture('device_add_failed', { reason: 'no_free_slot' })
      return { name: 'У домі більше немає місця' }
    }

    const device = createCustomDevice(input, slot)
    customDevices.value = [...customDevices.value, device]
    selectedIds.value = [...selectedIds.value, device.id]
    notice.value = {
      id: device.id,
      text: `${device.name} тепер у домі. Торкнись кружечка, щоб вимкнути.`,
    }
    posthog.capture('device_added', {
      ...deviceProperties(device),
      average_watts: device.averageWatts,
      total_watts: totalWatts.value,
    })
    return {}
  }

  function removeDevice(id) {
    const device = customDevices.value.find((item) => item.id === id)
    if (!device) return
    customDevices.value = customDevices.value.filter((item) => item.id !== id)
    selectedIds.value = selectedIds.value.filter((item) => item !== id)
    notice.value = { id: null, text: `${device.name}: прибрано з дому.` }
    posthog.capture('device_removed', deviceProperties(device))
  }

  function applyAdvice() {
    const { turnOffIds } = advice.value
    if (turnOffIds.length === 0) return
    const names = turnOffIds.map((id) => findDevice(id).name).join(', ')
    selectedIds.value = selectedIds.value.filter((id) => !turnOffIds.includes(id))
    notice.value = { id: null, text: `Вимкнено за порадою: ${names}.` }
    posthog.capture('advice_applied', {
      turned_off_count: turnOffIds.length,
      total_watts: totalWatts.value,
    })
    posthogLog.info('advice applied', {
      turned_off_count: turnOffIds.length,
      total_watts: totalWatts.value,
    })
  }

  return {
    devices,
    selectedIds,
    outageHours,
    capacityWh,
    startCharge,
    step,
    notice,
    totalWatts,
    day,
    status,
    advice,
    hasFreeSlot,
    findDevice,
    isOn,
    isRunning,
    toggleDevice,
    toggleOutage,
    addDevice,
    removeDevice,
    applyAdvice,
  }
}

export function useHome() {
  return inject(HOME_KEY)
}
