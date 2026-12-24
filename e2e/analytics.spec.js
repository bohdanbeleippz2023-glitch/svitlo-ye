import { expect, test } from '@playwright/test'

test('статистика починається лише після згоди, і згоду можна відкликати', async ({ page }) => {
  const requests = []
  // Тест перевіряє лише наші запити, тому до PostHog вони не доходять.
  await page.route('**/ingest/**', (route) => {
    requests.push(route.request().url())
    return route.fulfill({ json: {} })
  })
  await page.goto('/')
  await page.getByRole('button', { name: 'Додати прилад' }).click()
  await page.getByRole('button', { name: 'Скасувати' }).click()
  expect(requests).toEqual([])

  await page.getByRole('button', { name: 'Дозволити', exact: true }).click()
  await expect.poll(() => requests.length).toBeGreaterThan(0)

  await page.getByRole('button', { name: 'Статистика: дозволено' }).click()
  await page.getByRole('button', { name: 'Не дозволяти' }).click()
  await page.reload()
  await expect(page.getByRole('button', { name: 'Статистика: вимкнено' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Дозволити', exact: true })).toBeHidden()
})
