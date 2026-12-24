import posthog from 'posthog-js'

const TRAFFIC_TYPES = ['team', 'simulated']
// Ці атрибути можуть містити назву приладу, яку ввела людина.
const PRIVATE_ATTRIBUTES = ['aria-label', 'title', 'value', 'placeholder']

export const maskAttribute = (name, value) => (PRIVATE_ATTRIBUTES.includes(name) ? '***' : value)

// ?traffic=team позначає візити розробника, ?traffic=simulated — роботу скриптів.
// Позначка лишається в браузері, тому такі події завжди можна відділити від справжніх.
export function getTraffic(search) {
  const traffic = new URLSearchParams(search).get('traffic')
  return TRAFFIC_TYPES.includes(traffic) ? traffic : null
}

export function startPostHog({ key, environment, version }) {
  posthog.init(key, {
    // Дані йдуть через наш домен, а vercel.json передає їх у PostHog.
    api_host: '/ingest',
    ui_host: 'https://us.posthog.com',
    defaults: '2026-08-30',
    person_profiles: 'identified_only',
    persistence: 'localStorage',
    // Натискання рахуємо, але тексту кнопок не надсилаємо.
    mask_all_text: true,
    mask_all_element_attributes: true,
    session_recording: {
      maskAllInputs: true,
      maskTextSelector: '*',
      maskAttributeFn: maskAttribute,
    },
    // Помилки вже збирає Sentry.
    capture_exceptions: false,
    disable_surveys: true,
    loaded(client) {
      const traffic = getTraffic(window.location.search)
      client.register({ environment, version })
      if (traffic) client.register({ traffic })
      else client.register_once({ traffic: 'real' })
      // Людина могла раніше відмовитися, а тепер передумати.
      if (client.has_opted_out_capturing()) client.opt_in_capturing({ captureEventName: false })
    },
  })
  return posthog
}
