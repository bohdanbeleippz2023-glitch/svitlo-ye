import { describe, expect, it } from 'vitest'
import { getAppStatus } from '../../src/config.js'

describe('режим застосунку', () => {
  it.each([
    ['development', 'Режим розробки'],
    ['preview', 'Тестова версія'],
    ['production', 'Робоча версія'],
  ])('для %s показує «%s»', (id, label) => {
    expect(getAppStatus({ VITE_APP_STATUS: id })).toEqual({ id, label })
  })

  it.each([[undefined], [''], ['prod'], ['toString']])(
    'не видає невідоме значення %o за робочу версію',
    (value) => {
      expect(getAppStatus({ VITE_APP_STATUS: value }).id).toBe('development')
    },
  )
})
