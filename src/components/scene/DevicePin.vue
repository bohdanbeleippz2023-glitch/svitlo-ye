<script setup>
defineProps({
  device: { type: Object, required: true },
  on: { type: Boolean, required: true },
  running: { type: Boolean, required: true },
  highlighted: { type: Boolean, default: false },
})
defineEmits(['toggle'])
</script>

<template>
  <button
    type="button"
    class="pin"
    :class="{ dead: on && !running, highlighted }"
    :aria-label="`${device.name}, ${device.averageWatts} Вт${on && !running ? ', немає живлення' : ''}`"
    :aria-pressed="on"
    @click="$emit('toggle')"
  >
    <span class="knob">
      <svg viewBox="0 0 16 16" aria-hidden="true">
        <path d="M8 1.5v6M4.2 4a5.6 5.6 0 1 0 7.6 0" />
      </svg>
    </span>
    <span class="name">{{ device.name }}</span>
  </button>
</template>

<style scoped>
.pin {
  position: absolute;
  display: grid;
  place-items: center;
  width: 2.75rem;
  height: 2.75rem;
  padding: 0;
  border: 0;
  border-radius: 50%;
  transform: translate(-50%, -50%);
}

.knob {
  display: grid;
  place-items: center;
  width: 30px;
  height: 30px;
  border: 2px solid var(--ink);
  border-radius: 50%;
  background: var(--bg);
  color: var(--ink);
  box-shadow: 0 2px 0 #0006;
  transition: transform 0.15s;
}

/* Хвиля кілька разів показує, що на кружечок можна натиснути. */
.knob::before {
  position: absolute;
  width: 30px;
  height: 30px;
  border: 3px solid var(--ink);
  border-radius: 50%;
  opacity: 0;
  animation: ring 1.6s ease-out 4;
  content: '';
}

.knob svg {
  width: 16px;
  height: 16px;
  fill: none;
  stroke: currentColor;
  stroke-linecap: round;
  stroke-width: 2.2;
}

.pin:hover .knob,
.pin:focus-visible .knob {
  transform: scale(1.18);
}

.pin[aria-pressed='true'] .knob {
  border-color: var(--on-light);
  background: var(--light);
  color: var(--on-light);
}

.pin.dead .knob {
  background: var(--out);
}

.name {
  position: absolute;
  bottom: 42px;
  left: 50%;
  padding: 5px 10px;
  border-radius: 8px;
  background: var(--ink);
  color: var(--on-light);
  font-size: 0.875rem;
  font-weight: 600;
  white-space: nowrap;
  opacity: 0;
  pointer-events: none;
  transform: translateX(-50%);
}

.pin:hover,
.pin:focus-visible,
.pin.highlighted {
  z-index: 4;
}

.pin:hover .name,
.pin:focus-visible .name,
.pin.highlighted .name {
  opacity: 1;
}

@keyframes ring {
  0% {
    opacity: 0.9;
    transform: scale(1);
  }
  100% {
    opacity: 0;
    transform: scale(1.9);
  }
}

@media (prefers-reduced-motion: reduce) {
  .knob {
    transition: none;
  }

  .knob::before {
    animation: none;
  }
}
</style>
