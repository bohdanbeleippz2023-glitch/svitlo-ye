import { describe, expect, it } from 'vitest'
import { simulateDay } from '../../src/domain/simulation.js'

// 85 Вт із ККД 85 % забирають рівно 100 Вт·год за годину, тобто 10 % станції на 1000 Вт·год.
const base = { capacityWh: 1000, startCharge: 1, loadWatts: 85, outageHours: [] }
const atHour = (hour) => hour * 12

describe('симуляція доби', () => {
  it('рахує 288 кроків по 5 хвилин', () => {
    const day = simulateDay(base)

    expect(day.charge).toHaveLength(288)
    expect(day.powered).toHaveLength(288)
  })

  it('не витрачає заряд, коли світло є весь день', () => {
    const day = simulateDay(base)

    expect(Math.min(...day.charge)).toBe(1)
    expect(day.depletedAt).toBeNull()
  })

  it('витрачає заряд з урахуванням ККД під час відключення', () => {
    const day = simulateDay({ ...base, outageHours: [8, 9] })

    expect(day.charge[atHour(8)]).toBe(1)
    expect(day.charge[atHour(10)]).toBeCloseTo(0.8)
  })

  it('заряджає велику станцію не швидше ніж 500 Вт', () => {
    const day = simulateDay({ ...base, capacityWh: 2000, startCharge: 0 })

    expect(day.charge[atHour(1)]).toBeCloseTo(0.25)
  })

  it('заряджає малу станцію не швидше ніж на половину ємності за годину', () => {
    const day = simulateDay({ ...base, capacityWh: 400, startCharge: 0 })

    expect(day.charge[atHour(1)]).toBeCloseTo(0.5)
  })

  it('не заряджає станцію понад 100 %', () => {
    const day = simulateDay({ ...base, startCharge: 0.99 })

    expect(Math.max(...day.charge)).toBe(1)
  })

  it('фіксує мить, коли сіла батарея, і вимикає прилади до повернення світла', () => {
    // 850 Вт забирають 1000 Вт·год за годину, тому повної станції вистачає рівно на годину.
    const day = simulateDay({ ...base, loadWatts: 850, outageHours: [8, 9] })

    expect(day.depletedAt).toBe(atHour(9))
    expect(day.powered[atHour(10) - 1]).toBe(false)
    expect(day.powered[atHour(10)]).toBe(true)
  })

  it('пам’ятає перше розрядження, коли відключень кілька', () => {
    const day = simulateDay({ ...base, loadWatts: 850, startCharge: 0, outageHours: [0, 12, 13] })

    expect(day.depletedAt).toBe(0)
  })

  it('живить дім, коли заряду рівно на один крок', () => {
    // Крок забирає 100 / 12 Вт·год, саме стільки й лишилося в станції на 100 Вт·год.
    const day = simulateDay({ ...base, capacityWh: 100, startCharge: 1 / 12, outageHours: [0] })

    expect(day.powered[0]).toBe(true)
    expect(day.depletedAt).toBe(1)
  })
})

describe('симуляція відхиляє некоректні дані', () => {
  it.each([
    ['нульову ємність', { capacityWh: 0 }, 'Ємність'],
    ['від’ємну ємність', { capacityWh: -500 }, 'Ємність'],
    ['ємність не числом', { capacityWh: NaN }, 'Ємність'],
    ['заряд понад 100 %', { startCharge: 1.01 }, 'Початковий заряд'],
    ['від’ємний заряд', { startCharge: -0.1 }, 'Початковий заряд'],
    ['заряд не числом', { startCharge: NaN }, 'Початковий заряд'],
    ['від’ємну потужність', { loadWatts: -1 }, 'Потужність'],
    ['потужність не числом', { loadWatts: NaN }, 'Потужність'],
    ['годину 24', { outageHours: [24] }, 'Години'],
    ['від’ємну годину', { outageHours: [-1] }, 'Години'],
    ['дробову годину', { outageHours: [8, 9.5] }, 'Години'],
  ])('повертає помилку про %s', (_, wrong, message) => {
    expect(() => simulateDay({ ...base, ...wrong })).toThrow(RangeError)
    expect(() => simulateDay({ ...base, ...wrong })).toThrow(message)
  })

  it('приймає межові значення', () => {
    const edge = { capacityWh: 1, startCharge: 0, loadWatts: 0, outageHours: [0, 23] }

    expect(() => simulateDay(edge)).not.toThrow()
  })
})
