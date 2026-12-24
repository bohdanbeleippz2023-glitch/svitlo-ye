import { describe, expect, it } from 'vitest'
import { getAdvice, getOutageStarts } from '../../src/domain/advice.js'

// Кожні 85 Вт забирають 100 Вт·год за годину відключення.
const devices = [
  { id: 'boiler', averageWatts: 85, importance: 3 },
  { id: 'laptop', averageWatts: 85, importance: 2 },
  { id: 'tv', averageWatts: 85, importance: 1 },
]
const allIds = ['boiler', 'laptop', 'tv']
const ask = (overrides = {}) =>
  getAdvice({
    devices,
    selectedIds: allIds,
    battery: { capacityWh: 1000, startCharge: 1 },
    outageHours: [8, 9],
    ...overrides,
  })

describe('порада', () => {
  it('просить вибрати прилад, коли нічого не вибрано', () => {
    expect(ask({ selectedIds: [] })).toMatchObject({ status: 'empty', chargeBefore: [] })
  })

  it('повідомляє про добу без відключень', () => {
    expect(ask({ outageHours: [] })).toMatchObject({ status: 'no-outages', chargeBefore: [] })
  })

  it('підтверджує, що заряду вистачить, і показує найнижчий заряд', () => {
    const advice = ask()

    expect(advice).toMatchObject({
      status: 'enough',
      depletedAt: null,
      turnOffIds: [],
      neededCapacityWh: null,
      chargeBefore: [8],
    })
    expect(advice.minCharge).toBeCloseTo(0.4)
  })

  it('радить вимкнути один найменш важливий прилад, якщо цього досить', () => {
    // Потрібно 600 Вт·год, є 450. Без телевізора вистачить 400.
    const advice = ask({ battery: { capacityWh: 450, startCharge: 1 } })

    expect(advice.status).toBe('short')
    expect(advice.turnOffIds).toEqual(['tv'])
  })

  it('вибирає важливіший прилад, коли досить вимкнути лише його', () => {
    const advice = ask({
      devices: [
        { id: 'heater', averageWatts: 340, importance: 9 },
        { id: 'tv', averageWatts: 85, importance: 1 },
        { id: 'laptop', averageWatts: 85, importance: 2 },
      ],
      selectedIds: ['heater', 'tv', 'laptop'],
      battery: { capacityWh: 450, startCharge: 1 },
    })

    expect(advice.turnOffIds).toEqual(['heater'])
  })

  it('радить кілька приладів, починаючи з найменш важливого', () => {
    const advice = ask({ battery: { capacityWh: 250, startCharge: 1 } })

    expect(advice.turnOffIds).toEqual(['tv', 'laptop'])
  })

  it('не радить нічого вимикати, коли не вистачить навіть на один прилад', () => {
    const advice = ask({ battery: { capacityWh: 100, startCharge: 1 } })

    expect(advice.turnOffIds).toEqual([])
  })

  it('не радить вимкнути єдиний прилад', () => {
    const advice = ask({ selectedIds: ['tv'], battery: { capacityWh: 100, startCharge: 1 } })

    expect(advice).toMatchObject({ status: 'short', turnOffIds: [] })
  })

  it('радить один із двох приладів, якщо цього досить', () => {
    const advice = ask({
      selectedIds: ['boiler', 'tv'],
      battery: { capacityWh: 300, startCharge: 1 },
    })

    expect(advice.turnOffIds).toEqual(['tv'])
  })

  it('не згадує прилад, який і так вимкнено', () => {
    const lamp = { id: 'lamp', averageWatts: 85, importance: 2.5 }
    const advice = ask({
      devices: [...devices, lamp],
      selectedIds: ['boiler', 'laptop', 'lamp'],
      battery: { capacityWh: 250, startCharge: 1 },
    })

    expect(advice.turnOffIds).toEqual(['laptop', 'lamp'])
  })

  it('радить найменшу станцію, якої вистачить', () => {
    const advice = ask({ battery: { capacityWh: 450, startCharge: 1 } })

    // Дві години без світла по 300 Вт·год, тобто рівно 600.
    expect(advice.neededCapacityWh).toBe(600)
  })

  it('чесно каже, що станція не допоможе, коли її ніколи зарядити', () => {
    const advice = ask({
      battery: { capacityWh: 500, startCharge: 0.4 },
      devices: [{ id: 'heater', averageWatts: 1700, importance: 1 }],
      selectedIds: ['heater'],
      outageHours: Array.from({ length: 24 }, (_, hour) => hour),
    })

    expect(advice).toMatchObject({ status: 'short', neededCapacityWh: null })
  })
})

describe('початок відключень', () => {
  it('об’єднує сусідні години й сортує відключення за часом', () => {
    expect(getOutageStarts([17, 16, 8, 9, 0])).toEqual([0, 8, 16])
  })
})
