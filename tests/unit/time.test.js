import { describe, expect, it } from 'vitest'
import { formatDuration, formatTime, getHour } from '../../src/domain/time.js'

describe('час доби', () => {
  it.each([
    [0, '00:00'],
    [226, '18:50'],
    [287, '23:55'],
    [288, '00:00'],
  ])('показує крок %i як %s', (step, expected) => {
    expect(formatTime(step)).toBe(expected)
  })

  it.each([
    [0, '0 хв'],
    [3, '15 хв'],
    [12, '1 год'],
    [14, '1 год 10 хв'],
  ])('показує тривалість у %i кроків як «%s»', (steps, expected) => {
    expect(formatDuration(steps)).toBe(expected)
  })

  it('відносить останній крок години до тієї самої години', () => {
    expect([getHour(11), getHour(12)]).toEqual([0, 1])
  })
})
