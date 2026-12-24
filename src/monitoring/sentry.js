import * as Sentry from '@sentry/vue'
import { getAppStatus } from '../config.js'
import {
  beforeBreadcrumb,
  beforeSend,
  beforeSendSpan,
  denyUrls,
  ignoreErrors,
  scrubEvent,
} from './privacy.js'

export const VISITOR_KEY = 'svitlo-ye:visitor'

// Випадковий номер браузера. Він потрібен, щоб рахувати користувачів без збоїв,
// і не пов'язаний з іменем чи поштою.
function getVisitorId(storage) {
  try {
    const id = storage.getItem(VISITOR_KEY) ?? crypto.randomUUID()
    storage.setItem(VISITOR_KEY, id)
    return id
  } catch {
    return undefined
  }
}

// Без DSN і під час розробки моніторинг вимкнено, а застосунок працює як звичайно.
export function initMonitoring(app, storage, env = import.meta.env) {
  const environment = getAppStatus(env).id
  if (!env.VITE_SENTRY_DSN || environment === 'development') return false

  Sentry.init({
    app,
    dsn: env.VITE_SENTRY_DSN,
    environment,
    release: env.VITE_APP_VERSION,
    integrations: [Sentry.browserTracingIntegration()],
    // Відвідувачів поки мало, тому вимірюємо всі завантаження. Зі зростанням частку зменшимо.
    tracesSampleRate: 1,
    // Запис екрана зберігається лише для сеансів із помилкою.
    replaysSessionSampleRate: 0,
    replaysOnErrorSampleRate: 1,
    dataCollection: {
      userInfo: false,
      cookies: false,
      httpHeaders: false,
      httpBodies: [],
      urlQueryParams: false,
    },
    ignoreErrors,
    denyUrls,
    beforeSend,
    beforeSendSpan,
    beforeBreadcrumb,
  })
  Sentry.addEventProcessor(scrubEvent)
  Sentry.setUser({ id: getVisitorId(storage) })

  // Запис екрана важить багато, тому завантажується окремо й не затримує сторінку.
  import('./replay.js').then(
    ({ createReplay }) => Sentry.addIntegration(createReplay()),
    () => {},
  )
  return true
}
