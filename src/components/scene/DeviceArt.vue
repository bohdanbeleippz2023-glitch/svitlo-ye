<script setup>
// Малюнок приладу. running — чи прилад увімкнений і має живлення.
// Прилади з каталогу намальовані на своїх місцях, додані — від точки (0, 0).
defineProps({
  kind: { type: String, required: true },
  running: { type: Boolean, required: true },
  dark: { type: Boolean, default: false },
})

const lamps = [
  [300, 150],
  [500, 150],
  [300, 290],
  [500, 290],
]
</script>

<template>
  <template v-if="kind === 'led-lights'">
    <g v-for="[x, y] in lamps" :key="`${x}-${y}`" :transform="`translate(${x} ${y})`">
      <path d="M0 0v20" stroke="#24403c" stroke-width="3" />
      <path d="M-17 34q17-24 34 0z" :fill="running && dark ? '#fff3cf' : '#58716a'" />
      <path
        v-if="running && dark"
        d="M-15 34h30l44 102h-118z"
        fill="#fff0bd"
        opacity=".32"
        pointer-events="none"
      />
    </g>
  </template>

  <template v-else-if="kind === 'laptop'">
    <path d="M316 246h76v7h-76zM324 253h6v33h-6zM380 253h6v33h-6z" fill="#5a3227" />
    <path d="M334 214h42v27h-42z" fill="#22393a" />
    <path d="M337 217h36v21h-36z" :fill="running ? '#a8e6ee' : '#31504f'" />
    <path d="M328 241h54v5h-54z" fill="#dfe5df" />
  </template>

  <template v-else-if="kind === 'router'">
    <path d="M540 226h50v6h-50z" fill="#5a3227" />
    <path d="M546 214h38v12h-38z" fill="#f6f1e3" />
    <path d="M550 214v-20M580 214v-20" stroke="#f6f1e3" stroke-width="3" />
    <circle cx="555" cy="220" r="2.6" :fill="running ? '#8ff0c1' : '#48605b'" />
    <circle cx="564" cy="220" r="2.6" :fill="running ? '#8ff0c1' : '#48605b'" />
    <rect x="540" y="190" width="50" height="44" fill="transparent" />
  </template>

  <template v-else-if="kind === 'fridge'">
    <rect x="214" y="330" width="54" height="96" rx="5" fill="#eef0e6" />
    <path d="M241 330h22q5 0 5 5v86q0 5-5 5h-22z" fill="#cbd5cd" />
    <path d="M214 362h54" stroke="#7f938c" stroke-width="2.5" />
    <path
      d="M221 340v14M221 370v24"
      stroke="#58716a"
      stroke-width="3.5"
      stroke-linecap="round"
    />
    <circle cx="260" cy="339" r="2.8" :fill="running ? '#38b27b' : '#7f938c'" />
  </template>

  <template v-else-if="kind === 'gas-boiler'">
    <rect x="350" y="306" width="40" height="60" rx="5" fill="#f6f1e3" />
    <path d="M360 366v60M380 366v60" stroke="#c7824c" stroke-width="4" />
    <path
      d="M370 322q10 10 6 18a7 7 0 0 1-13-3q0-6 7-15z"
      :fill="running ? '#ff7a59' : '#a9b8b0'"
    />
  </template>

  <template v-else-if="kind === 'tv'">
    <rect x="414" y="334" width="84" height="50" rx="4" fill="#132a2b" />
    <rect x="418" y="338" width="76" height="42" :fill="running ? '#8fd3e0' : '#26413f'" />
    <path v-if="running" d="M418 368l22-16 18 12 16-9 20 14v11h-76z" fill="#2f8a86" />
    <path d="M408 398h96v28h-96z" fill="#5a3227" />
    <path d="M446 384h20v14h-20z" fill="#132a2b" />
  </template>

  <template v-else-if="kind === 'coffee'">
    <path d="M-17-38h34v9h-34zM-17-38h11v38h-11zM-17-5h34v5h-34z" fill="#22393a" />
    <path d="M-1-29h9v5h-9z" fill="#c25a41" />
    <path d="M-3-17h13v8q0 4-4 4h-5q-4 0-4-4z" fill="#f6f1e3" />
    <circle cx="-11" cy="-31" r="2.4" :fill="running ? '#8ff0c1' : '#58716a'" />
    <path v-if="running" d="M3-19v-5" stroke="#7a4a2a" stroke-width="2" />
  </template>

  <template v-else-if="kind === 'microwave'">
    <rect x="-23" y="-27" width="46" height="27" rx="3" fill="#f6f1e3" />
    <rect
      x="-19"
      y="-23"
      width="28"
      height="19"
      rx="2"
      :fill="running ? '#ffb35c' : '#22393a'"
    />
    <circle cx="16" cy="-18" r="3" fill="#58716a" />
    <circle cx="16" cy="-9" r="3" fill="#58716a" />
  </template>

  <template v-else-if="kind === 'multicooker'">
    <path d="M-19-24h38v18q0 6-6 6h-26q-6 0-6-6z" fill="#f6f1e3" />
    <path d="M-19-26q19-14 38 0z" fill="#c25a41" />
    <rect x="-9" y="-17" width="18" height="9" rx="2" :fill="running ? '#ff7a59' : '#58716a'" />
  </template>

  <template v-else-if="kind === 'computer'">
    <rect x="-26" y="-36" width="36" height="25" rx="2" fill="#132a2b" />
    <rect x="-23" y="-33" width="30" height="19" :fill="running ? '#a8e6ee' : '#31504f'" />
    <path d="M-11-11h6v7h8v4h-22v-4h8z" fill="#132a2b" />
    <rect x="14" y="-36" width="15" height="36" rx="2" fill="#22393a" />
    <circle cx="21" cy="-29" r="2.5" :fill="running ? '#8ff0c1' : '#58716a'" />
  </template>

  <template v-else-if="kind === 'phone'">
    <rect x="-9" y="-33" width="18" height="33" rx="3" fill="#132a2b" />
    <rect x="-6" y="-29" width="12" height="23" :fill="running ? '#8ff0c1' : '#31504f'" />
    <path d="M9-4h12" stroke="#132a2b" stroke-width="3" />
  </template>

  <template v-else>
    <rect x="-18" y="-30" width="36" height="30" rx="4" fill="#2f6c69" />
    <path d="M2-25l-9 12h7l-2 9 9-12h-7z" :fill="running ? '#ffd685' : '#143d41'" />
  </template>
</template>
