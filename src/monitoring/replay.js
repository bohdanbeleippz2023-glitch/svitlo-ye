import { replayIntegration } from '@sentry/vue'

export const createReplay = () => replayIntegration({ maskAllText: true, maskAllInputs: true })
