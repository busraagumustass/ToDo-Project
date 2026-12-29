import { expect, test } from '@playwright/test'

test('görev eklenir, düzenlenir, tamamlanır, silinir ve yenilemede korunur', async ({ page }) => {
  await page.goto('/')
  await page.getByLabel('Görev başlığı').fill('Rapor')
  await page.getByRole('button', { name: 'Görev ekle' }).click()

  await page.getByRole('button', { name: 'Rapor görevini düzenle' }).click()
  await page.getByRole('textbox', { name: 'Görev başlığı' }).fill('Rapor v2')
  await page.getByRole('button', { name: 'Değişiklikleri kaydet' }).click()
  await page.getByRole('button', { name: 'Rapor v2 tamamlandı' }).click()

  await page.reload()
  await expect(page.getByRole('button', { name: 'Rapor v2 tamamlandı' })).toHaveAttribute('aria-pressed', 'true')

  await page.getByRole('button', { name: 'Rapor v2 görevini sil' }).click()
  await expect(page.getByRole('article')).toHaveCount(0)
  await page.getByRole('button', { name: 'Geri al' }).click()
  await expect(page.getByRole('article')).toHaveCount(1)
})

test('iki sekme birbirinin değişikliğini görür', async ({ context }) => {
  const [first, second] = [await context.newPage(), await context.newPage()]
  await first.goto('/')
  await second.goto('/')
  await first.getByLabel('Görev başlığı').fill('Ortak görev')
  await first.getByRole('button', { name: 'Görev ekle' }).click()
  await expect(second.getByRole('article')).toContainText('Ortak görev')
})
