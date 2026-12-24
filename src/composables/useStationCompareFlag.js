import { onMounted, ref } from 'vue'
import { isFeatureEnabled } from '../featureFlags.js'
import { fetchFlags, readCachedFlags } from '../services/runtimeFlags.js'

// Функцію видно, лише коли її випущено у збірці й не вимкнено на сервері.
// Серверний прапорець працює як аварійний вимикач: він діє без нової збірки.
export function useStationCompareFlag(storage) {
  if (!isFeatureEnabled('stationCompare')) return ref(false)
  // Локально серверної функції немає, тому досить прапорця збірки.
  if (!import.meta.env.PROD) return ref(true)

  const isVisible = ref(readCachedFlags(storage).stationCompare)
  onMounted(async () => {
    isVisible.value = (await fetchFlags(storage)).stationCompare
  })
  return isVisible
}
