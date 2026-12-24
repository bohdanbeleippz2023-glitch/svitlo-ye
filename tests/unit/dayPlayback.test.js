import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { effectScope, ref } from 'vue'
import { useDayPlayback } from '../../src/composables/useDayPlayback.js'

describe('програвання доби', () => {
  let scope
  let step
  let playback

  beforeEach(() => {
    vi.useFakeTimers()
    step = ref(226)
    scope = effectScope()
    playback = scope.run(() => useDayPlayback(step))
  })

  afterEach(() => {
    scope.stop()
    vi.useRealTimers()
  })

  it('починає з опівночі та рухає час уперед', () => {
    playback.toggle()
    expect(step.value).toBe(0)

    vi.advanceTimersByTime(1200)
    expect(step.value).toBe(30)
    expect(playback.isPlaying.value).toBe(true)
  })

  it('зупиняється сама наприкінці доби', () => {
    playback.toggle()

    vi.advanceTimersByTime(60_000)

    expect(step.value).toBe(287)
    expect(playback.isPlaying.value).toBe(false)
    expect(vi.getTimerCount()).toBe(0)
  })

  it('зупиняється на поточному часі після повторного натискання', () => {
    playback.toggle()
    vi.advanceTimersByTime(600)

    playback.toggle()
    vi.advanceTimersByTime(600)

    expect(step.value).toBe(15)
  })

  it('прибирає таймер разом із компонентом', () => {
    playback.toggle()

    scope.stop()

    expect(vi.getTimerCount()).toBe(0)
  })
})
