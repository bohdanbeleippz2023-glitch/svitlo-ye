import { createApp } from 'vue'
import './fonts.css'
import './style.css'
import App from './App.vue'
import { initAnalytics } from './analytics/analytics.js'
import { initMonitoring } from './monitoring/sentry.js'

const app = createApp(App)
initMonitoring(app, window.localStorage)
initAnalytics(window.localStorage)
app.mount('#app')
