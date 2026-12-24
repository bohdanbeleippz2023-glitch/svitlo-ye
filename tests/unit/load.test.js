import { describe, expect, it } from 'vitest'
import { getTotalLoad } from '../../src/domain/load.js'

const devices = [
  { id: 'router', averageWatts: 10 },
  { id: 'fridge', averageWatts: 50 },
  { id: 'tv', averageWatts: 80 },
]

describe('сумарна потужність', () => {
  it('додає лише вибрані прилади', () => {
    expect(getTotalLoad(devices, ['router', 'fridge'])).toBe(60)
  })

  it('дорівнює нулю, коли нічого не вибрано', () => {
    expect(getTotalLoad(devices, [])).toBe(0)
  })

  it('ігнорує невідомий прилад', () => {
    expect(getTotalLoad(devices, ['router', 'unknown'])).toBe(10)
  })
})
