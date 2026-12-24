<script setup>
import posthog from 'posthog-js'
import { useHome } from '../composables/useHome.js'
import { capacityOptions, startChargeOptions } from '../services/homeStorage.js'

const { capacityWh, startCharge } = useHome()

function trackCapacity() {
  posthog.capture('station_capacity_selected', {
    capacity_wh: capacityWh.value,
    source: 'settings',
  })
}

function trackStartCharge() {
  posthog.capture('start_charge_changed', {
    start_charge_percent: Math.round(startCharge.value * 100),
  })
}
</script>

<template>
  <div class="field-pair">
    <div>
      <label for="capacity">Зарядна станція</label>
      <select id="capacity" v-model="capacityWh" @change="trackCapacity">
        <option v-for="value in capacityOptions" :key="value" :value="value">
          {{ value }} Вт·год
        </option>
      </select>
    </div>
    <div>
      <label for="start-charge">Заряд опівночі</label>
      <select id="start-charge" v-model="startCharge" @change="trackStartCharge">
        <option v-for="value in startChargeOptions" :key="value" :value="value">
          {{ Math.round(value * 100) }} %
        </option>
      </select>
    </div>
  </div>
</template>
