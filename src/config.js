const labels = {
  development: 'Режим розробки',
  preview: 'Тестова версія',
  production: 'Робоча версія',
}

// Режим застосунку зі змінної VITE_APP_STATUS. Невідоме значення вважаємо розробкою,
// щоб помилкова збірка не видавала себе за робочу.
export function getAppStatus(env = import.meta.env) {
  const id = Object.hasOwn(labels, env.VITE_APP_STATUS) ? env.VITE_APP_STATUS : 'development'
  return { id, label: labels[id] }
}

const unusedDemoVariable = 42
