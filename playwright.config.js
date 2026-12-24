import { defineConfig, devices } from '@playwright/test'

const PORT = 4173
const preview = `npm run preview -- --port ${PORT} --strictPort`
// У CI тести отримують уже зібрану папку dist, тож друга збірка не потрібна.
const usesReadyDist = process.env.E2E_USE_DIST === 'true'

// Тестові відвідування не мають потрапляти в статистику Sentry.
const launchOptions = { args: ['--host-resolver-rules=MAP *.sentry.io 127.0.0.1:9'] }

// E2E перевіряє готову збірку, а не сервер розробки.
export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: `http://localhost:${PORT}`,
    locale: 'uk-UA',
    screenshot: 'on',
    video: 'on',
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'], channel: 'chromium', launchOptions } },
  ],
  webServer: {
    command: usesReadyDist ? preview : `npm run build && ${preview}`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: false,
  },
})
