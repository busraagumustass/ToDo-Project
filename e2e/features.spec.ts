import { readFile } from 'node:fs/promises'
import { expect, test, type Page } from '@playwright/test'

const quickAdd = async (page: Page, text: string) => {
  await page.getByLabel('Hızlı görev ekle').fill(text)
  await page.getByRole('button', { name: 'Hızlı ekle' }).click()
}
const column = (page: Page, name: string) => page.getByRole('region', { name, exact: true })

test('hızlı ekleme, alt görev ve tekrar', async ({ page }) => {
  await page.goto('/')
  await quickAdd(page, 'her gün su iç #kişisel !yüksek')
  const card = page.getByRole('article')
  await expect(card).toContainText('Her gün')

  await card.getByText('Alt görevler').click()
  await card.getByLabel('su iç için yeni alt görev').fill('sabah')
  await card.getByRole('button', { name: 'Ekle', exact: true }).click()
  await card.getByRole('checkbox', { name: 'sabah' }).check()
  await expect(card).toContainText('1/1')

  await card.getByRole('button', { name: 'su iç tamamlandı' }).click()
  await expect(page.getByRole('article')).toHaveCount(2)
  await page.getByRole('button', { name: 'Geri al' }).click()
  await expect(page.getByRole('article')).toHaveCount(1)
})

test('panoda fareyle ve klavyeyle taşıma kalıcıdır', async ({ page }) => {
  await page.goto('/')
  await quickAdd(page, 'Kart')
  await page.getByRole('button', { name: 'Pano' }).click()

  const handle = page.getByRole('button', { name: 'Kart görevini taşı' })
  const from = (await handle.boundingBox())!
  const to = (await column(page, 'Yapılıyor').boundingBox())!
  await page.mouse.move(from.x + 10, from.y + 10)
  await page.mouse.down()
  await page.mouse.move(to.x + to.width / 2, to.y + 80, { steps: 10 })
  await page.mouse.up()
  await expect(column(page, 'Yapılıyor').getByRole('article')).toHaveCount(1)

  await handle.focus()
  await page.keyboard.press('Space')
  await expect(page.getByText('Kart tutuldu.')).toBeAttached()
  await page.keyboard.press('ArrowRight')
  await expect(page.getByText('Tamamlandı sütunu üzerinde')).toBeAttached()
  await page.keyboard.press('Space')
  await expect(column(page, 'Tamamlandı').getByRole('article')).toHaveCount(1)

  await page.reload()
  await expect(column(page, 'Tamamlandı').getByRole('article')).toHaveCount(1)
})

test('dışa aktarılan dosya geri yüklenir, bozuk dosya reddedilir', async ({ page }) => {
  await page.goto('/')
  await quickAdd(page, 'Yedek')
  const download = page.waitForEvent('download')
  await page.getByRole('button', { name: 'JSON dışa aktar' }).click()
  const buffer = await readFile(await (await download).path())

  await page.getByRole('button', { name: 'Yedek görevini sil' }).click()
  const input = page.getByLabel('İçe aktarılacak dosya')
  await input.setInputFiles({ name: 'x.json', mimeType: 'application/json', buffer: Buffer.from('{bozuk') })
  await expect(page.getByRole('alert')).toContainText('geçerli bir görev bulunamadı')

  await input.setInputFiles({ name: 'yedek.json', mimeType: 'application/json', buffer })
  await expect(page.getByText('1 görev bulundu.')).toBeVisible()
  await page.getByRole('button', { name: 'Birleştir' }).click()
  await expect(page.getByRole('article')).toContainText('Yedek')
})

test('eski sürümün verisi açılır', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('todo-project-tasks', JSON.stringify([{
    id: '1', title: 'Eski görev', description: '', dueDate: '', priority: 'low',
    category: 'İş', completed: true, createdAt: '2026-01-01T10:00:00.000Z',
  }])))
  await page.goto('/')
  await expect(page.getByRole('button', { name: 'Eski görev tamamlandı' })).toHaveAttribute('aria-pressed', 'true')
  await expect(page.getByRole('alert')).toHaveCount(0)
})

test('çevrimdışı açılır', async ({ page, context }) => {
  await page.goto('/')
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready
    if (!navigator.serviceWorker.controller) {
      await new Promise((resolve) => navigator.serviceWorker.addEventListener('controllerchange', resolve, { once: true }))
    }
  })
  await context.setOffline(true)
  await page.reload()
  await expect(page.getByRole('heading', { name: 'Günlük planım' })).toBeVisible()
})

test('bugünün görevi için service worker üzerinden tek bildirim gösterir', async ({ page }) => {
  // Başsız tarayıcı bildirim göstermez; izin verilmiş sayılır ve çağrının kendisi izlenir.
  await page.addInitScript(() => {
    const calls: string[] = []
    Object.assign(window, { calls })
    Object.defineProperty(Notification, 'permission', { get: () => 'granted' })
    ServiceWorkerRegistration.prototype.showNotification = async (_title, options) => { calls.push(options!.body!) }
  })
  await page.goto('/')
  await page.evaluate(async () => { await navigator.serviceWorker.ready })
  await quickAdd(page, 'bugün fatura öde')
  await quickAdd(page, 'yarın başka iş')
  await expect.poll(() => page.evaluate(() => (window as unknown as { calls: string[] }).calls))
    .toEqual(['fatura öde görevinin son tarihi bugün.'])
})
