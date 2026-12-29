import { z } from 'zod'
import { CATEGORIES, FREQUENCIES, PRIORITIES, STATUSES } from '../constants'
import type { Todo } from '../types'

// Sürüm 1: sarmalayıcısız görev dizisi, `completed: boolean`.
// Sürüm 2: { version, todos }; `status`, `subtasks` ve `recurrence` eklendi.
export const DATA_VERSION = 2

const subtaskSchema = z.object({ id: z.string().min(1), title: z.string().trim().min(1), done: z.boolean() })

const fields = {
  id: z.string().min(1),
  title: z.string().trim().min(1),
  description: z.string(),
  dueDate: z.union([z.literal(''), z.iso.date()]),
  priority: z.enum(PRIORITIES),
  category: z.enum(CATEGORIES),
  status: z.enum(STATUSES),
  subtasks: z.array(subtaskSchema),
  // `day`, aylık tekrarda ayın özgün günüdür: 31 Ocak → 28 Şubat → 31 Mart.
  recurrence: z.object({ frequency: z.enum(FREQUENCIES), day: z.number().int().min(1).max(31) }).nullable(),
  createdAt: z.iso.datetime(),
}

export const todoSchema = z.object(fields)

// Başlığı olan bir kaydı atmak yerine bozuk alanlarını varsayılana çeker.
const repairSchema = z.object({
  id: fields.id.catch(() => crypto.randomUUID()),
  title: fields.title,
  description: fields.description.catch(''),
  dueDate: fields.dueDate.catch(''),
  priority: fields.priority.catch('medium'),
  category: fields.category.catch('Diğer'),
  status: fields.status.catch('todo'),
  subtasks: z.array(z.unknown()).catch([]).transform((items) => items.flatMap((item) => {
    const result = subtaskSchema.safeParse(item)
    return result.success ? [result.data] : []
  })),
  recurrence: fields.recurrence.catch(null),
  createdAt: fields.createdAt.catch(() => new Date().toISOString()),
})

export interface ParseResult {
  todos: Todo[]
  // Kurtarılamayan kayıt sayısı.
  skipped: number
  // Veri birebir korunamadıysa true; özgün metin yedeklenmelidir.
  damaged: boolean
  // Veri, uygulamanın daha yeni bir sürümüyle yazılmış.
  unsupported?: boolean
}

function upgradeV1(item: unknown): unknown {
  if (typeof item !== 'object' || item === null) return item
  const { completed, ...rest } = item as Record<string, unknown>
  const status = typeof completed === 'boolean' ? (completed ? 'done' : 'todo') : undefined
  return { ...rest, status, subtasks: [], recurrence: null }
}

function readItems(data: unknown): unknown[] | 'unsupported' | null {
  if (Array.isArray(data)) return data.map(upgradeV1)
  if (typeof data !== 'object' || data === null) return null
  const { version, todos } = data as Record<string, unknown>
  if (typeof version === 'number' && version > DATA_VERSION) return 'unsupported'
  return version === DATA_VERSION && Array.isArray(todos) ? todos : null
}

export function parseTodos(raw: string): ParseResult {
  let data: unknown
  try {
    data = JSON.parse(raw)
  } catch {
    return { todos: [], skipped: 0, damaged: true }
  }
  const items = readItems(data)
  if (items === 'unsupported') return { todos: [], skipped: 0, damaged: false, unsupported: true }
  if (!items) return { todos: [], skipped: 0, damaged: true }

  const usedIds = new Set<string>()
  const todos: Todo[] = []
  let damaged = false

  for (const item of items) {
    const strict = todoSchema.safeParse(item)
    const result = strict.success ? strict : repairSchema.safeParse(item)
    if (!strict.success) damaged = true
    if (!result.success) continue

    const todo = result.data
    if (usedIds.has(todo.id)) todo.id = crypto.randomUUID()
    usedIds.add(todo.id)
    todos.push(todo)
  }

  return { todos, skipped: items.length - todos.length, damaged }
}

export function serializeTodos(todos: Todo[], indent?: number): string {
  return JSON.stringify({ version: DATA_VERSION, todos }, null, indent)
}
