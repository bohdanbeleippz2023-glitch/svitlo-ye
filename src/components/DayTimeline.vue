<script setup>
import { computed } from 'vue'
import { useHome } from '../composables/useHome.js'
import { formatTime, HOURS_PER_DAY, STEPS_PER_DAY } from '../domain/time.js'

const emit = defineEmits(['seek'])

const CHART_HEIGHT = 92
const { day, outageHours, step, toggleOutage } = useHome()

const hours = Array.from({ length: HOURS_PER_DAY }, (_, hour) => hour)
const formatHour = (hour) => String(hour).padStart(2, '0')
const points = computed(() =>
  day.value.charge.map((charge, x) => `${x} ${(100 - charge * CHART_HEIGHT).toFixed(1)}`).join('L'),
)
const needleLeft = computed(() => `${((step.value + 0.5) / STEPS_PER_DAY) * 100}%`)

function seek(event) {
  emit('seek')
  step.value = Number(event.target.value)
}
</script>

<template>
  <section class="timeline" aria-labelledby="timeline-title">
    <h2 id="timeline-title">Доба вдома</h2>
    <p class="soft">Натисни на годину, щоб позначити відключення. Крива показує заряд батареї.</p>

    <div class="chart">
      <svg preserveAspectRatio="none" :viewBox="`0 0 ${STEPS_PER_DAY} 100`" aria-hidden="true">
        <path :d="`M0 100L${points}L${STEPS_PER_DAY} 100Z`" class="area" />
        <path :d="`M${points}`" class="line" />
      </svg>
      <div class="needle" :style="{ left: needleLeft }"></div>
    </div>

    <input
      class="slider"
      type="range"
      min="0"
      :max="STEPS_PER_DAY - 1"
      :value="step"
      aria-label="Час доби"
      :aria-valuetext="formatTime(step)"
      @input="seek"
    />

    <div class="hours" role="group" aria-label="Години без світла">
      <button
        v-for="hour in hours"
        :key="hour"
        type="button"
        :aria-label="`Без світла з ${formatHour(hour)}:00 до ${formatHour(hour + 1)}:00`"
        :aria-pressed="outageHours.includes(hour)"
        @click="toggleOutage(hour)"
      >
        {{ formatHour(hour) }}
      </button>
    </div>
  </section>
</template>

<style scoped>
.timeline {
  margin-top: 1.75rem;
}

.timeline h2 {
  margin-bottom: 0.375rem;
}

.chart {
  position: relative;
  margin-top: 0.875rem;
}

.chart svg {
  display: block;
  width: 100%;
  height: 7.5rem;
}

.area {
  fill: var(--light);
  opacity: 0.22;
}

.line {
  fill: none;
  stroke: var(--light);
  stroke-width: 3;
  vector-effect: non-scaling-stroke;
}

.needle {
  position: absolute;
  top: 0;
  bottom: 0;
  width: 2px;
  background: var(--ink);
  pointer-events: none;
}

.slider {
  display: block;
  width: 100%;
  height: 2.75rem;
  margin: 0;
  accent-color: var(--light);
  cursor: pointer;
}

.hours {
  display: grid;
  grid-template-columns: repeat(24, minmax(0, 1fr));
  gap: 2px;
}

.hours button {
  padding: 0;
  border: 0;
  border-radius: 4px;
  background: #d9b15f;
  color: var(--on-light);
  font-size: 0.875rem;
  font-variant-numeric: tabular-nums;
}

.hours button:hover {
  filter: brightness(1.12);
}

.hours button[aria-pressed='true'] {
  background: repeating-linear-gradient(135deg, #7d3427 0 5px, #8a3a2a 5px 10px);
  color: var(--ink);
}

@media (max-width: 620px) {
  .hours {
    grid-template-columns: repeat(12, minmax(0, 1fr));
  }
}
</style>
