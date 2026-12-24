<script setup>
import * as Sentry from '@sentry/vue'
import { ref } from 'vue'

// Панель для перевірки моніторингу. Відкривається лише за адресою з ?monitoring-check.
const status = ref('Дії нижче створюють справжні події в Sentry.')

function throwError() {
  throw new Error('Перевірка моніторингу: необроблена помилка')
}

function breakStorage() {
  Storage.prototype.setItem = () => {
    throw new DOMException('Перевірка моніторингу: сховище заповнене', 'QuotaExceededError')
  }
  status.value = 'Збереження зламано до оновлення сторінки. Тепер додай прилад.'
}

function signIn() {
  Sentry.setUser({ id: '12345', email: 'student@example.com', segment: 'test_user' })
  status.value = 'Події надсилаються від тестового користувача student@example.com.'
}

function signOut() {
  Sentry.setUser(null)
  status.value = 'Дані тестового користувача очищено.'
}
</script>

<template>
  <section aria-labelledby="monitoring-title">
    <h2 id="monitoring-title">Перевірка моніторингу</h2>
    <p class="soft" role="status">{{ status }}</p>
    <div>
      <button type="button" @click="throwError">Викликати помилку</button>
      <button type="button" @click="breakStorage">Зламати збереження</button>
      <button type="button" @click="signIn">Увійти як тестовий користувач</button>
      <button type="button" @click="signOut">Вийти</button>
    </div>
  </section>
</template>

<style scoped>
section {
  margin-bottom: 2rem;
  padding: 1.25rem;
  border: 1px dashed var(--out);
  border-radius: 1rem;
}

div {
  display: flex;
  flex-wrap: wrap;
  gap: 0.625rem;
  margin-top: 0.875rem;
}
</style>
