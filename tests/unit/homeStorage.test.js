import { describe, expect, it, vi } from 'vitest'
import {
  getDefaultHome,
  loadHome,
  saveHome,
  STORAGE_KEY,
} from '../../src/services/homeStorage.js'

// Mock: перевіряємо, як код звертається до сховища, без справжнього браузера.
const createStorageMock = (saved = null) => ({
  getItem: vi.fn(() => (typeof saved === 'string' ? saved : JSON.stringify(saved))),
  setItem: vi.fn(),
})
const coffee = {
  id: 'custom-0',
  kind: 'coffee',
  name: 'Кавомашина',
  averageWatts: 65,
  importance: 0,
  slot: 0,
}

describe('збереження дому', () => {
  it('записує дім у сховище один раз під власним ключем', () => {
    const storage = createStorageMock()
    const home = getDefaultHome()

    saveHome(storage, home)

    expect(storage.setItem).toHaveBeenCalledTimes(1)
    expect(storage.setItem).toHaveBeenCalledWith(STORAGE_KEY, JSON.stringify(home))
  })

  it('не падає, коли сховище переповнене', () => {
    const storage = createStorageMock()
    storage.setItem.mockImplementation(() => {
      throw new Error('QuotaExceededError')
    })

    expect(() => saveHome(storage, getDefaultHome())).not.toThrow()
  })
})

describe('читання дому', () => {
  it('повертає збережений дім', () => {
    const home = {
      selectedIds: ['tv', 'custom-0'],
      customDevices: [coffee],
      outageHours: [1, 2],
      capacityWh: 2048,
      startCharge: 0.4,
    }
    const storage = createStorageMock(home)

    expect(loadHome(storage)).toEqual(home)
    expect(storage.getItem).toHaveBeenCalledWith(STORAGE_KEY)
  })

  it.each([
    ['порожнє', null],
    ['пошкоджене', '{oops'],
    ['з іншим типом даних', '42'],
  ])('повертає стандартний дім, коли сховище %s', (_, saved) => {
    expect(loadHome(createStorageMock(saved))).toEqual(getDefaultHome())
  })

  it('повертає стандартний дім, коли сховище заборонене', () => {
    const storage = {
      getItem: vi.fn(() => {
        throw new Error('SecurityError')
      }),
    }

    expect(loadHome(storage)).toEqual(getDefaultHome())
  })

  it('відкидає невідомі прилади, зайві години та дивні числа', () => {
    const storage = createStorageMock({
      selectedIds: ['tv', 'tv', 'unknown', 'custom-5'],
      customDevices: [
        { ...coffee, averageWatts: -5 },
        { ...coffee, slot: 99, id: 'custom-99' },
      ],
      outageHours: [3, 3, 24, -1, '5'],
      capacityWh: 1,
      startCharge: 7,
    })

    expect(loadHome(storage)).toEqual({
      selectedIds: ['tv'],
      customDevices: [],
      outageHours: [3],
      capacityWh: 1024,
      startCharge: 1,
    })
  })

  it('лишає один прилад на кожному місці', () => {
    const storage = createStorageMock({ customDevices: [coffee, { ...coffee, name: 'Друга' }] })

    expect(loadHome(storage).customDevices).toEqual([coffee])
  })
})
