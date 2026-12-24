import { defineConfig } from 'vitest/config'

// Розрахунки не потребують браузера, тому мутації перевіряються в Node.js: так швидше.
export default defineConfig({
  test: {
    environment: 'node',
    include: ['tests/unit/{time,load,simulation,status,advice,customDevice}.test.js'],
  },
})
