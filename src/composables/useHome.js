import { computed, inject, ref, watch } from 'vue'
import { devices as catalog } from '../data/devices.js'
import { getAdvice } from '../domain/advice.js'
import { createCustomDevice, validateDevice } from '../domain/customDevice.js'
import { getTotalLoad } from '../domain/load.js'
import { simulateDay } from '../domain/simulation.js'
import { getStatus } from '../domain/status.js'
import { slots } from '../scene/layout.js'
import { loadHome, saveHome } from '../services/homeStorage.js'
import { log, startAction, trackStep } from '../utils/logger.js'

export const HOME_KEY = Symbol('home')
const EVENING_STEP = 226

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

  // Після першої невдачі більше не пробуємо: інакше кожне натискання створювало б нову подію.
  let canSave = true
  watch([selectedIds, customDevices, outageHours, capacityWh, startCharge], () => {
    if (!canSave) return
    canSave = saveHome(storage, {
      selectedIds: selectedIds.value,
      customDevices: customDevices.value,
      outageHours: outageHours.value,
      capacityWh: capacityWh.value,
      startCharge: startCharge.value,
    })
    if (canSave) return
    const text = 'Не вдалося зберегти зміни. Вони діятимуть, доки ти не закриєш сторінку.'
    notice.value = { id: notice.value?.id ?? null, text }
  })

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
  }

  function toggleOutage(hour) {
    outageHours.value = toggled(outageHours.value, hour)
  }

  // Повертає помилки полів. Якщо їх немає, прилад уже стоїть у домі й увімкнений.
  function addDevice(input) {
    startAction('add_device')
    const errors = validateDevice(input)
    if (Object.keys(errors).length > 0) return errors

    const slot = slots.findIndex((_, index) =>
      customDevices.value.every((device) => device.slot !== index),
    )
    if (slot === -1) return { name: 'У домі більше немає місця' }

    const device = createCustomDevice(input, slot)
    trackStep('Прилад поставлено в дім', { kind: device.kind, watts: device.averageWatts })
    log('info', 'device_added', { kind: device.kind, slot })
    customDevices.value = [...customDevices.value, device]
    selectedIds.value = [...selectedIds.value, device.id]
    notice.value = {
      id: device.id,
      text: `${device.name} тепер у домі. Торкнись кружечка, щоб вимкнути.`,
    }
    return {}
  }

  function removeDevice(id) {
    const device = customDevices.value.find((item) => item.id === id)
    if (!device) return
    customDevices.value = customDevices.value.filter((item) => item.id !== id)
    selectedIds.value = selectedIds.value.filter((item) => item !== id)
    notice.value = { id: null, text: `${device.name}: прибрано з дому.` }
  }

  function applyAdvice() {
    const { turnOffIds } = advice.value
    if (turnOffIds.length === 0) return
    const names = turnOffIds.map((id) => findDevice(id).name).join(', ')
    selectedIds.value = selectedIds.value.filter((id) => !turnOffIds.includes(id))
    notice.value = { id: null, text: `Вимкнено за порадою: ${names}.` }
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
