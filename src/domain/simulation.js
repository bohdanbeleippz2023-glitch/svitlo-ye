import { getHour, HOURS_PER_DAY, STEPS_PER_DAY, STEPS_PER_HOUR } from './time.js'

// Частина енергії втрачається під час перетворення в 220 В.
export const INVERTER_EFFICIENCY = 0.85
export const MAX_CHARGE_WATTS = 500
// Станція заряджається не швидше, ніж на половину ємності за годину.
export const MAX_CHARGE_RATE = 0.5
// Допуск на похибку дробових чисел: без нього повністю використаний заряд
// виглядав би як нестача мільярдної частки ват-години.
const TOLERANCE_WH = 1e-6

function assertValidInput({ capacityWh, startCharge, loadWatts, outageHours }) {
  if (!Number.isFinite(capacityWh) || capacityWh <= 0) {
    throw new RangeError('Ємність батареї має бути більшою за нуль')
  }
  if (!Number.isFinite(startCharge) || startCharge < 0 || startCharge > 1) {
    throw new RangeError('Початковий заряд має бути від 0 до 1')
  }
  if (!Number.isFinite(loadWatts) || loadWatts < 0) {
    throw new RangeError('Потужність не може бути від’ємною')
  }
  const isHour = (hour) => Number.isInteger(hour) && hour >= 0 && hour < HOURS_PER_DAY
  if (!outageHours.every(isHour)) {
    throw new RangeError('Години без світла мають бути від 0 до 23')
  }
}

// Рахує добу дому з кроком 5 хвилин:
// charge — частка заряду на початку кожного кроку,
// powered — чи мають прилади живлення,
// depletedAt — перший крок, на якому заряду не вистачило, або null.
export function simulateDay({ capacityWh, startCharge, loadWatts, outageHours }) {
  assertValidInput({ capacityWh, startCharge, loadWatts, outageHours })

  const usedPerStep = loadWatts / INVERTER_EFFICIENCY / STEPS_PER_HOUR
  const chargedPerStep =
    Math.min(MAX_CHARGE_WATTS, capacityWh * MAX_CHARGE_RATE) / STEPS_PER_HOUR

  const charge = []
  const powered = []
  let energyWh = capacityWh * startCharge
  let isDepleted = false
  let depletedAt = null

  for (let step = 0; step < STEPS_PER_DAY; step++) {
    charge.push(energyWh / capacityWh)

    if (!outageHours.includes(getHour(step))) {
      isDepleted = false
      energyWh = Math.min(capacityWh, energyWh + chargedPerStep)
    } else if (!isDepleted && energyWh + TOLERANCE_WH >= usedPerStep) {
      energyWh = Math.max(0, energyWh - usedPerStep)
    } else {
      // Розряджена станція не вмикається знову, доки не повернеться світло.
      isDepleted = true
      depletedAt ??= step
    }

    powered.push(!isDepleted)
  }

  return { charge, powered, depletedAt }
}
