import { mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import App from '../../src/App.vue'
import { isFeatureEnabled } from '../../src/featureFlags.js'
import { createFakeStorage } from '../support/fakeStorage.js'

const FLAG = 'VITE_FEATURE_STATION_COMPARE'
let app

function openApp(flagValue) {
  vi.stubEnv(FLAG, flagValue)
  vi.stubGlobal('localStorage', createFakeStorage())
  app = mount(App, { attachTo: document.body })
  return app
}
const compare = () => app.find('[data-testid="station-compare"]')
const station = (capacity) =>
  compare()
    .findAll('button')
    .find((item) => item.text().startsWith(`${capacity} `))

beforeEach(() => vi.useFakeTimers())
afterEach(() => {
  app?.unmount()
  app = undefined
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
  vi.useRealTimers()
})

describe('прапорець stationCompare', () => {
  it('показує порівняння станцій, коли прапорець УВІМКНЕНО', () => {
    openApp('true')
    expect(compare().exists()).toBe(true)
  })

  it('приховує порівняння, коли прапорець ВИМКНЕНО', () => {
    openApp('false')
    expect(compare().exists()).toBe(false)
    expect(app.text()).toContain('Батарея сяде о 11:10')
  })

  it.each([[undefined], [''], ['TRUE'], ['1'], ['yes']])(
    'значення %o не вмикає функцію',
    (value) => {
      vi.stubEnv(FLAG, value)
      expect(isFeatureEnabled('stationCompare')).toBe(false)
    },
  )

  it.each([['statonCompare'], ['toString']])('невідомий прапорець %s вимкнено', (name) => {
    vi.stubEnv(FLAG, 'true')
    expect(isFeatureEnabled(name)).toBe(false)
  })
})

describe('порівняння станцій', () => {
  it('вибір станції змінює пораду', async () => {
    openApp('true')
    expect(station(1024).attributes('aria-pressed')).toBe('true')
    expect(station(1024).text()).toContain('Замало')
    expect(station(2048).text()).toContain('8 год із 8 год')

    await station(2048).trigger('click')

    expect(station(2048).attributes('aria-pressed')).toBe('true')
    expect(app.get('#capacity').element.value).toBe('2048')
    expect(app.get('[data-testid="advice"]').text()).toContain('Заряду вистачить на всю добу')
  })

  it('підказує, що зробити, коли порівнювати нічого', async () => {
    openApp('true')
    for (const hour of app.findAll('.hours button[aria-pressed="true"]')) {
      await hour.trigger('click')
    }
    expect(compare().text()).toContain('Познач години без світла')

    for (const pin of app.findAll('.pin[aria-pressed="true"]')) await pin.trigger('click')
    expect(compare().text()).toContain('Увімкни хоча б один прилад')
    expect(compare().findAll('button')).toHaveLength(0)
  })
})
