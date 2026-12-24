import { getTotalLoad } from './load.js'
import { simulateDay } from './simulation.js'

export const MAX_ADVISED_CAPACITY_WH = 20000
const CAPACITY_STEP_WH = 100

// Години, перед якими варто все зарядити: початок кожного відключення.
export function getOutageStarts(outageHours) {
  return outageHours
    .filter((hour) => !outageHours.includes(hour - 1))
    .sort((a, b) => a - b)
}

// Порада для доби. status:
// 'empty' — нічого не вибрано, 'no-outages' — світло є весь день,
// 'enough' — заряду вистачить, 'short' — батарея сяде.
export function getAdvice({ devices, selectedIds, battery, outageHours }) {
  const simulate = (ids, capacityWh = battery.capacityWh) =>
    simulateDay({
      capacityWh,
      startCharge: battery.startCharge,
      loadWatts: getTotalLoad(devices, ids),
      outageHours,
    })
  const survives = (ids, capacityWh) => simulate(ids, capacityWh).depletedAt === null

  const day = simulate(selectedIds)
  const advice = {
    status: 'enough',
    depletedAt: day.depletedAt,
    minCharge: Math.min(...day.charge),
    turnOffIds: [],
    neededCapacityWh: null,
    chargeBefore: getOutageStarts(outageHours),
  }

  if (selectedIds.length === 0) return { ...advice, status: 'empty', chargeBefore: [] }
  if (outageHours.length === 0) return { ...advice, status: 'no-outages' }
  if (day.depletedAt === null) return advice

  return {
    ...advice,
    status: 'short',
    turnOffIds: findDevicesToTurnOff(devices, selectedIds, survives),
    neededCapacityWh: findNeededCapacity(battery.capacityWh, (capacityWh) =>
      survives(selectedIds, capacityWh),
    ),
  }
}

// Спершу шукає один прилад, якого досить. Якщо такого немає, вимикає по одному,
// починаючи з найменш важливого. Хоча б один прилад завжди лишається.
function findDevicesToTurnOff(devices, selectedIds, survives) {
  if (selectedIds.length < 2) return []

  const candidates = devices
    .filter((device) => selectedIds.includes(device.id))
    .sort((a, b) => a.importance - b.importance)
    .map((device) => device.id)

  const single = candidates.find((id) => survives(selectedIds.filter((other) => other !== id)))
  if (single) return [single]

  for (let count = 2; count < candidates.length; count++) {
    if (survives(candidates.slice(count))) return candidates.slice(0, count)
  }
  return []
}

function findNeededCapacity(currentWh, survivesWith) {
  let capacityWh = (Math.floor(currentWh / CAPACITY_STEP_WH) + 1) * CAPACITY_STEP_WH
  for (; capacityWh <= MAX_ADVISED_CAPACITY_WH; capacityWh += CAPACITY_STEP_WH) {
    if (survivesWith(capacityWh)) return capacityWh
  }
  return null
}
