<script setup>
import { defineAsyncComponent, provide, ref } from 'vue'
import { useAnalytics } from './analytics/analytics.js'
import AddDeviceDialog from './components/AddDeviceDialog.vue'
import AnalyticsConsent from './components/AnalyticsConsent.vue'
import AppStatus from './components/AppStatus.vue'
import AdvicePanel from './components/AdvicePanel.vue'
import BatterySettings from './components/BatterySettings.vue'
import DayTimeline from './components/DayTimeline.vue'
import DeviceList from './components/DeviceList.vue'
import HouseScene from './components/HouseScene.vue'
import PowerStatus from './components/PowerStatus.vue'
import QuickAdd from './components/QuickAdd.vue'
import StationCompare from './components/StationCompare.vue'
import { useDayPlayback } from './composables/useDayPlayback.js'
import { createHome, HOME_KEY } from './composables/useHome.js'
import { useStationCompareFlag } from './composables/useStationCompareFlag.js'

const home = createHome({ storage: window.localStorage })
provide(HOME_KEY, home)

const { notice, hasFreeSlot } = home
const { isPlaying, toggle: togglePlayback, stop: stopPlayback } = useDayPlayback(home.step)

const showStationCompare = useStationCompareFlag(window.localStorage)

const showMonitoringCheck = new URLSearchParams(window.location.search).has('monitoring-check')
const MonitoringCheck = defineAsyncComponent(() => import('./components/MonitoringCheck.vue'))

const { isAvailable: hasAnalytics, consent, showsQuickAdd } = useAnalytics()
const consentPanel = ref(null)

const dialog = ref(null)
const stage = ref(null)

function openConsent() {
  consentPanel.value.open()
  window.scrollTo({ top: 0 })
}

function showAddedDevice() {
  stage.value.scrollIntoView?.({ block: 'nearest' })
}
</script>

<template>
  <div class="page">
    <header class="top">
      <h1>Світло є</h1>
      <p class="soft">
        Дізнайся, які прилади працюватимуть без світла і на скільки вистачить батареї.
      </p>
    </header>

    <AnalyticsConsent ref="consentPanel" />

    <main>
      <section ref="stage" class="stage" aria-label="Мій дім зараз">
        <HouseScene />
        <PowerStatus :is-playing="isPlaying" @toggle-playback="togglePlayback" />
      </section>

      <div class="under-stage">
        <p aria-live="polite" data-testid="notice">
          {{
            notice?.text ??
            'Торкнись кружечка на приладі, щоб увімкнути або вимкнути його. Жовтий працює, темний вимкнено, червоний лишився без живлення.'
          }}
        </p>
        <button type="button" class="primary" :disabled="!hasFreeSlot" @click="dialog.open()">
          {{ hasFreeSlot ? 'Додати прилад' : 'У домі більше немає місця' }}
        </button>
      </div>

      <QuickAdd v-if="showsQuickAdd" />

      <DayTimeline @seek="stopPlayback" />

      <StationCompare v-if="showStationCompare" />

      <div class="columns">
        <section aria-labelledby="devices-title">
          <DeviceList />
          <BatterySettings />
        </section>
        <AdvicePanel />
      </div>
    </main>

    <MonitoringCheck v-if="showMonitoringCheck" />

    <footer>
      <p class="soft">
        Оцінка за середньою потужністю, ККД 85 % і зарядкою до 500 Вт. Пускову потужність приладів
        застосунок не враховує.
      </p>
      <button v-if="hasAnalytics && consent" type="button" @click="openConsent">
        Статистика: {{ consent === 'granted' ? 'дозволено' : 'вимкнено' }}. Змінити
      </button>
      <AppStatus />
    </footer>

    <AddDeviceDialog ref="dialog" @added="showAddedDevice" />
  </div>
</template>

<style scoped>
.page {
  max-width: 77.5rem;
  margin: auto;
  padding-inline: max(1rem, 4vw);
}

.top {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: 0.25rem 1rem;
  padding-block: 1.125rem;
}

.stage {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 20rem;
  overflow: hidden;
  border-radius: 1.25rem;
  background: var(--panel);
}

.under-stage {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem 1.5rem;
  margin-top: 1rem;
}

.under-stage p {
  flex: 1 1 20rem;
}

.columns {
  display: grid;
  grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr);
  align-items: start;
  gap: 2.5rem;
  padding-block: 2.5rem 3rem;
}

footer {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem 1.5rem;
  padding-block: 1.125rem 2rem;
  border-top: 1px solid var(--line);
}

footer .soft {
  flex: 1 1 20rem;
}

@media (max-width: 960px) {
  .stage,
  .columns {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
