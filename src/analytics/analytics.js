import { readonly, ref } from 'vue'
import { getAppStatus } from '../config.js'
import { log } from '../utils/logger.js'

export const CONSENT_KEY = 'svitlo-ye:analytics'
export const QUICK_ADD_FLAG = 'quick-add-devices'

const isAvailable = ref(false)
const consent = ref(null)
const showsQuickAdd = ref(false)

let settings = null
let client = null
// Події, що сталися, поки завантажується бібліотека. null означає, що вона не завантажилася.
let queue = []

function readConsent(storage) {
  try {
    const value = storage.getItem(CONSENT_KEY)
    return ['granted', 'denied'].includes(value) ? value : null
  } catch {
    return null
  }
}

async function start() {
  const { key, environment, version } = settings
  try {
    const { startPostHog } = await import('./posthog.js')
    // Поки файл завантажувався, людина могла передумати.
    if (consent.value !== 'granted') return
    client = startPostHog({ key, environment, version })
  } catch (error) {
    queue = null
    log('info', 'analytics_unavailable', { reason: error.name })
    return
  }
  for (const [name, properties] of queue) client.capture(name, properties)
  queue = []
  // Читання прапорця водночас повідомляє PostHog, який варіант побачила людина.
  client.onFeatureFlags(() => {
    if (consent.value !== 'granted') return
    showsQuickAdd.value = client.getFeatureFlag(QUICK_ADD_FLAG) === 'test'
  })
}

// Без ключа аналітики немає зовсім, а з ключем вона чекає на згоду людини.
export function initAnalytics(storage, env = import.meta.env) {
  settings = {
    storage,
    key: env.VITE_POSTHOG_KEY,
    environment: getAppStatus(env).id,
    version: env.VITE_APP_VERSION,
  }
  client = null
  queue = []
  showsQuickAdd.value = false
  isAvailable.value = Boolean(settings.key)
  consent.value = isAvailable.value ? readConsent(storage) : null
  return consent.value === 'granted' ? start() : Promise.resolve()
}

export function setConsent(value) {
  consent.value = value
  try {
    settings.storage.setItem(CONSENT_KEY, value)
  } catch {
    // Без сховища вибір діятиме до закриття сторінки.
  }
  if (value === 'granted') {
    if (!client) return start()
    client.opt_in_capturing({ captureEventName: false })
  } else {
    queue = []
    showsQuickAdd.value = false
    client?.reset()
    client?.opt_out_capturing()
  }
  return Promise.resolve()
}

// Назва події: об'єкт_дія. Змінні дані йдуть лише у властивості, а назви приладів не надсилаємо.
export function track(name, properties = {}) {
  if (consent.value !== 'granted') return
  if (client) client.capture(name, properties)
  else queue?.push([name, properties])
}

export function useAnalytics() {
  return {
    isAvailable: readonly(isAvailable),
    consent: readonly(consent),
    showsQuickAdd: readonly(showsQuickAdd),
    setConsent,
  }
}
