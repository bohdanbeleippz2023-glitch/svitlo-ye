import posthog from 'posthog-js'
import { createApp } from 'vue'
import './fonts.css'
import './style.css'
import App from './App.vue'
import { posthogLog } from './services/posthogLog.js'

const posthogToken = import.meta.env.VITE_POSTHOG_PROJECT_TOKEN?.trim()
const posthogHost = import.meta.env.VITE_POSTHOG_HOST?.trim()

const app = createApp(App)

// Без налаштувань PostHog застосунок працює, але аналітика не надсилається.
if (posthogToken && posthogHost) {
  posthog.init(posthogToken, {
    api_host: posthogHost,
    defaults: '2026-08-30',
    // Необроблені помилки window та відхилені проміси.
    capture_exceptions: true,
    logs: { serviceName: 'svitlo-ye', environment: import.meta.env.MODE },
  })

  // Помилки всередині Vue не доходять до window, тому передаємо їх окремо.
  app.config.errorHandler = (err) => {
    console.error(err)
    posthog.captureException(err)
  }
} else if (import.meta.env.DEV) {
  const missing = posthogToken ? 'VITE_POSTHOG_HOST' : 'VITE_POSTHOG_PROJECT_TOKEN'
  console.error(
    `${missing} variable required by PostHog is missing or un-configured, this causes events to be silently missed. This error stops appearing once ${missing} is configured`,
  )
}

app.mount('#app')
posthogLog.info('app started')
