import { expect, it } from 'vitest'
import { toCsv } from './exportTodos'

it('formülleri etkisizleştirir, tırnakları kaçırır ve etiketleri Türkçe yazar', () => {
  const csv = toCsv([{
    id: '1', title: '=1+1', description: 'a "b"; c', dueDate: '', priority: 'high',
    category: 'İş', status: 'done', subtasks: [], recurrence: { frequency: 'weekly', day: 1 }, createdAt: '2026-01-01T00:00:00.000Z',
  }])
  expect(csv.startsWith('\uFEFF')).toBe(true)
  expect(csv.split('\r\n')[1]).toBe(`"'=1+1";"a ""b""; c";"İş";"Yüksek";"";"Tamamlandı";"Her hafta"`)
})
