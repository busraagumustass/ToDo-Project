import { addDays, parseDate, toDateString } from '../../../shared/lib/date'
import { CATEGORIES, DEFAULT_CATEGORY, PRIORITIES, PRIORITY_LABELS } from '../constants'
import type { Frequency, TodoDraft } from '../types'

// Türkçe karakter kullanılmadan yazılan komutlar da tanınır: "yarin", "#is", "!yuksek".
const fold = (value: string) => value
  .toLocaleLowerCase('tr-TR')
  .replace(/[çğıöşü]/g, (letter) => ({ ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u' })[letter]!)

const WEEKDAYS = ['pazar', 'pazartesi', 'sali', 'carsamba', 'persembe', 'cuma', 'cumartesi']
const MONTHS = ['ocak', 'subat', 'mart', 'nisan', 'mayis', 'haziran', 'temmuz', 'agustos', 'eylul', 'ekim', 'kasim', 'aralik']
const REPEATS: Record<string, Frequency> = { gun: 'daily', hafta: 'weekly', ay: 'monthly' }

function buildDate(day: number, month: number, year: number | undefined, today: string): string | null {
  const make = (value: number) => {
    const date = new Date(value, month - 1, day, 12)
    return date.getMonth() === month - 1 && date.getDate() === day ? toDateString(date) : null
  }
  if (year) return make(year)
  const currentYear = parseDate(today).getFullYear()
  const date = make(currentYear)
  // Yıl yazılmadıysa ve tarih geçtiyse gelecek yıl kastedilir.
  return date && date < today ? make(currentYear + 1) : date
}

function nextWeekday(name: string, today: string): string | null {
  const target = WEEKDAYS.indexOf(name)
  if (target < 0) return null
  return addDays(today, (target - parseDate(today).getDay() + 7) % 7 || 7)
}

interface Match { length: number; dueDate: string; frequency?: Frequency }

// Baştaki kelimeler bir tarih ifadesiyse tarihi ve kaç kelime tuttuğunu döner.
function matchDate(words: string[], today: string): Match | null {
  const [first, second, third] = words

  if (first === 'her' && second) {
    if (REPEATS[second]) return { length: 2, dueDate: today, frequency: REPEATS[second] }
    const weekday = nextWeekday(second, today)
    return weekday ? { length: 2, dueDate: weekday, frequency: 'weekly' } : null
  }
  if (first === 'bugun') return { length: 1, dueDate: today }
  if (first === 'yarin') return { length: 1, dueDate: addDays(today, 1) }
  if (first === 'haftaya') return { length: 1, dueDate: addDays(today, 7) }
  if (first === 'obur' && second === 'gun') return { length: 2, dueDate: addDays(today, 2) }

  const weekday = nextWeekday(first, today)
  if (weekday) return { length: 1, dueDate: weekday }

  if (/^\d{1,3}$/.test(first) && third === 'sonra' && (second === 'gun' || second === 'hafta')) {
    return { length: 3, dueDate: addDays(today, Number(first) * (second === 'hafta' ? 7 : 1)) }
  }

  const month = MONTHS.indexOf(second) + 1
  if (/^\d{1,2}$/.test(first) && month) {
    const hasYear = /^20\d{2}$/.test(third ?? '')
    const dueDate = buildDate(Number(first), month, hasYear ? Number(third) : undefined, today)
    return dueDate ? { length: hasYear ? 3 : 2, dueDate } : null
  }

  const numeric = /^(\d{1,2})\.(\d{1,2})(?:\.(20\d{2}))?$/.exec(first)
  if (numeric) {
    const dueDate = buildDate(Number(numeric[1]), Number(numeric[2]), numeric[3] ? Number(numeric[3]) : undefined, today)
    return dueDate ? { length: 1, dueDate } : null
  }
  return null
}

// "yarın rapor #iş !yüksek" gibi bir satırı göreve çevirir. Tanınmayan kelimeler başlıkta kalır.
export function parseQuickAdd(text: string, today: string): TodoDraft {
  const words = text.trim().split(/\s+/)
  const folded = words.map(fold)
  const draft: TodoDraft = {
    title: '', description: '', dueDate: '', priority: 'medium', category: DEFAULT_CATEGORY, frequency: null,
  }
  const titleWords: string[] = []

  for (let index = 0; index < words.length; index += 1) {
    const word = folded[index]
    const category = word.startsWith('#') && CATEGORIES.find((item) => fold(item) === word.slice(1))
    const priority = word.startsWith('!') && PRIORITIES.find((item) => fold(PRIORITY_LABELS[item]) === word.slice(1))
    const date = draft.dueDate ? null : matchDate(folded.slice(index, index + 3), today)

    if (category) draft.category = category
    else if (priority) draft.priority = priority
    else if (date) {
      draft.dueDate = date.dueDate
      draft.frequency = date.frequency ?? null
      index += date.length - 1
    } else titleWords.push(words[index])
  }

  draft.title = titleWords.join(' ')
  return draft
}
