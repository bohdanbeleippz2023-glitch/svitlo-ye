import * as Sentry from '@sentry/vue'

let correlationId = null

// Починає дію користувача. Усі наступні записи й помилки матимуть той самий ID.
export function startAction(action) {
  correlationId = crypto.randomUUID()
  Sentry.setTag('correlation_id', correlationId)
  log('info', 'action_started', { action })
  return correlationId
}

// Структурований запис. debug та info лишаються в консолі, warn та error ідуть ще й у Sentry.
// У data не можна передавати назви приладів, пошту чи інші введені дані.
export function log(level, message, data = {}) {
  const entry = {
    ...data,
    level,
    message,
    correlation_id: correlationId,
    timestamp: new Date().toISOString(),
  }
  // eslint-disable-next-line no-console -- єдине місце, де застосунок пише в консоль
  console.log(JSON.stringify(entry))

  if (level === 'warn' || level === 'error') {
    Sentry.captureMessage(message, { level: level === 'warn' ? 'warning' : 'error', extra: entry })
  }
}

// Оброблена помилка: застосунок працює далі, але команда про неї знає.
export function reportError(error, { feature, ...data }) {
  log('error', `${feature}_failed`, { ...data, reason: error.name })
  Sentry.captureException(error, { tags: { feature }, extra: data, level: 'error' })
}

// Змістовний крок сценарію, який буде видно у звіті про помилку.
export function trackStep(message, data = {}) {
  Sentry.addBreadcrumb({ category: 'home', message, level: 'info', data })
}
