import type { z } from 'zod'
import type { todoSchema } from './lib/todoSchema'

// Görev tipi, doğrulama şemasından türetilir; ikisi birbirinden ayrışamaz.
export type Todo = z.infer<typeof todoSchema>
export type TodoCategory = Todo['category']
export type TodoPriority = Todo['priority']
export type TodoStatus = Todo['status']
export type Subtask = Todo['subtasks'][number]
export type Recurrence = NonNullable<Todo['recurrence']>
export type Frequency = Recurrence['frequency']

// Kullanıcının formda doldurduğu alanlar.
export type TodoDraft = Pick<Todo, 'title' | 'description' | 'dueDate' | 'priority' | 'category'> & {
  frequency: Frequency | null
}

export type StatusFilter = 'all' | 'active' | 'completed'
export type DateFilter = 'all' | 'upcoming' | 'overdue'
export type TodoSort = 'newest' | 'dueDate' | 'priority' | 'manual'

export interface TodoFilters {
  search: string
  status: StatusFilter
  category: TodoCategory | 'all'
  date: DateFilter
  sort: TodoSort
}
