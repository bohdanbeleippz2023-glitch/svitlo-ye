import { defineConfig, mergeConfig } from 'vitest/config'
import viteConfig from './vite.config.js'

export default mergeConfig(
  viteConfig,
  defineConfig({
    test: {
      environment: 'jsdom',
      include: ['tests/**/*.test.js'],
      setupFiles: ['tests/support/setup.js'],
      restoreMocks: true,
      // Записи логера перевіряють окремі тести, у виводі вони заважають.
      onConsoleLog: (line) => !line.startsWith('{"'),
      coverage: {
        provider: 'v8',
        include: ['src/**/*.{js,vue}'],
        exclude: ['src/main.js'],
        reporter: ['text', 'html', 'lcov'],
        // Поріг якості: якщо покриття нижче, команда завершується з помилкою.
        thresholds: { lines: 90, functions: 90, statements: 90, branches: 85 },
      },
    },
  }),
)
