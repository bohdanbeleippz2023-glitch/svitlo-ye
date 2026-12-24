import { log } from '../utils/logger.js'

export const FLAGS_KEY = 'svitlo-ye:flags'
export const FLAGS_TIMEOUT_MS = 3000

const safeFlags = { stationCompare: false }
const sanitize = (data) => ({ stationCompare: data?.stationCompare === true })

// Останнє відоме значення: з ним сторінка не «стрибає», поки чекає на відповідь сервера.
export function readCachedFlags(storage) {
  try {
    return sanitize(JSON.parse(storage.getItem(FLAGS_KEY)))
  } catch {
    return { ...safeFlags }
  }
}

// Якщо сервер не відповів вчасно або відповів помилкою, функції вимкнено.
export async function fetchFlags(storage) {
  let flags = { ...safeFlags }
  try {
    const response = await fetch('/api/flags', { signal: AbortSignal.timeout(FLAGS_TIMEOUT_MS) })
    if (!response.ok) throw new Error(`HTTP ${response.status}`)
    flags = sanitize(await response.json())
  } catch (error) {
    // Лишаємо безпечні значення, але команда має знати, що прапорці недоступні.
    log('warn', 'flags_unavailable', { reason: error.message })
  }
  try {
    storage.setItem(FLAGS_KEY, JSON.stringify(flags))
  } catch {
    // Без сховища прапорець просто щоразу чекатиме на сервер.
  }
  return flags
}
