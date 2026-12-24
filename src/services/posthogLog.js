import posthog from 'posthog-js'

// До PostHog Logs йдуть лише рядки, записані через цей модуль; console не перехоплюється.
const write = (level, message, attributes) => {
  // Без налаштованого PostHog (зокрема в тестах) виклик нічого не робить.
  if (posthog.__loaded) posthog.logger[level](message, attributes)
}

export const posthogLog = {
  info: (message, attributes) => write('info', message, attributes),
  warn: (message, attributes) => write('warn', message, attributes),
}
