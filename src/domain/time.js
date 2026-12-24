// Доба поділена на кроки по 5 хвилин.
export const HOURS_PER_DAY = 24
export const MINUTES_PER_STEP = 5
export const STEPS_PER_HOUR = 60 / MINUTES_PER_STEP
export const STEPS_PER_DAY = HOURS_PER_DAY * STEPS_PER_HOUR

export function getHour(step) {
  return Math.floor(step / STEPS_PER_HOUR)
}

// 226 -> "18:50"
export function formatTime(step) {
  const hours = getHour(step) % HOURS_PER_DAY
  const minutes = (step % STEPS_PER_HOUR) * MINUTES_PER_STEP
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`
}

// 14 -> "1 год 10 хв"
export function formatDuration(steps) {
  const hours = getHour(steps)
  const minutes = (steps % STEPS_PER_HOUR) * MINUTES_PER_STEP
  const parts = []
  if (hours > 0) parts.push(`${hours} год`)
  if (minutes > 0 || hours === 0) parts.push(`${minutes} хв`)
  return parts.join(' ')
}
