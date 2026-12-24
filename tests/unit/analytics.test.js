import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
  CONSENT_KEY,
  initAnalytics,
  setConsent,
  track,
  useAnalytics,
} from '../../src/analytics/analytics.js'
import * as sdk from '../../src/analytics/posthog.js'
import { createFakeStorage } from '../support/fakeStorage.js'

vi.mock('../../src/analytics/posthog.js', () => ({ startPostHog: vi.fn() }))

const env = { VITE_POSTHOG_KEY: 'phc_test', VITE_APP_STATUS: 'preview', VITE_APP_VERSION: 'v1' }
const { isAvailable, consent, showsQuickAdd } = useAnalytics()
let client
let sendFlags

beforeEach(() => {
  client = {
    capture: vi.fn(),
    getFeatureFlag: vi.fn(() => 'test'),
    onFeatureFlags: vi.fn((callback) => (sendFlags = callback)),
    opt_in_capturing: vi.fn(),
    opt_out_capturing: vi.fn(),
    reset: vi.fn(),
  }
  sdk.startPostHog.mockReset().mockReturnValue(client)
})

describe('згода на статистику', () => {
  it('без ключа не питає згоди й нічого не надсилає', async () => {
    await initAnalytics(createFakeStorage({ [CONSENT_KEY]: 'granted' }), {})
    track('device_added')
    expect(isAvailable.value).toBe(false)
    expect(sdk.startPostHog).not.toHaveBeenCalled()
  })

  it('до згоди й після відмови бібліотека не завантажується', async () => {
    const storage = createFakeStorage()
    await initAnalytics(storage, env)
    track('device_added')
    expect(consent.value).toBe(null)

    await setConsent('denied')
    track('device_added')
    await initAnalytics(storage, env)
    expect(consent.value).toBe('denied')
    expect(sdk.startPostHog).not.toHaveBeenCalled()
  })

  it('після згоди запускається з режимом і версією та пам’ятає вибір', async () => {
    const storage = createFakeStorage()
    await initAnalytics(storage, env)
    await setConsent('granted')
    expect(sdk.startPostHog).toHaveBeenCalledWith({
      key: 'phc_test',
      environment: 'preview',
      version: 'v1',
    })
    expect(storage.getItem(CONSENT_KEY)).toBe('granted')
  })

  it('надсилає події, що сталися під час завантаження, а потім решту', async () => {
    const started = initAnalytics(createFakeStorage({ [CONSENT_KEY]: 'granted' }), env)
    track('device_added', { source: 'dialog' })
    await started
    track('device_removed')
    expect(client.capture.mock.calls).toEqual([
      ['device_added', { source: 'dialog' }],
      ['device_removed', {}],
    ])
  })

  it('відмова зупиняє збір і стирає ідентифікатор, а нова згода його відновлює', async () => {
    await initAnalytics(createFakeStorage({ [CONSENT_KEY]: 'granted' }), env)
    await setConsent('denied')
    track('device_added')
    expect(client.reset).toHaveBeenCalled()
    expect(client.opt_out_capturing).toHaveBeenCalled()
    expect(client.capture).not.toHaveBeenCalled()

    await setConsent('granted')
    expect(client.opt_in_capturing).toHaveBeenCalled()
    expect(sdk.startPostHog).toHaveBeenCalledTimes(1)
  })

  it('відмова під час завантаження не дає бібліотеці запуститися', async () => {
    const started = initAnalytics(createFakeStorage({ [CONSENT_KEY]: 'granted' }), env)
    await setConsent('denied')
    await started
    expect(sdk.startPostHog).not.toHaveBeenCalled()
  })

  it('працює без сховища й без бібліотеки', async () => {
    const fail = () => {
      throw new Error('заблоковано')
    }
    sdk.startPostHog.mockImplementation(fail)
    await initAnalytics({ getItem: fail, setItem: fail }, env)
    await setConsent('granted')
    expect(() => track('device_added')).not.toThrow()
  })
})

describe('A/B-тест швидкого додавання', () => {
  it('показує кнопки лише варіанту test і лише зі згодою', async () => {
    await initAnalytics(createFakeStorage({ [CONSENT_KEY]: 'granted' }), env)
    expect(showsQuickAdd.value).toBe(false)
    sendFlags()
    expect(showsQuickAdd.value).toBe(true)

    client.getFeatureFlag.mockReturnValue('control')
    sendFlags()
    expect(showsQuickAdd.value).toBe(false)

    client.getFeatureFlag.mockReturnValue('test')
    await setConsent('denied')
    sendFlags()
    expect(showsQuickAdd.value).toBe(false)
  })
})
