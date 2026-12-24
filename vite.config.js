import { execSync } from 'node:child_process'
import process from 'node:process'
import { sentryVitePlugin } from '@sentry/vite-plugin'
import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'

// Версія збірки: короткий хеш коміту. За нею Sentry пов'язує помилку з релізом.
function getVersion() {
  try {
    const commit = process.env.GITHUB_SHA ?? execSync('git rev-parse HEAD', { stdio: 'pipe' })
    return `svitlo-ye@${String(commit).trim().slice(0, 12)}`
  } catch {
    return 'svitlo-ye@local'
  }
}

const version = getVersion()
// Доступ до Sentry є лише в CI. Без нього карти коду не створюються, тож не можуть потрапити на сайт.
const { SENTRY_AUTH_TOKEN, SENTRY_ORG, SENTRY_PROJECT } = process.env
const uploadsSourceMaps = Boolean(SENTRY_AUTH_TOKEN && SENTRY_ORG && SENTRY_PROJECT)

export default defineConfig({
  define: {
    'import.meta.env.VITE_APP_VERSION': JSON.stringify(version),
    // Прибирає зі збірки налагоджувальні повідомлення самого Sentry.
    __SENTRY_DEBUG__: false,
  },
  build: { sourcemap: uploadsSourceMaps ? 'hidden' : false },
  plugins: [
    vue(),
    uploadsSourceMaps &&
      sentryVitePlugin({
        org: SENTRY_ORG,
        project: SENTRY_PROJECT,
        authToken: SENTRY_AUTH_TOKEN,
        telemetry: false,
        release: { name: version },
        // Карти потрібні лише Sentry: після завантаження вони видаляються.
        sourcemaps: { filesToDeleteAfterUpload: ['dist/**/*.map'] },
      }),
  ],
})
