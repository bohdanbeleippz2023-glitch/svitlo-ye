<script setup>
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { useHome } from '../composables/useHome.js'
import { useMediaQuery } from '../composables/useMediaQuery.js'
import { STEPS_PER_HOUR } from '../domain/time.js'
import { devicePins, NARROW_VIEW, slots, WIDE_VIEW } from '../scene/layout.js'
import { getSky, isDark } from '../scene/sky.js'
import DeviceArt from './scene/DeviceArt.vue'
import DevicePin from './scene/DevicePin.vue'
import SceneBackdrop from './scene/SceneBackdrop.vue'

const HIGHLIGHT_MS = 2600
const LOW_CHARGE = 0.2

const { devices, isOn, isRunning, notice, status, step, toggleDevice } = useHome()

const hour = computed(() => step.value / STEPS_PER_HOUR)
const sky = computed(() => getSky(hour.value))
const dark = computed(() => isDark(hour.value))
const lit = computed(() => dark.value && isRunning('led-lights'))

const snow = computed(() => (dark.value ? '#a9c6c6' : '#f3f5ee'))
const shade = computed(() => (dark.value ? '#7ea3a5' : '#d2ddd8'))
const walls = computed(() => {
  if (!dark.value) return ['#cfc6a6', '#bfb695']
  return lit.value ? ['#f0b95f', '#e3a54c'] : ['#1c4344', '#173a3c']
})

// Лампи малюються першими, щоб їхнє світло падало за меблі.
const builtInDevices = computed(() =>
  devices.value
    .filter((device) => device.slot === undefined)
    .sort((a, b) => (b.id === 'led-lights') - (a.id === 'led-lights')),
)
const customDevices = computed(() => devices.value.filter((device) => device.slot !== undefined))

const isNarrow = useMediaQuery('(max-width: 620px)')
const view = computed(() => (isNarrow.value ? NARROW_VIEW : WIDE_VIEW))

function getPinStyle(device) {
  const pin = device.slot === undefined ? devicePins[device.id] : slots[device.slot].pin
  const { x, y, width, height } = view.value
  return { left: `${((pin.x - x) / width) * 100}%`, top: `${((pin.y - y) / height) * 100}%` }
}

const highlightedId = ref(null)
let highlightTimer = null
watch(notice, (value) => {
  clearTimeout(highlightTimer)
  highlightedId.value = value?.id ?? null
  highlightTimer = setTimeout(() => (highlightedId.value = null), HIGHLIGHT_MS)
})
onBeforeUnmount(() => clearTimeout(highlightTimer))
</script>

<template>
  <div class="house">
    <svg
      :viewBox="`${view.x} ${view.y} ${view.width} ${view.height}`"
      role="img"
      aria-label="Будинок у розрізі: світло в кімнатах змінюється разом із часом"
    >
      <SceneBackdrop
        :hour="hour"
        :sky="sky"
        :dark="dark"
        :has-grid="status.source === 'grid'"
        :snow="snow"
        :shade="shade"
      />

      <!-- Стіни, дах і димар -->
      <rect x="196" y="140" width="408" height="290" fill="#6b3b2f" />
      <path d="M172 150 400 30 628 150Z" fill="#7d4636" />
      <path d="M400 30 628 150H400Z" fill="#6a392d" />
      <path d="M156 156 400 18 644 156 630 168 400 44 170 168Z" :fill="snow" />
      <path d="M400 18 644 156 630 168 400 44Z" :fill="shade" />
      <rect x="506" y="44" width="34" height="62" fill="#57302a" />
      <rect x="501" y="38" width="44" height="11" rx="4" :fill="snow" />
      <path
        v-if="isRunning('gas-boiler')"
        d="M522 34q-14-14 0-24t2-16"
        fill="none"
        stroke="#f6f1e3"
        stroke-width="7"
        stroke-linecap="round"
        opacity=".35"
      />

      <!-- Кімнати -->
      <rect class="room" x="202" y="150" width="196" height="136" :fill="walls[0]" />
      <rect class="room" x="402" y="150" width="196" height="136" :fill="walls[1]" />
      <rect class="room" x="202" y="290" width="196" height="136" :fill="walls[1]" />
      <rect class="room" x="402" y="290" width="196" height="136" :fill="walls[0]" />
      <circle
        cx="400"
        cy="106"
        r="17"
        :fill="lit ? '#ffd685' : '#2a4c4b'"
        :stroke="snow"
        stroke-width="4"
      />

      <!-- Вікна й меблі -->
      <g :fill="sky.bottom" stroke="#f6f1e3" stroke-width="4">
        <rect x="216" y="172" width="42" height="50" />
        <rect x="424" y="172" width="50" height="62" />
      </g>
      <path d="M208 262h88v24h-88z" fill="#2f6c69" />
      <path d="M208 248h12v38h-12z" fill="#5a3227" />
      <path d="M222 252h26v12h-26z" fill="#f6f1e3" />
      <path d="M416 256h84v30h-84z" fill="#c25a41" />
      <path d="M412 244h14v42h-14zM490 244h14v42h-14z" fill="#a84a35" />
      <path d="M276 384h66v42h-66z" fill="#2f6c69" />
      <path d="M272 378h74v7h-74z" fill="#f6f1e3" />

      <g
        v-for="device in builtInDevices"
        :key="device.id"
        class="device"
        :class="{ off: !isOn(device.id) }"
        @click="toggleDevice(device.id)"
      >
        <DeviceArt :kind="device.id" :running="isRunning(device.id)" :dark="dark" />
      </g>

      <!-- Зарядна станція -->
      <rect x="536" y="376" width="56" height="50" rx="7" fill="#132a2b" />
      <path d="M548 376v-9h32v9" fill="none" stroke="#132a2b" stroke-width="6" />
      <rect x="543" y="384" width="42" height="13" rx="2" fill="#31504f" />
      <rect
        x="543"
        y="384"
        :width="42 * status.charge"
        height="13"
        rx="2"
        :fill="status.charge < LOW_CHARGE ? '#ff7a59' : '#ffd685'"
      />
      <circle cx="551" cy="411" r="4" fill="#58716a" />
      <circle cx="565" cy="411" r="4" fill="#58716a" />

      <g
        v-for="device in customDevices"
        :key="device.id"
        class="device"
        :class="{ off: !isOn(device.id) }"
        :transform="`translate(${slots[device.slot].x} ${slots[device.slot].y})`"
        @click="toggleDevice(device.id)"
      >
        <path v-if="slots[device.slot].hasShelf" d="M-28 0h56v5h-56z" fill="#5a3227" />
        <DeviceArt :kind="device.kind" :running="isRunning(device.id)" />
      </g>

      <path d="M196 286h408v5H196zM398 150h5v276h-5zM190 426h420v8H190z" fill="#4c2821" />
    </svg>

    <DevicePin
      v-for="device in devices"
      :key="device.id"
      :device="device"
      :on="isOn(device.id)"
      :running="isRunning(device.id)"
      :highlighted="highlightedId === device.id"
      :style="getPinStyle(device)"
      @toggle="toggleDevice(device.id)"
    />
  </div>
</template>

<style scoped>
.house {
  position: relative;
  align-self: center;
  aspect-ratio: 8 / 5;
}

.house > svg {
  display: block;
  width: 100%;
  height: 100%;
}

.room {
  transition: fill 0.5s;
}

.device {
  cursor: pointer;
}

.device.off {
  opacity: 0.38;
}

@media (max-width: 620px) {
  .house {
    aspect-ratio: 1;
  }
}

@media (prefers-reduced-motion: reduce) {
  .room {
    transition: none;
  }
}
</style>
