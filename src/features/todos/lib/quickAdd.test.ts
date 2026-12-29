import { expect, it } from 'vitest'
import { parseQuickAdd } from './quickAdd'

// Salı
const today = '2026-12-29'
const parse = (text: string) => parseQuickAdd(text, today)

it('tarih, kategori ve önceliği başlıktan ayırır', () => {
  expect(parse('yarın rapor hazırla #iş !yüksek')).toEqual({
    title: 'rapor hazırla', description: '', dueDate: '2026-12-30', priority: 'high', category: 'İş', frequency: null,
  })
  expect(parse('Rapor YARIN #IS !yuksek')).toMatchObject({ title: 'Rapor', dueDate: '2026-12-30', category: 'İş', priority: 'high' })
})

it.each([
  ['bugün', '2026-12-29'], ['öbür gün', '2026-12-31'], ['haftaya', '2027-01-05'],
  ['salı', '2027-01-05'], ['cuma', '2027-01-01'], ['3 gün sonra', '2027-01-01'], ['2 hafta sonra', '2027-01-12'],
  ['15 ocak', '2027-01-15'], ['31 aralık', '2026-12-31'], ['5 mart 2028', '2028-03-05'], ['1.2', '2027-02-01'], ['01.02.2028', '2028-02-01'],
])('"%s" tarihini tanır', (text, dueDate) => {
  expect(parse(`${text} iş`)).toMatchObject({ title: 'iş', dueDate })
})

it('tekrarları tanır', () => {
  expect(parse('her gün su iç')).toMatchObject({ title: 'su iç', dueDate: today, frequency: 'daily' })
  expect(parse('her pazartesi toplantı')).toMatchObject({ title: 'toplantı', dueDate: '2027-01-04', frequency: 'weekly' })
})

it('tanımadığı ifadeleri başlıkta bırakır', () => {
  expect(parse('31 şubat #yok !acil 3 elma')).toMatchObject({ title: '31 şubat #yok !acil 3 elma', dueDate: '' })
  expect(parse('yarın').title).toBe('')
  expect(parse('').title).toBe('')
})
