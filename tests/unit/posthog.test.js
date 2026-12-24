import posthog from 'posthog-js'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { getTraffic, maskAttribute, startPostHog } from '../../src/analytics/posthog.js'

vi.mock('posthog-js', () => ({ default: { init: vi.fn() } }))

const settings = { key: 'phc_test', environment: 'preview', version: 'v1' }
const createClient = (hasOptedOut) => ({
  register: vi.fn(),
  register_once: vi.fn(),
  has_opted_out_capturing: () => hasOptedOut,
  opt_in_capturing: vi.fn(),
})

beforeEach(() => vi.clearAllMocks())

describe('налаштування PostHog', () => {
  it('надсилає дані через наш домен і приховує тексти', () => {
    startPostHog(settings)
    const [key, config] = posthog.init.mock.calls[0]
    expect(key).toBe('phc_test')
    expect(config).toMatchObject({
      api_host: '/ingest',
      ui_host: 'https://us.posthog.com',
      mask_all_text: true,
      mask_all_element_attributes: true,
      session_recording: { maskAllInputs: true, maskTextSelector: '*' },
    })
  })

  it('додає до подій середовище, версію й тип відвідувача', () => {
    startPostHog(settings)
    const client = createClient(false)
    posthog.init.mock.calls[0][1].loaded(client)
    expect(client.register).toHaveBeenCalledWith({ environment: 'preview', version: 'v1' })
    expect(client.register_once).toHaveBeenCalledWith({ traffic: 'real' })
    expect(client.opt_in_capturing).not.toHaveBeenCalled()
  })

  it('позначає візити команди й відновлює збір після відмови', () => {
    window.history.replaceState(null, '', '?traffic=team')
    startPostHog(settings)
    const client = createClient(true)
    posthog.init.mock.calls[0][1].loaded(client)
    window.history.replaceState(null, '', '/')
    expect(client.register).toHaveBeenCalledWith({ traffic: 'team' })
    expect(client.register_once).not.toHaveBeenCalled()
    expect(client.opt_in_capturing).toHaveBeenCalled()
  })

  it.each([
    ['?traffic=simulated', 'simulated'],
    ['?traffic=team', 'team'],
    ['?traffic=real', null],
    ['', null],
  ])('читає позначку з адреси "%s"', (search, traffic) => {
    expect(getTraffic(search)).toBe(traffic)
  })

  it('ховає атрибути, у яких може бути назва приладу', () => {
    expect(maskAttribute('aria-label', 'Мамин обігрівач')).toBe('***')
    expect(maskAttribute('class', 'pin')).toBe('pin')
  })
})
