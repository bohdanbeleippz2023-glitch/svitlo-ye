<script setup>
import { useHome } from '../composables/useHome.js'
import { capacityOptions, startChargeOptions } from '../services/homeStorage.js'

const { capacityWh, startCharge } = useHome()
</script>

<template>
  <div class="field-pair">
    <div>
      <label for="capacity">Зарядна станція</label>
      <select id="capacity" v-model="capacityWh">
        <option v-for="value in capacityOptions" :key="value" :value="value">
          {{ value }} Вт·год
        </option>
      </select>
    </div>
    <div>
      <label for="start-charge">Заряд опівночі</label>
      <select id="start-charge" v-model="startCharge">
        <option v-for="value in startChargeOptions" :key="value" :value="value">
          {{ Math.round(value * 100) }} %
        </option>
      </select>
    </div>
  </div>
</template>
