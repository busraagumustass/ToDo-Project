import { useState, useSyncExternalStore } from 'react'
import { toDateString } from '../../../shared/lib/date'
import { buildRecurrence } from '../lib/recurrence'
import { mergeTodos, moveTodo, setStatus } from '../lib/todoOperations'
import { createTodoStore } from '../lib/todoStore'
import type { Subtask, Todo, TodoDraft, TodoStatus } from '../types'

type TodoStore = ReturnType<typeof createTodoStore>

function createActions(store: TodoStore) {
  const patch = (id: string, update: (todo: Todo) => Todo) => {
    store.change((todos) => ({ todos: todos.map((todo) => (todo.id === id ? update(todo) : todo)) }))
  }

  return {
    add({ frequency, ...draft }: TodoDraft) {
      const todo: Todo = {
        ...draft,
        id: crypto.randomUUID(),
        status: 'todo',
        subtasks: [],
        recurrence: buildRecurrence(frequency, draft.dueDate),
        createdAt: new Date().toISOString(),
      }
      store.change((todos) => ({ todos: [todo, ...todos] }))
    },
    update(id: string, { frequency, ...draft }: TodoDraft) {
      patch(id, (todo) => ({ ...todo, ...draft, recurrence: buildRecurrence(frequency, draft.dueDate, todo) }))
    },
    updateSubtasks(id: string, update: (subtasks: Subtask[]) => Subtask[]) {
      patch(id, (todo) => ({ ...todo, subtasks: update(todo.subtasks) }))
    },
    setStatus(id: string, status: TodoStatus) {
      store.change((todos) => setStatus(todos, id, status, toDateString()))
    },
    move(id: string, status: TodoStatus, overId: string | null) {
      store.change((todos) => moveTodo(todos, id, status, overId, toDateString()))
    },
    remove(id: string) {
      store.change((todos) => ({ todos: todos.filter((todo) => todo.id !== id), undoLabel: 'Görev silindi.' }))
    },
    clearCompleted() {
      store.change((todos) => ({
        todos: todos.filter((todo) => todo.status !== 'done'),
        undoLabel: 'Tamamlanan görevler silindi.',
      }))
    },
    clearAll() {
      store.change(() => ({ todos: [], undoLabel: 'Tüm görevler silindi.' }))
    },
    importTodos(imported: Todo[], mode: 'merge' | 'replace') {
      store.change((todos) => ({
        todos: mode === 'merge' ? mergeTodos(todos, imported) : imported,
        undoLabel: `${imported.length} görev içe aktarıldı.`,
      }))
    },
  }
}

export type TodoActions = ReturnType<typeof createActions>

export function useTodos() {
  const [{ store, actions }] = useState(() => {
    const store = createTodoStore()
    return { store, actions: createActions(store) }
  })
  const state = useSyncExternalStore(store.subscribe, store.getSnapshot)
  return { ...state, store, actions }
}
