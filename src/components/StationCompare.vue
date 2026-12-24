<script setup>
import posthog from 'posthog-js'
import { computed } from 'vue'
import { useHome } from '../composables/useHome.js'
import { compareStations } from '../domain/stations.js'
import { formatDuration } from '../domain/time.js'
import { capacityOptions } from '../services/homeStorage.js'

const { capacityWh, startCharge, outageHours, totalWatts } = useHome()

const hint = computed(() => {
  if (totalWatts.value === 0) return 'Увімкни хоча б один прилад, щоб порівняти станції.'
  if (outageHours.value.length === 0) return 'Познач години без світла, щоб порівняти станції.'
  return ''
})

const stations = computed(() =>
  compareStations({
    capacities: capacityOptions,
    startCharge: startCharge.value,
    loadWatts: totalWatts.value,
    outageHours: outageHours.value,
  }),
)

function selectStation(station) {
  if (station.capacityWh === capacityWh.value) return
  capacityWh.value = station.capacityWh
  posthog.capture('station_capacity_selected', {
    capacity_wh: station.capacityWh,
    source: 'comparison',
    is_enough: station.isEnough,
  })
}
</script>

<template>
  <section class="compare" aria-labelledby="compare-title" data-testid="station-compare">
    <div class="head">
      <h2 id="compare-title">Порівняння станцій</h2>
      <p class="soft">
        {{ hint || 'Скільки годин без світла покриє кожна станція. Торкнись, щоб вибрати.' }}
      </p>
    </div>
    <ul v-if="!hint" role="list">
      <li v-for="station in stations" :key="station.capacityWh">
        <button
          type="button"
          :class="{ enough: station.isEnough }"
          :aria-pressed="station.capacityWh === capacityWh"
          @click="selectStation(station)"
        >
          <span class="display">{{ station.capacityWh }} Вт·год</span>
          <span class="bar" aria-hidden="true">
            <span :style="{ width: `${(station.coveredSteps / station.outageSteps) * 100}%` }" />
          </span>
          <span>
            {{ formatDuration(station.coveredSteps) }} із {{ formatDuration(station.outageSteps) }}
          </span>
          <span class="verdict">{{ station.isEnough ? 'Вистачить' : 'Замало' }}</span>
        </button>
      </li>
    </ul>
  </section>
</template>

<style scoped>
.compare {
  margin-top: 2.5rem;
}

.head {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: 0.25rem 1.5rem;
}

ul {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 0.75rem;
  margin-top: 1rem;
  padding: 0;
  list-style: none;
}

button {
  display: grid;
  gap: 0.625rem;
  width: 100%;
  padding: 1.125rem;
  border-radius: 1rem;
  background: var(--panel);
  text-align: left;
}

button[aria-pressed='true'] {
  border-color: var(--light);
  box-shadow: inset 0 0 0 1px var(--light);
}

.bar {
  overflow: hidden;
  height: 0.5rem;
  border-radius: 0.25rem;
  background: var(--line);
}

.bar span {
  display: block;
  height: 100%;
  border-radius: inherit;
  background: var(--out);
  transition: width 0.4s ease;
}

.enough .bar span {
  background: var(--light);
}

.verdict {
  color: var(--soft);
  font-size: 0.875rem;
}

.enough .verdict {
  color: var(--light);
  font-weight: 600;
}

@media (max-width: 960px) {
  ul {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 480px) {
  ul {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (prefers-reduced-motion: reduce) {
  .bar span {
    transition: none;
  }
}
</style>
