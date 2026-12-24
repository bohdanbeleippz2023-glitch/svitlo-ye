<script setup>
import { computed, ref } from 'vue'
import { useAnalytics } from '../analytics/analytics.js'

const { isAvailable, consent, setConsent } = useAnalytics()
const isReopened = ref(false)
const isOpen = computed(() => isAvailable.value && (consent.value === null || isReopened.value))

function choose(value) {
  isReopened.value = false
  setConsent(value)
}

function open() {
  isReopened.value = true
}

defineExpose({ open })
</script>

<template>
  <section v-if="isOpen" class="consent" aria-labelledby="consent-title">
    <div>
      <h2 id="consent-title">Допоможеш зробити «Світло є» кращим?</h2>
      <p class="soft">
        Дозволь збирати статистику натискань і записувати, що відбувається на сторінці. Дані
        обробляє сервіс PostHog у США. Назви приладів і введений текст у них приховано. Рішення
        можна змінити внизу сторінки.
      </p>
    </div>
    <div class="actions">
      <button type="button" @click="choose('granted')">Дозволити</button>
      <button type="button" @click="choose('denied')">Не дозволяти</button>
    </div>
  </section>
</template>

<style scoped>
.consent {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 1rem 2rem;
  margin-bottom: 1.125rem;
  padding: 1.125rem 1.25rem;
  border: 1px solid var(--light);
  border-radius: 1.25rem;
  background: var(--panel);
}

.consent > div:first-child {
  flex: 1 1 24rem;
}

h2 {
  margin-bottom: 0.375rem;
  font-size: 1rem;
}

.actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.625rem;
}
</style>
