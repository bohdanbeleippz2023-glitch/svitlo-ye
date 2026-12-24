import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { ref } from 'vue'
import PowerStatus from '../../src/components/PowerStatus.vue'
import { HOME_KEY } from '../../src/composables/useHome.js'

// Stub: компонент отримує готовий стан замість справжнього розрахунку.
function mountWithStatus(status, step = 100) {
  const home = {
    step: ref(step),
    status: ref({ charge: 0.5, changesAt: null, depletesAt: null, ...status }),
  }
  return mount(PowerStatus, { global: { provide: { [HOME_KEY]: home } } })
}

describe('панель стану', () => {
  it.each([
    [{ source: 'grid', changesAt: 114 }, 'Світло є', 'До відключення 1 год 10 хв'],
    [{ source: 'grid' }, 'Світло є', 'До опівночі світло буде'],
    [{ source: 'battery', depletesAt: 104 }, 'Дім на батареї', 'Вистачить ще на 20 хв'],
    [{ source: 'battery', changesAt: 120 }, 'Дім на батареї', 'Дотягне до 10:00'],
    [{ source: 'battery' }, 'Дім на батареї', 'Дотягне до опівночі'],
    [{ source: 'none', changesAt: 120 }, 'Дім без живлення', 'Світло повернеться о 10:00'],
    [{ source: 'none' }, 'Дім без живлення', 'Світло повернеться після опівночі'],
  ])('для %o показує «%s» і «%s»', (status, title, forecast) => {
    const wrapper = mountWithStatus(status)

    expect(wrapper.get('[data-testid="source"]').text()).toBe(title)
    expect(wrapper.get('[data-testid="forecast"]').text()).toBe(forecast)
  })

  it('повідомляє батьківський компонент про натискання «Прожити добу»', async () => {
    const wrapper = mountWithStatus({ source: 'grid' })

    await wrapper.get('button').trigger('click')

    expect(wrapper.emitted('toggle-playback')).toHaveLength(1)
  })
})
