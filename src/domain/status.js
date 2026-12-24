import { getHour, STEPS_PER_DAY } from './time.js'

// Описує дім у конкретну мить доби.
// source: 'grid' — від мережі, 'battery' — на батареї, 'none' — без живлення.
// changesAt — коли світло зникне або повернеться, null — до кінця доби без змін.
// depletesAt — коли сяде батарея під час поточного відключення, null — не сяде.
export function getStatus(day, outageHours, step) {
  const isOutage = (at) => outageHours.includes(getHour(at))
  const outage = isOutage(step)

  let end = step
  while (end < STEPS_PER_DAY && isOutage(end) === outage) end++

  let depletesAt = null
  if (outage) {
    const index = day.powered.indexOf(false, step)
    if (index !== -1 && index < end) depletesAt = index
  }

  let source = 'grid'
  if (outage) source = day.powered[step] ? 'battery' : 'none'

  return {
    source,
    charge: day.charge[step],
    changesAt: end < STEPS_PER_DAY ? end : null,
    depletesAt,
  }
}
