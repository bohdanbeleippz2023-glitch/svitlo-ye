<script setup>
import { computed } from 'vue'
import { useHome } from '../composables/useHome.js'
import { formatTime, STEPS_PER_HOUR } from '../domain/time.js'

const { advice, applyAdvice, findDevice, totalWatts } = useHome()

const verdict = computed(() => {
  const { status, depletedAt } = advice.value
  if (status === 'empty') return 'Вибери хоча б один прилад'
  if (status === 'no-outages') return 'Сьогодні без відключень'
  if (status === 'enough') return 'Заряду вистачить на всю добу'
  return `Батарея сяде о ${formatTime(depletedAt)}`
})

const canApply = computed(() => advice.value.turnOffIds.length > 0)

const tips = computed(() => {
  const { status, minCharge, turnOffIds, neededCapacityWh, chargeBefore } = advice.value
  if (status === 'empty') return ['Натисни на прилад у будинку або в списку.']

  const list = []
  if (status === 'short') {
    if (canApply.value) {
      const names = turnOffIds.map((id) => findDevice(id).name).join(', ')
      list.push(`На час відключень вимкни: ${names}. Тоді заряду вистачить.`)
    } else {
      list.push('Навіть з одним приладом цієї станції замало.')
    }
    list.push(
      neededCapacityWh === null
        ? 'Більша станція не допоможе: замало годин зі світлом, щоб її зарядити.'
        : `Або візьми станцію від ${neededCapacityWh} Вт·год, щоб нічого не вимикати.`,
    )
  } else {
    list.push(`Разом прилади беруть близько ${totalWatts.value} Вт.`)
    if (status === 'enough') {
      list.push(`Найнижчий заряд за добу: ${Math.round(minCharge * 100)} %.`)
    }
  }

  if (chargeBefore.length > 0) {
    const times = chargeBefore.map((hour) => formatTime(hour * STEPS_PER_HOUR)).join(' та ')
    list.push(`Перевір заряд станції й телефонів до ${times}.`)
  }
  return list
})
</script>

<template>
  <section class="advice" aria-live="polite" data-testid="advice">
    <h2>{{ verdict }}</h2>
    <ul role="list">
      <li v-for="tip in tips" :key="tip">{{ tip }}</li>
    </ul>
    <button v-if="canApply" type="button" class="primary" @click="applyAdvice">
      Застосувати пораду
    </button>
  </section>
</template>

<style scoped>
.advice {
  padding: 1.75rem;
  border-radius: 1.25rem;
  background: var(--panel);
}

h2 {
  margin-bottom: 1rem;
  font-size: clamp(1.375rem, 3vw, 1.875rem);
}

ul {
  display: grid;
  gap: 0.875rem;
  padding: 0;
  list-style: none;
}

li {
  padding-top: 0.875rem;
  border-top: 1px solid var(--line);
}

button {
  margin-top: 1.25rem;
}
</style>
