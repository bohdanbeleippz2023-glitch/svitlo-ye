import { simulateDay } from './simulation.js'
import { getHour, STEPS_PER_HOUR } from './time.js'

// Для кожної ємності рахує, скільки кроків відключень дім проживе на батареї.
export function compareStations({ capacities, startCharge, loadWatts, outageHours }) {
  const outageSteps = outageHours.length * STEPS_PER_HOUR

  return capacities.map((capacityWh) => {
    const { powered } = simulateDay({ capacityWh, startCharge, loadWatts, outageHours })
    const coveredSteps = powered.filter(
      (isPowered, step) => isPowered && outageHours.includes(getHour(step)),
    ).length
    return { capacityWh, coveredSteps, outageSteps, isEnough: coveredSteps === outageSteps }
  })
}
