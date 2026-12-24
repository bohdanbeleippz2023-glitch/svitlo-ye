import js from '@eslint/js'
import { defineConfig, globalIgnores } from 'eslint/config'
import prettier from 'eslint-config-prettier/flat'
import vue from 'eslint-plugin-vue'
import globals from 'globals'

export default defineConfig([
  globalIgnores([
    'dist',
    'coverage',
    'playwright-report',
    'test-results',
    'reports',
    '.stryker-tmp',
    '.vercel',
  ]),
  js.configs.recommended,
  vue.configs['flat/recommended'],
  {
    rules: {
      'no-unused-vars': 'error',
      'no-console': ['error', { allow: ['warn', 'error'] }],
      eqeqeq: 'error',
      'prefer-const': 'error',
      'no-var': 'error',
      'vue/no-unused-refs': 'error',
      'vue/no-undef-components': 'error',
    },
  },
  { files: ['src/**/*.{js,vue}', 'tests/**/*.js'], languageOptions: { globals: globals.browser } },
  {
    files: ['*.config.js', 'api/**/*.js', 'e2e/**/*.js', 'scripts/**/*.js'],
    languageOptions: { globals: { ...globals.node, document: 'readonly' } },
  },
  { files: ['scripts/**/*.js'], rules: { 'no-console': 'off' } },
  // Останнім: вимикає правила ESLint про вигляд коду, за який відповідає Prettier.
  prettier,
])
