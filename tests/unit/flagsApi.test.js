import { flagsClient } from '@vercel/flags-core'
import { describe, expect, it, vi } from 'vitest'
import handler from '../../api/flags.js'

vi.mock('@vercel/flags-core', () => ({ flagsClient: { evaluate: vi.fn() } }))

describe('GET /api/flags', () => {
  it.each([
    [true, true],
    [false, false],
    [undefined, false],
  ])(
    'для значення %o повертає stationCompare: %o і забороняє кешування',
    async (value, expected) => {
      flagsClient.evaluate.mockResolvedValue({ value })
      const json = vi.fn()
      const response = { setHeader: vi.fn(), status: vi.fn(() => ({ json })) }

      await handler({}, response)

      expect(flagsClient.evaluate).toHaveBeenCalledWith('station_compare', false)
      expect(json).toHaveBeenCalledWith({ stationCompare: expected })
      expect(response.setHeader).toHaveBeenCalledWith('Cache-Control', 'no-store')
    },
  )
})
