import { mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import App from '../../src/App.vue'
import { createFakeStorage } from '../support/fakeStorage.js'

let app

function openApp(storage = createFakeStorage()) {
  vi.stubGlobal('localStorage', storage)
  app = mount(App, { attachTo: document.body })
  return app
}
const text = (id) => app.get(`[data-testid="${id}"]`).text()
const button = (name) => app.findAll('button').find((item) => item.text().includes(name))
const pin = (name) => app.get(`.pin[aria-label^="${name}"]`)

beforeEach(() => vi.useFakeTimers())
afterEach(() => {
  app.unmount()
  vi.unstubAllGlobals()
  vi.useRealTimers()
})

describe('будинок, список і порада працюють разом', () => {
  it('показує прилад, збережений попередньою версією без дати', () => {
    const device = { id: 'custom-0', kind: 'coffee', name: 'Кавомашина', averageWatts: 65 }
    const home = { customDevices: [{ ...device, importance: 0, slot: 0 }] }
    openApp(createFakeStorage({ 'svitlo-ye:home': JSON.stringify(home) }))

    expect(app.get('.devices').text()).toContain('Кавомашина')
    expect(app.get('.devices').text()).not.toContain('додано')
  })

  it('вимикає прилад у будинку й оновлює список, суму та пораду', async () => {
    openApp()
    expect(text('advice')).toContain('Батарея сяде о 11:10')

    await pin('Ноутбук').trigger('click')

    expect(pin('Ноутбук').attributes('aria-pressed')).toBe('false')
    expect(button('Ноутбук').attributes('aria-pressed')).toBe('false')
    expect(text('total')).toBe('210 Вт')
    expect(text('notice')).toBe('Ноутбук: вимкнено, −60 Вт. Разом 210 Вт.')
    expect(text('advice')).toContain('Заряду вистачить на всю добу')
  })

  it('застосовує пораду однією кнопкою', async () => {
    openApp()

    await button('Застосувати пораду').trigger('click')

    expect(pin('Ноутбук').attributes('aria-pressed')).toBe('false')
    expect(text('advice')).toContain('Заряду вистачить на всю добу')
    expect(button('Застосувати пораду')).toBeUndefined()
  })

  it('натискання на сам малюнок теж перемикає прилад', async () => {
    openApp()

    await app.findAll('svg .device').at(-1).trigger('click')

    expect(text('total')).toBe('350 Вт')
  })

  it('перераховує пораду після зміни станції та годин', async () => {
    openApp()

    await app.get('#capacity').setValue(2048)
    expect(text('advice')).toContain('Заряду вистачить на всю добу')

    for (const outage of app.findAll('.hours button[aria-pressed="true"]')) {
      await outage.trigger('click')
    }
    expect(text('advice')).toContain('Сьогодні без відключень')
  })
})

describe('форма додає прилад у дім', () => {
  it('передає правильні дані, і прилад з’являється в будинку та списку', async () => {
    openApp()

    await button('Додати прилад').trigger('click')
    await app.get('form').trigger('submit')

    expect(pin('Кавомашина').attributes('aria-pressed')).toBe('true')
    expect(text('total')).toBe('335 Вт')
    expect(app.get('dialog').element.open).toBe(false)
  })

  it('показує помилки й нічого не додає, коли поля порожні', async () => {
    openApp()

    await button('Додати прилад').trigger('click')
    await button('Інший прилад').trigger('click')
    await app.get('form').trigger('submit')

    expect(app.get('#device-name-error').text()).toBe('Напиши назву приладу')
    expect(app.get('#device-watts').attributes('aria-invalid')).toBe('true')
    expect(app.get('dialog').element.open).toBe(true)
    expect(text('total')).toBe('270 Вт')
  })

  it('прибирає доданий прилад і повертає фокус на список', async () => {
    openApp()
    await button('Додати прилад').trigger('click')
    await app.get('form').trigger('submit')

    await app.get('[aria-label="Прибрати: Кавомашина"]').trigger('click')
    await vi.advanceTimersByTimeAsync(0)

    expect(app.find('.pin[aria-label^="Кавомашина"]').exists()).toBe(false)
    expect(text('total')).toBe('270 Вт')
    expect(document.activeElement.id).toBe('devices-title')
  })

  it('не дає додати більше приладів, ніж є місць', async () => {
    openApp()

    for (let count = 0; count < 6; count++) {
      await button('Додати прилад').trigger('click')
      await app.get('form').trigger('submit')
    }

    expect(button('У домі більше немає місця').attributes('disabled')).toBeDefined()
  })
})

describe('застосунок і сховище', () => {
  it('відновлює дім після повторного відкриття', async () => {
    const storage = createFakeStorage()
    openApp(storage)
    await pin('Ноутбук').trigger('click')
    app.unmount()

    openApp(storage)

    expect(pin('Ноутбук').attributes('aria-pressed')).toBe('false')
    expect(text('total')).toBe('210 Вт')
  })
})

describe('доба вдома', () => {
  it('програє добу, а повзунок її зупиняє', async () => {
    openApp()

    await button('Прожити добу').trigger('click')
    await vi.advanceTimersByTimeAsync(1200)
    expect(text('clock')).toBe('02:30')

    await app.get('input[type="range"]').setValue(138)
    await vi.advanceTimersByTimeAsync(1200)

    expect(text('clock')).toBe('11:30')
    expect(text('source')).toBe('Дім без живлення')
    expect(pin('Роутер').attributes('aria-label')).toContain('немає живлення')
    expect(button('Прожити добу')).toBeDefined()
  })
})
