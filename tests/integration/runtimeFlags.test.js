import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import App from '../../src/App.vue'
import { FLAGS_KEY } from '../../src/services/runtimeFlags.js'
import { createFakeStorage } from '../support/fakeStorage.js'

let app
let fetchMock

function openApp({ respond, storage = createFakeStorage(), buildFlag = 'true' }) {
  vi.stubEnv('PROD', true)
  vi.stubEnv('VITE_FEATURE_STATION_COMPARE', buildFlag)
  vi.stubGlobal('localStorage', storage)
  fetchMock = vi.fn(respond)
  vi.stubGlobal('fetch', fetchMock)
  app = mount(App, { attachTo: document.body })
}
const isShown = () => app.find('[data-testid="station-compare"]').exists()
const answer =
  (body, ok = true) =>
  () =>
    Promise.resolve({ ok, json: async () => body })
const cached = (value) => createFakeStorage({ [FLAGS_KEY]: `{"stationCompare":${value}}` })

afterEach(() => {
  app.unmount()
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
})

describe('серверний прапорець порівняння станцій', () => {
  it('показує функцію після відповіді сервера', async () => {
    openApp({ respond: answer({ stationCompare: true }) })
    expect(isShown()).toBe(false)
    await flushPromises()
    expect(isShown()).toBe(true)
  })

  it('ховає функцію, коли її вимкнули на сервері', async () => {
    const storage = cached(true)
    openApp({ respond: answer({ stationCompare: false }), storage })
    await flushPromises()
    expect(isShown()).toBe(false)
    expect(storage.getItem(FLAGS_KEY)).toBe('{"stationCompare":false}')
  })

  it('одразу показує останнє відоме значення, щоб сторінка не мерехтіла', () => {
    openApp({ respond: () => new Promise(() => {}), storage: cached(true) })
    expect(isShown()).toBe(true)
  })

  it.each([
    ['мережа недоступна', () => Promise.reject(new TypeError('Failed to fetch'))],
    ['сервер повернув помилку', answer({ stationCompare: true }, false)],
    ['відповідь має інший формат', answer({ stationCompare: 'true' })],
  ])('вимикає функцію, якщо %s', async (_, respond) => {
    openApp({ respond })
    await flushPromises()
    expect(isShown()).toBe(false)
  })

  it('не звертається до сервера, якщо функцію не випущено у збірці', async () => {
    openApp({ respond: answer({ stationCompare: true }), buildFlag: 'false' })
    await flushPromises()
    expect(isShown()).toBe(false)
    expect(fetchMock).not.toHaveBeenCalled()
  })
})
