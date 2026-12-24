import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

const tags = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']

test('сторінка й вікно додавання не мають порушень WCAG AA, які знаходить axe', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  const main = await new AxeBuilder({ page }).withTags(tags).analyze()
  expect(main.violations).toEqual([])

  await page.getByRole('button', { name: 'Додати прилад' }).click()
  const dialog = await new AxeBuilder({ page }).include('dialog').withTags(tags).analyze()
  expect(dialog.violations).toEqual([])
})

test('на екрані телефона немає горизонтального прокручування', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  )
  expect(overflow).toBe(0)
})
