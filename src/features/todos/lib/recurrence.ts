import { addDays, parseDate, toDateString } from '../../../shared/lib/date'
import type { Frequency, Recurrence, Todo } from '../types'

export function buildRecurrence(frequency: Frequency | null, dueDate: string, previous?: Todo): Recurrence | null {
  if (!frequency || !dueDate) return null
  // Tarih değişmediyse aylık tekrarın özgün günü korunur.
  if (previous?.recurrence?.frequency === frequency && previous.dueDate === dueDate) return previous.recurrence
  return { frequency, day: parseDate(dueDate).getDate() }
}

function step(dueDate: string, { frequency, day }: Recurrence): string {
  if (frequency === 'daily') return addDays(dueDate, 1)
  if (frequency === 'weekly') return addDays(dueDate, 7)
  const date = parseDate(dueDate)
  const lastDay = new Date(date.getFullYear(), date.getMonth() + 2, 0).getDate()
  return toDateString(new Date(date.getFullYear(), date.getMonth() + 1, Math.min(day, lastDay), 12))
}

// Gecikmiş bir görev için geçmişte kalan tekrarları atlar.
export function nextDueDate(dueDate: string, recurrence: Recurrence, today: string): string {
  let next = step(dueDate, recurrence)
  while (next < today) next = step(next, recurrence)
  return next
}
