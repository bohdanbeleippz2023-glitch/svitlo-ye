import { createApp } from 'vue'
import './fonts.css'
import './style.css'
import App from './App.vue'
import { initMonitoring } from './monitoring/sentry.js'

const app = createApp(App)
initMonitoring(app, window.localStorage)
app.mount('#app')
