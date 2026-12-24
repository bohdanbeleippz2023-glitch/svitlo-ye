import { describe, expect, it } from 'vitest'
import {
  createCustomDevice,
  formatAddedDate,
  getAverageWatts,
  validateDevice,
} from '../../src/domain/customDevice.js'

const coffee = { kind: 'coffee', name: 'Кавомашина', watts: 1300, minutesPerHour: 3 }

describe('власний прилад', () => {
  it('рахує середню потужність за хвилинами роботи', () => {
    expect(getAverageWatts(1300, 3)).toBe(65)
  })

  it('не округлює малу потужність до нуля', () => {
    expect(getAverageWatts(5, 1)).toBe(1)
  })

  it('створює прилад для вибраного місця', () => {
    expect(createCustomDevice({ ...coffee, name: '  Кава ' }, 2, 1000)).toEqual({
      id: 'custom-2',
      kind: 'coffee',
      name: 'Кава',
      averageWatts: 65,
      importance: 0,
      slot: 2,
      addedAt: 1000,
    })
  })

  it('показує день, коли прилад додано', () => {
    expect(formatAddedDate(new Date(2026, 11, 24).getTime())).toMatch(/^додано 24 груд/)
  })

  it.each([[undefined], [null], ['не дата']])('не показує дату, якщо збережено %s', (addedAt) => {
    expect(formatAddedDate(addedAt)).toBe('')
  })

  it('малює невідомий вид як «Інший прилад»', () => {
    expect(createCustomDevice({ ...coffee, kind: 'rocket' }, 0).kind).toBe('other')
  })
})

describe('перевірка форми', () => {
  it.each([
    ['звичайні', {}],
    ['найменші', { name: 'Я', watts: 1, minutesPerHour: 1 }],
    ['найбільші', { name: 'я'.repeat(24), watts: 5000, minutesPerHour: 60 }],
  ])('приймає %s значення', (_, change) => {
    expect(validateDevice({ ...coffee, ...change })).toEqual({})
  })

  it.each([
    ['порожню назву', { name: '   ' }, { name: 'Напиши назву приладу' }],
    ['відсутню назву', { name: undefined }, { name: 'Напиши назву приладу' }],
    ['довгу назву', { name: 'я'.repeat(25) }, { name: 'Назва має бути до 24 символів' }],
    ['нульову потужність', { watts: 0 }, { watts: 'Потужність має бути від 1 до 5000 Вт' }],
    ['завелику потужність', { watts: 5001 }, { watts: 'Потужність має бути від 1 до 5000 Вт' }],
    ['текст замість ватів', { watts: 'багато' }, { watts: 'Потужність має бути від 1 до 5000 Вт' }],
    ['61 хвилину', { minutesPerHour: 61 }, { minutesPerHour: 'Вкажи від 1 до 60 хвилин' }],
    ['порожні хвилини', { minutesPerHour: '' }, { minutesPerHour: 'Вкажи від 1 до 60 хвилин' }],
  ])('повертає помилку про %s', (_, change, errors) => {
    expect(validateDevice({ ...coffee, ...change })).toEqual(errors)
  })
})
