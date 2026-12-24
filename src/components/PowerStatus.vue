<script setup>
import { computed } from 'vue'
import { useHome } from '../composables/useHome.js'
import { formatDuration, formatTime } from '../domain/time.js'

defineProps({ isPlaying: { type: Boolean, default: false } })
defineEmits(['toggle-playback'])

const LOW_CHARGE = 0.2
const titles = { grid: 'Світло є', battery: 'Дім на батареї', none: 'Дім без живлення' }

const { status, step } = useHome()

const percent = computed(() => Math.round(status.value.charge * 100))
const forecast = computed(() => {
  const { source, changesAt, depletesAt } = status.value
  if (source === 'grid') {
    return changesAt === null
      ? 'До опівночі світло буде'
      : `До відключення ${formatDuration(changesAt - step.value)}`
  }
  if (source === 'none') {
    return `Світло повернеться ${changesAt === null ? 'після опівночі' : `о ${formatTime(changesAt)}`}`
  }
  if (depletesAt !== null) return `Вистачить ще на ${formatDuration(depletesAt - step.value)}`
  return `Дотягне до ${changesAt === null ? 'опівночі' : formatTime(changesAt)}`
})
</script>

<template>
  <div class="status">
    <div>
      <p class="clock display" data-testid="clock">{{ formatTime(step) }}</p>
      <p class="source" :class="{ out: status.source === 'none' }" data-testid="source">
        {{ titles[status.source] }}
      </p>
    </div>

    <div>
      <p class="percent display" data-testid="charge">{{ percent }} %</p>
      <div class="battery" aria-hidden="true">
        <div
          class="fill"
          :class="{ low: status.charge < LOW_CHARGE }"
          :style="{ width: `${percent}%` }"
        ></div>
      </div>
      <p class="forecast soft" data-testid="forecast">{{ forecast }}</p>
    </div>

    <button type="button" class="primary" @click="$emit('toggle-playback')">
      {{ isPlaying ? 'Зупинити' : 'Прожити добу' }}
    </button>
  </div>
</template>

<style scoped>
.status {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 1.125rem;
  padding: 1.75rem;
}

.clock {
  font-size: 3.25rem;
  font-variant-numeric: tabular-nums;
}

.source {
  color: var(--light);
  font-size: 1.125rem;
  font-weight: 600;
}

.source.out {
  color: var(--out);
}

.percent {
  margin-bottom: 0.5rem;
  font-size: 1.75rem;
}

.battery {
  position: relative;
  height: 3.25rem;
  padding: 4px;
  border: 2px solid var(--ink);
  border-radius: 0.75rem;
}

.battery::after {
  position: absolute;
  top: 14px;
  right: -9px;
  width: 6px;
  height: 20px;
  border-radius: 0 4px 4px 0;
  background: var(--ink);
  content: '';
}

.fill {
  height: 100%;
  border-radius: 6px;
  background: var(--light);
}

.fill.low {
  background: var(--out);
}

.forecast {
  margin-top: 0.5rem;
}

@media (max-width: 960px) {
  .status {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0.75rem 1.5rem;
    padding: 1.25rem 1.5rem 1.25rem 1.25rem;
  }

  .clock {
    font-size: 2.5rem;
  }

  .primary {
    grid-column: 1 / -1;
  }
}
</style>
