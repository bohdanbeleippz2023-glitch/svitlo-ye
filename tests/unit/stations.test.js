import { describe, expect, it } from 'vitest'
import { compareStations } from '../../src/domain/stations.js'

const compare = (options) =>
  compareStations({
    capacities: [500, 1024],
    startCharge: 1,
    loadWatts: 170,
    outageHours: [8, 9, 10, 11],
    ...options,
  })

describe('порівняння станцій', () => {
  it('рахує, скільки часу відключень покриє кожна станція', () => {
    // 170 Вт із ККД 85 % беруть 200 Вт·год за годину: 500 Вт·год вистачає на 2 год 30 хв.
    expect(compare()).toEqual([
      { capacityWh: 500, coveredSteps: 30, outageSteps: 48, isEnough: false },
      { capacityWh: 1024, coveredSteps: 48, outageSteps: 48, isEnough: true },
    ])
  })

  it('не зараховує години, коли світло є', () => {
    const [station] = compare({ outageHours: [23] })
    expect(station.coveredSteps).toBe(12)
  })
})
