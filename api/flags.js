import { flagsClient } from '@vercel/flags-core'

// Виконується на сервері Vercel. Доступ до налаштувань прапорців лишається тут,
// а браузер отримує лише готове значення.
export default async function handler(request, response) {
  // Другий аргумент — безпечне значення, якщо прапорець недоступний.
  const { value } = await flagsClient.evaluate('station_compare', false)
  response.setHeader('Cache-Control', 'no-store')
  response.status(200).json({ stationCompare: value === true })
}
