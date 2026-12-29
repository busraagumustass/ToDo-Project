import type { Frequency, TodoCategory, TodoPriority, TodoStatus } from './types'

export const CATEGORIES = ['Kişisel', 'İş', 'Eğitim', 'Alışveriş', 'Diğer'] as const
export const DEFAULT_CATEGORY: TodoCategory = 'Kişisel'

export const PRIORITIES = ['low', 'medium', 'high'] as const
export const PRIORITY_LABELS: Record<TodoPriority, string> = { low: 'Düşük', medium: 'Orta', high: 'Yüksek' }

export const STATUSES = ['todo', 'doing', 'done'] as const
export const STATUS_LABELS: Record<TodoStatus, string> = { todo: 'Yapılacak', doing: 'Yapılıyor', done: 'Tamamlandı' }

export const FREQUENCIES = ['daily', 'weekly', 'monthly'] as const
export const FREQUENCY_LABELS: Record<Frequency, string> = { daily: 'Her gün', weekly: 'Her hafta', monthly: 'Her ay' }

export const TITLE_MAX = 80
export const DESCRIPTION_MAX = 240
export const UPCOMING_DAYS = 7
