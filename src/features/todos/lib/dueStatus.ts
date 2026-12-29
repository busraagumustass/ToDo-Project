import { addDays } from '../../../shared/lib/date'
import { UPCOMING_DAYS } from '../constants'

export type DueStatus = 'overdue' | 'today' | 'tomorrow' | 'upcoming' | 'later'

export function getDueStatus(dueDate: string, today: string): DueStatus | null {
  if (!dueDate) return null
  if (dueDate < today) return 'overdue'
  if (dueDate === today) return 'today'
  if (dueDate === addDays(today, 1)) return 'tomorrow'
  return dueDate <= addDays(today, UPCOMING_DAYS) ? 'upcoming' : 'later'
}

// Bugün dahil, önümüzdeki 7 gün.
export function isUpcoming(dueDate: string, today: string): boolean {
  const status = getDueStatus(dueDate, today)
  return status === 'today' || status === 'tomorrow' || status === 'upcoming'
}
