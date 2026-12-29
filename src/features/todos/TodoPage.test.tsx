import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, it, vi } from 'vitest'
import { toDateString } from '../../shared/lib/date'
import TodoPage from './TodoPage'

afterEach(() => vi.unstubAllGlobals())

// Gizli form da DOM'da kaldığı için alanlar erişilebilir rolleriyle aranır.
const titleInput = () => screen.getByRole('textbox', { name: 'Görev başlığı' })
const button = (name: string) => screen.getByRole('button', { name })

async function renderWithTask(title: string) {
  render(<TodoPage />)
  const user = userEvent.setup()
  await user.type(titleInput(), title)
  await user.click(button('Görev ekle'))
  return user
}

it('düzenleme açıkken tamamlanan görev, kaydedince tamamlanmış kalır', async () => {
  const user = await renderWithTask('Rapor')
  await user.click(button('Rapor görevini düzenle'))
  await user.click(button('Rapor tamamlandı'))
  await user.type(titleInput(), ' v2')
  await user.click(button('Değişiklikleri kaydet'))
  expect(button('Rapor v2 tamamlandı')).toHaveAttribute('aria-pressed', 'true')
})

it('düzenlenen görev temizlenince form kapanır', async () => {
  const user = await renderWithTask('Rapor')
  await user.click(button('Rapor görevini düzenle'))
  await user.click(button('Rapor tamamlandı'))
  await user.click(button('Tamamlananları temizle'))
  expect(button('Görev ekle')).toBeInTheDocument()
})

it('düzenlemeye geçince yarım kalan yeni görev korunur', async () => {
  const user = await renderWithTask('Rapor')
  await user.type(titleInput(), 'Yarım')
  await user.click(button('Rapor görevini düzenle'))
  expect(titleInput()).toHaveValue('Rapor')
  await user.click(button('Düzenlemeyi iptal et'))
  expect(titleInput()).toHaveValue('Yarım')
})

it('silinen görev geri alınabilir', async () => {
  const user = await renderWithTask('Rapor')
  await user.click(button('Rapor görevini sil'))
  expect(screen.queryByRole('article')).not.toBeInTheDocument()
  await user.click(button('Geri al'))
  expect(screen.getByRole('article')).toHaveTextContent('Rapor')
})

it('yalnızca boşluktan oluşan başlıkta hata gösterir', async () => {
  await renderWithTask('   ')
  expect(screen.getByRole('alert')).toHaveTextContent('Başlık boş olamaz.')
})

it('Notification yapıcısı hata fırlatınca çökmez', () => {
  vi.stubGlobal('Notification', class {
    static permission = 'granted'
    constructor() { throw new TypeError('Illegal constructor') }
  })
  localStorage.setItem('todo-project-tasks', JSON.stringify([{ id: '1', title: 'Bugünkü iş', dueDate: toDateString() }]))
  render(<TodoPage />)
  expect(screen.getByRole('article')).toHaveTextContent('Bugünkü iş')
})
