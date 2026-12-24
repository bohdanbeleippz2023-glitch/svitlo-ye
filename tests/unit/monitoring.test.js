import * as Sentry from '@sentry/vue'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { initMonitoring, VISITOR_KEY } from '../../src/monitoring/sentry.js'
import { createFakeStorage } from '../support/fakeStorage.js'

vi.mock('@sentry/vue', () => ({
  addEventProcessor: vi.fn(),
  addIntegration: vi.fn(),
  browserTracingIntegration: vi.fn(),
  init: vi.fn(),
  replayIntegration: vi.fn(() => 'replay'),
  setUser: vi.fn(),
}))
const env = {
  VITE_SENTRY_DSN: 'https://key@example.test/1',
  VITE_APP_STATUS: 'preview',
  VITE_APP_VERSION: 'svitlo-ye@abc',
}
beforeEach(() => vi.clearAllMocks())

describe('підключення моніторингу', () => {
  it('під час розробки вимкнений навіть із DSN', () => {
    const devEnv = { ...env, VITE_APP_STATUS: 'development' }
    expect(initMonitoring({}, createFakeStorage(), devEnv)).toBe(false)
  })

  it('без DSN нічого не надсилає', () => {
    expect(initMonitoring({}, createFakeStorage(), {})).toBe(false)
    expect(Sentry.init).not.toHaveBeenCalled()
  })

  it('бере DSN, середовище й версію зі змінних оточення', async () => {
    const app = {}
    expect(initMonitoring(app, createFakeStorage(), env)).toBe(true)
    expect(Sentry.init.mock.calls[0][0]).toMatchObject({
      app,
      dsn: env.VITE_SENTRY_DSN,
      environment: 'preview',
      release: 'svitlo-ye@abc',
    })
    await vi.waitFor(() => expect(Sentry.addIntegration).toHaveBeenCalledWith('replay'))
  })

  it('пам’ятає випадковий номер браузера й працює без сховища', () => {
    const storage = createFakeStorage()
    initMonitoring({}, storage, env)
    initMonitoring({}, storage, env)
    const id = storage.getItem(VISITOR_KEY)
    expect(Sentry.setUser.mock.calls).toEqual([[{ id }], [{ id }]])

    initMonitoring(
      {},
      {
        getItem: () => {
          throw new Error('заблоковано')
        },
      },
      env,
    )
    expect(Sentry.setUser).toHaveBeenLastCalledWith({ id: undefined })
  })
})
