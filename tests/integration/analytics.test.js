import { mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { initAnalytics } from '../../src/analytics/analytics.js'
import App from '../../src/App.vue'
import { createFakeStorage } from '../support/fakeStorage.js'

const capture = vi.fn()
let sendFlags
vi.mock('../../src/analytics/posthog.js', () => ({
  startPostHog: () => ({
    capture,
    getFeatureFlag: () => 'test',
    onFeatureFlags: (callback) => (sendFlags = callback),
    opt_out_capturing() {},
    reset() {},
  }),
}))

let app
const button = (name) => app.findAll('button').find((item) => item.text().includes(name))
const names = () => capture.mock.calls.map(([name]) => name)

beforeEach(async () => {
  capture.mockClear()
  sendFlags = undefined
  window.scrollTo = vi.fn()
  vi.stubGlobal('localStorage', createFakeStorage())
  await initAnalytics(window.localStorage, { VITE_POSTHOG_KEY: 'phc_test' })
  app = mount(App, { attachTo: document.body })
})
afterEach(async () => {
  app.unmount()
  vi.unstubAllGlobals()
  await initAnalytics(createFakeStorage(), {})
})

async function allow() {
  await button('Дозволити').trigger('click')
  await vi.waitFor(() => expect(sendFlags).toBeDefined())
}

describe('збір подій у застосунку', () => {
  it('питає згоду, ховає панель після вибору й дає його змінити', async () => {
    await button('Не дозволяти').trigger('click')
    expect(app.find('.consent').exists()).toBe(false)

    await button('Статистика: вимкнено').trigger('click')
    expect(app.find('.consent').exists()).toBe(true)
    await allow()
    expect(button('Статистика: дозволено')).toBeDefined()
  })

  it('описує шлях від форми до видалення приладу й не надсилає назву', async () => {
    await allow()
    await button('Додати прилад').trigger('click')
    await button('Інший прилад').trigger('click')
    await app.get('form').trigger('submit')
    await app.get('#device-name').setValue('Мамин обігрівач')
    await app.get('#device-watts').setValue(1000)
    await app.get('#device-minutes').setValue(30)
    await app.get('form').trigger('submit')

    expect(names()).toEqual(['add_device_dialog_opened', 'device_add_failed', 'device_added'])
    expect(capture).toHaveBeenLastCalledWith('device_added', {
      device_kind: 'other',
      is_custom: true,
      source: 'dialog',
      average_watts: 500,
      custom_devices_count: 1,
    })

    await app.get('[aria-label^="Прибрати"]').trigger('click')
    expect(names().at(-1)).toBe('device_removed')
    expect(JSON.stringify(capture.mock.calls)).not.toContain('Мамин')
  })

  it('варіант test додає прилад одним дотиком', async () => {
    await allow()
    expect(app.find('.quick').exists()).toBe(false)
    sendFlags()
    await app.vm.$nextTick()
    await button('+ Кавомашина').trigger('click')

    expect(app.get('.devices').text()).toContain('Кавомашина')
    expect(capture).toHaveBeenLastCalledWith(
      'device_added',
      expect.objectContaining({ device_kind: 'coffee', source: 'quick_add' }),
    )
  })

  it('рахує решту дій: прилади, години, станцію, пораду та програвання', async () => {
    await allow()
    await button('Застосувати пораду').trigger('click')
    await app.get('.pin').trigger('click')
    await app.get('.hours button').trigger('click')
    await app.get('#capacity').setValue(2048)
    await app.get('#start-charge').setValue(0.7)
    await app
      .findAll('button')
      .find((item) => /добу/i.test(item.text()))
      .trigger('click')

    expect(new Set(names())).toEqual(
      new Set([
        'advice_applied',
        'device_toggled',
        'outage_hour_toggled',
        'station_capacity_selected',
        'start_charge_changed',
        'day_playback_started',
      ]),
    )
  })
})
