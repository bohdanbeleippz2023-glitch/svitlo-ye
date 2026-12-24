import { describe, expect, it } from 'vitest'
import { getStatus } from '../../src/domain/status.js'

// Stub: готова доба замість справжньої симуляції.
function stubDay({ darkFrom = 288, darkTo = 288 } = {}) {
  return {
    charge: Array.from({ length: 288 }, (_, step) => 1 - step / 1000),
    powered: Array.from({ length: 288 }, (_, step) => step < darkFrom || step >= darkTo),
  }
}

describe('стан дому', () => {
  it('показує мережу й час наступного відключення', () => {
    expect(getStatus(stubDay(), [8, 9], 90)).toEqual({
      source: 'grid',
      charge: 0.91,
      changesAt: 96,
      depletesAt: null,
    })
  })

  it('не обіцяє змін, коли світло буде до кінця доби', () => {
    expect(getStatus(stubDay(), [8], 200).changesAt).toBeNull()
  })

  it('на батареї показує, коли вона сяде', () => {
    const status = getStatus(stubDay({ darkFrom: 110, darkTo: 120 }), [8, 9], 100)

    expect(status).toMatchObject({ source: 'battery', changesAt: 120, depletesAt: 110 })
  })

  it('не попереджає про розрядження, коли заряду вистачає', () => {
    expect(getStatus(stubDay(), [8, 9], 100)).toMatchObject({
      source: 'battery',
      changesAt: 120,
      depletesAt: null,
    })
  })

  it('не попереджає про розрядження, яке станеться в іншому відключенні', () => {
    const status = getStatus(stubDay({ darkFrom: 200, darkTo: 204 }), [8, 16], 100)

    expect(status).toMatchObject({ source: 'battery', changesAt: 108, depletesAt: null })
  })

  it('не вважає початок наступної години зі світлом розрядженням', () => {
    const status = getStatus(stubDay({ darkFrom: 108, darkTo: 109 }), [8], 100)

    expect(status.depletesAt).toBeNull()
  })

  it('без живлення показує, коли повернеться світло', () => {
    const status = getStatus(stubDay({ darkFrom: 110, darkTo: 120 }), [8, 9], 115)

    expect(status).toMatchObject({ source: 'none', changesAt: 120 })
  })
})
