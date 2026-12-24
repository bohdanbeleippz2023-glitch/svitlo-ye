import { expect, test } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  await page.goto('/')
})

test('людина застосовує пораду, і заряду вистачає на всю добу', async ({ page }) => {
  const advice = page.getByTestId('advice')
  await expect(advice).toContainText('Батарея сяде о 11:10')

  await advice.getByRole('button', { name: 'Застосувати пораду' }).click()

  await expect(advice).toContainText('Заряду вистачить на всю добу')
  await expect(page.getByTestId('total')).toHaveText('210 Вт')

  // О 11:30 дім, який раніше лишався без живлення, тепер працює на батареї.
  await page.getByLabel('Час доби').fill('138')
  await expect(page.getByTestId('clock')).toHaveText('11:30')
  await expect(page.getByTestId('source')).toHaveText('Дім на батареї')
})

test('людина додає кавомашину, вимикає її в будинку, і вибір лишається після оновлення', async ({
  page,
}) => {
  await page.getByRole('button', { name: 'Додати прилад' }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'Кавомашина' }).click()
  await page.getByRole('button', { name: 'Поставити в дім' }).click()

  const pin = page.getByRole('button', { name: 'Кавомашина, 65 Вт' })
  await expect(pin).toBeVisible()
  await expect(pin).toHaveAttribute('aria-pressed', 'true')
  await expect(page.getByTestId('total')).toHaveText('335 Вт')

  await pin.click()
  await expect(pin).toHaveAttribute('aria-pressed', 'false')
  await expect(page.getByTestId('total')).toHaveText('270 Вт')

  await page.reload()
  await expect(pin).toHaveAttribute('aria-pressed', 'false')
  await expect(page.getByTestId('total')).toHaveText('270 Вт')
})

test('збірка показує, у якому режимі вона працює', async ({ page }) => {
  // У CI збірка для Pull Request тестова, а для main робоча.
  const label = process.env.E2E_APP_STATUS === 'preview' ? 'Тестова версія' : 'Робоча версія'
  await expect(page.getByTestId('app-status')).toHaveText(label)
})
