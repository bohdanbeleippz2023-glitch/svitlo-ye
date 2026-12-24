import * as Sentry from '@sentry/vue'
import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import App from '../../src/App.vue'
import MonitoringCheck from '../../src/components/MonitoringCheck.vue'
import { createFakeStorage } from '../support/fakeStorage.js'

vi.mock('@sentry/vue', () => ({
  addBreadcrumb: vi.fn(),
  captureException: vi.fn(),
  captureMessage: vi.fn(),
  setTag: vi.fn(),
  setUser: vi.fn(),
}))
let app
const button = (name) => app.findAll('button').find((item) => item.text().includes(name))

beforeEach(() => vi.clearAllMocks())
afterEach(() => {
  app.unmount()
  vi.unstubAllGlobals()
})

describe('збій збереження', () => {
  it('людина бачить пояснення, а команда один звіт зі слідом дій', async () => {
    const failure = new DOMException('повне', 'QuotaExceededError')
    const storage = {
      ...createFakeStorage(),
      setItem: () => {
        throw failure
      },
    }
    vi.stubGlobal('localStorage', storage)
    app = mount(App, { attachTo: document.body })

    await button('Додати прилад').trigger('click')
    await button('Мультиварка').trigger('click')
    await app.get('form').trigger('submit')
    await button('Ноутбук').trigger('click')

    expect(app.get('.pin[aria-label^="Мультиварка"]').exists()).toBe(true)
    expect(Sentry.captureException).toHaveBeenCalledTimes(1)
    expect(Sentry.captureException.mock.calls[0]).toEqual([
      failure,
      { tags: { feature: 'home_save' }, extra: { devices: 6 }, level: 'error' },
    ])
    expect(Sentry.addBreadcrumb.mock.calls.map(([crumb]) => crumb.message)).toEqual([
      'Відкрито форму додавання приладу',
      'Вибрано варіант приладу',
      'Прилад поставлено в дім',
    ])
  })

  it('пояснює, що зміни не збереглися', async () => {
    vi.stubGlobal('localStorage', { getItem: () => null })
    app = mount(App)
    await button('Ноутбук').trigger('click')
    expect(app.get('[data-testid="notice"]').text()).toContain('Не вдалося зберегти зміни')
  })
})

describe('панель перевірки', () => {
  it('у звичайній адресі її немає', async () => {
    vi.stubGlobal('localStorage', createFakeStorage())
    app = mount(App)
    await flushPromises()
    expect(app.text()).not.toContain('Перевірка моніторингу')
  })

  it('задає й очищає тестового користувача', async () => {
    app = mount(MonitoringCheck)
    await button('Увійти').trigger('click')
    expect(Sentry.setUser).toHaveBeenLastCalledWith(
      expect.objectContaining({ email: 'student@example.com' }),
    )
    await button('Вийти').trigger('click')
    expect(Sentry.setUser).toHaveBeenLastCalledWith(null)
  })
})
