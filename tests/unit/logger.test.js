import * as Sentry from '@sentry/vue'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { log, reportError, startAction } from '../../src/utils/logger.js'

vi.mock('@sentry/vue', () => ({
  addBreadcrumb: vi.fn(),
  captureException: vi.fn(),
  captureMessage: vi.fn(),
  setTag: vi.fn(),
}))

let written
beforeEach(() => {
  vi.clearAllMocks()
  written = []
  vi.spyOn(console, 'log').mockImplementation((line) => written.push(JSON.parse(line)))
})

describe('логер', () => {
  it.each(['debug', 'info'])('запис рівня %s лишається в консолі', (level) => {
    log(level, 'event', { kind: 'coffee' })
    expect(written[0]).toMatchObject({ level, message: 'event', kind: 'coffee' })
    expect(Sentry.captureMessage).not.toHaveBeenCalled()
  })

  it.each([
    ['warn', 'warning'],
    ['error', 'error'],
  ])('запис рівня %s іде в Sentry', (level, sentryLevel) => {
    log(level, 'event')
    expect(Sentry.captureMessage).toHaveBeenCalledWith('event', {
      level: sentryLevel,
      extra: written[0],
    })
  })

  it('усі записи однієї дії мають спільний correlation_id, а в нової дії він інший', () => {
    const first = startAction('add_device')
    log('info', 'device_added')
    reportError(new TypeError('x'), { feature: 'home_save' })

    expect(written.map((entry) => entry.correlation_id)).toEqual([first, first, first])
    expect(Sentry.setTag).toHaveBeenCalledWith('correlation_id', first)
    expect(startAction('add_device')).not.toBe(first)
  })

  it('дані запису не можуть підмінити службові поля', () => {
    log('info', 'event', { level: 'error', message: 'інше' })
    expect(written[0]).toMatchObject({ level: 'info', message: 'event' })
  })

  it('оброблена помилка потрапляє в Sentry з тегом функції', () => {
    const error = new Error('x')
    reportError(error, { feature: 'home_save', devices: 3 })
    expect(Sentry.captureException).toHaveBeenCalledWith(error, {
      tags: { feature: 'home_save' },
      extra: { devices: 3 },
      level: 'error',
    })
  })
})
