<script setup>
import { computed } from 'vue'
import { getSunPosition } from '../../scene/sky.js'

const props = defineProps({
  hour: { type: Number, required: true },
  sky: { type: Object, required: true },
  dark: { type: Boolean, required: true },
  hasGrid: { type: Boolean, required: true },
  snow: { type: String, required: true },
  shade: { type: String, required: true },
})

const stars = [
  [60, 50],
  [130, 96],
  [210, 38],
  [600, 60],
  [690, 112],
  [742, 40],
  [40, 140],
  [330, 24],
  [520, 30],
]
const neighbours = ['translate(20 262) scale(.95)', 'translate(662 252)']
const windows = [
  [22, 76],
  [72, 76],
  [22, 112],
  [72, 112],
]

const sun = computed(() => getSunPosition(props.hour))
const windowColor = computed(() => {
  if (!props.dark) return '#7fa9ad'
  return props.hasGrid ? '#ffd685' : '#0d2c30'
})
</script>

<template>
  <defs>
    <linearGradient id="sky-gradient" x2="0" y2="1">
      <stop :stop-color="sky.top" />
      <stop offset="1" :stop-color="sky.bottom" />
    </linearGradient>
  </defs>
  <rect width="800" height="500" fill="url(#sky-gradient)" />

  <g v-if="dark" fill="#f6f1e3">
    <circle v-for="[x, y] in stars" :key="x" :cx="x" :cy="y" r="1.8" opacity=".8" />
    <path d="M676 60a26 26 0 1 0 22 38 21 21 0 0 1-22-38z" />
  </g>
  <circle v-else :cx="sun.x" :cy="sun.y" r="24" fill="#fff0c4" />

  <path d="M0 372Q140 318 300 356T620 340T800 366V500H0Z" :fill="shade" />
  <g v-for="transform in neighbours" :key="transform" :transform="transform">
    <path d="M0 60 60 14 120 60V150H0Z" :fill="dark ? '#143d41' : '#8fa9a4'" />
    <path d="M-10 64 60 8 130 64 122 70 60 22-2 70Z" :fill="snow" />
    <rect
      v-for="[x, y] in windows"
      :key="`${x}-${y}`"
      :x="x"
      :y="y"
      width="24"
      height="24"
      rx="2"
      :fill="windowColor"
    />
  </g>
  <path d="M0 424Q220 396 400 414T800 410V500H0Z" :fill="snow" />
  <path d="M190 428h432l54 26H160z" :fill="shade" />
</template>
