import { onScopeDispose, ref } from 'vue'
import { track } from '../analytics/analytics.js'
import { STEPS_PER_DAY } from '../domain/time.js'

const TICK_MS = 120
const STEPS_PER_TICK = 3
const LAST_STEP = STEPS_PER_DAY - 1

// Програє добу від опівночі, змінюючи переданий step.
export function useDayPlayback(step) {
  const isPlaying = ref(false)
  let timer = null

  function stop() {
    clearInterval(timer)
    isPlaying.value = false
  }

  function play() {
    stop()
    step.value = 0
    isPlaying.value = true
    track('day_playback_started')
    timer = setInterval(() => {
      step.value = Math.min(LAST_STEP, step.value + STEPS_PER_TICK)
      if (step.value === LAST_STEP) stop()
    }, TICK_MS)
  }

  function toggle() {
    if (isPlaying.value) stop()
    else play()
  }

  onScopeDispose(stop)

  return { isPlaying, toggle, stop }
}
