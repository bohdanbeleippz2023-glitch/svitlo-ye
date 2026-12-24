// Збирає застосунок у пам'яті та показує, що саме потрапило в JavaScript,
// і скільки важать файли. Завершується з помилкою, якщо перевищено бюджет.
import { gzipSync } from 'node:zlib'
import { build } from 'vite'

// Бюджет стосується коду, без якого сторінка не запуститься. Моніторинг додав до нього 59 кБ.
const JS_BUDGET_KB = 105
const kb = (bytes) => Number((bytes / 1000).toFixed(1))

const { output } = await build({ logLevel: 'error', build: { write: false } })

const packages = new Map()
for (const chunk of output.filter((file) => file.type === 'chunk')) {
  for (const [id, module] of Object.entries(chunk.modules)) {
    // Для шляху .../node_modules/@vue/shared/dist/... беремо "@vue/shared".
    const [, name] = id.match(/.*node_modules\/((?:@[^/]+\/)?[^/]+)/) ?? []
    const source = name ?? (id.includes('/src/') ? 'src (наш код)' : 'службовий код збирача')
    packages.set(source, (packages.get(source) ?? 0) + module.renderedLength)
  }
}

console.log('Склад JavaScript до мініфікації:')
console.table(
  [...packages]
    .sort((a, b) => b[1] - a[1])
    .map(([source, size]) => ({ Джерело: source, 'Розмір, кБ': kb(size) })),
)

const files = output.map((file) => {
  const content = file.type === 'chunk' ? file.code : file.source
  const isText = /\.(js|css|html|svg)$/.test(file.fileName)
  return {
    Файл: file.fileName,
    'Розмір, кБ': kb(Buffer.byteLength(content)),
    'gzip, кБ': isText ? kb(gzipSync(content).length) : null,
  }
})
console.log('Файли збірки:')
console.table(files)

const gzipOf = (chunks) =>
  kb(chunks.reduce((total, chunk) => total + gzipSync(chunk.code).length, 0))
const chunks = output.filter((file) => file.type === 'chunk')
const jsSize = gzipOf(chunks.filter((chunk) => !chunk.isDynamicEntry))
const lazySize = gzipOf(chunks.filter((chunk) => chunk.isDynamicEntry))
console.log(`Стартовий JavaScript після gzip: ${jsSize} кБ, бюджет ${JS_BUDGET_KB} кБ`)
console.log(`Завантажується пізніше або на вимогу: ${lazySize} кБ`)
if (jsSize > JS_BUDGET_KB) {
  console.error('Бюджет перевищено')
  process.exitCode = 1
}
