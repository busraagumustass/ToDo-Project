import { formatDate } from '../../../shared/lib/date'
import type { Todo, TodoStatus } from '../types'
import { nextDueDate } from './recurrence'

export interface Change {
  todos: Todo[]
  // Verilirse işlem geri alınabilir.
  undoLabel?: string
}

// Tekrarlayan görev tamamlanınca bir sonraki kopyasını oluşturur.
export function setStatus(todos: Todo[], id: string, status: TodoStatus, today: string): Change {
  const todo = todos.find((item) => item.id === id)
  if (!todo || todo.status === status) return { todos }

  const replaceWith = (...items: Todo[]) => todos.flatMap((item) => (item.id === id ? items : [item]))
  if (status !== 'done' || !todo.recurrence || !todo.dueDate) return { todos: replaceWith({ ...todo, status }) }

  const next: Todo = {
    ...todo,
    id: crypto.randomUUID(),
    status: 'todo',
    dueDate: nextDueDate(todo.dueDate, todo.recurrence, today),
    subtasks: todo.subtasks.map((subtask) => ({ ...subtask, done: false })),
    createdAt: new Date().toISOString(),
  }
  return {
    // Tekrar bilgisi yeni kopyaya geçer; eskisi yeniden tamamlanınca ikinci kopya oluşmaz.
    todos: replaceWith(next, { ...todo, status, recurrence: null }),
    undoLabel: `Sonraki tekrar oluşturuldu: ${formatDate(next.dueDate)}`,
  }
}

// Görevi sütuna taşır; overId verilirse o kartın yerine, verilmezse sütunun sonuna koyar.
export function moveTodo(todos: Todo[], id: string, status: TodoStatus, overId: string | null, today: string): Change {
  const from = todos.findIndex((todo) => todo.id === id)
  if (from < 0 || id === overId) return { todos }
  const sameColumn = todos[from].status === status
  const movedDown = sameColumn && from < todos.findIndex((todo) => todo.id === overId)

  const change = setStatus(todos, id, status, today)
  const moved = change.todos.find((todo) => todo.id === id)!
  const rest = change.todos.filter((todo) => todo.id !== id)
  const overIndex = rest.findIndex((todo) => todo.id === overId)
  rest.splice(overIndex < 0 ? rest.length : overIndex + (movedDown ? 1 : 0), 0, moved)
  return { ...change, todos: rest }
}

// Aynı kimlikli görevler dosyadakiyle güncellenir, yeniler başa eklenir.
export function mergeTodos(current: Todo[], imported: Todo[]): Todo[] {
  const byId = new Map(imported.map((todo) => [todo.id, todo]))
  const currentIds = new Set(current.map((todo) => todo.id))
  return [
    ...imported.filter((todo) => !currentIds.has(todo.id)),
    ...current.map((todo) => byId.get(todo.id) ?? todo),
  ]
}
