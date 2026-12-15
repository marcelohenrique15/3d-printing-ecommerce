import { expect, test } from './support/fixtures'

test.describe('Aplicação', () => {
  test('carrega a página inicial', async ({ page }) => {
    await page.goto('/')

    await expect(page.getByRole('heading', { level: 1, name: '3D Printing E-commerce' })).toBeVisible()
  })
})
