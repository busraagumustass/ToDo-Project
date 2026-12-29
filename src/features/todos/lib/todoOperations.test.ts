import { expect, it } from 'vitest'
import type { Todo } from '../types'
import { buildRecurrence, nextDueDate } from './recurrence'
import { mergeTodos, moveTodo, setStatus } from './todoOperations'

const today = '2026-12-29'
const make = (id: string, changes: Partial<Todo> = {}): Todo => ({
  id, title: id, description: '', dueDate: '', priority: 'medium', category: 'Diğer',
  status: 'todo', subtasks: [], recurrence: null, createdAt: '2026-01-01T00:00:00.000Z', ...changes,
})
const order = (todos: Todo[]) => todos.map((todo) => `${todo.id}:${todo.status}`).join(' ')

it('aylık tekrar kısa aydan sonra özgün güne döner', () => {
  const monthly = buildRecurrence('monthly', '2027-01-31')!
  const february = nextDueDate('2027-01-31', monthly, '2027-01-31')
  expect(february).toBe('2027-02-28')
  expect(nextDueDate(february, monthly, february)).toBe('2027-03-31')
  // Tarihe dokunmayan bir düzenleme özgün günü değiştirmez.
  expect(buildRecurrence('monthly', february, make('a', { dueDate: february, recurrence: monthly }))).toEqual(monthly)
})

it('gecikmiş tekrarda geçmiş tarihleri atlar, erken bitirilende tek adım ilerler', () => {
  expect(nextDueDate('2026-12-01', { frequency: 'weekly', day: 1 }, today)).toBe('2026-12-29')
  expect(nextDueDate('2027-01-10', { frequency: 'daily', day: 10 }, today)).toBe('2027-01-11')
})

it('tekrarlayan görev tamamlanınca tek bir yeni kopya oluşur', () => {
  const todo = make('a', {
    dueDate: today, recurrence: { frequency: 'daily', day: 29 }, subtasks: [{ id: 's', title: 's', done: true }],
  })
  const { todos, undoLabel } = setStatus([todo], 'a', 'done', today)
  expect(undoLabel).toContain('30 Ara')
  expect(todos[0]).toMatchObject({ status: 'todo', dueDate: '2026-12-30', subtasks: [{ done: false }], recurrence: { frequency: 'daily' } })
  expect(todos[1]).toMatchObject({ id: 'a', status: 'done', recurrence: null })

  const reopened = setStatus(todos, 'a', 'todo', today).todos
  expect(setStatus(reopened, 'a', 'done', today).todos).toHaveLength(2)
})

it('kartı sütun içinde ve sütunlar arasında taşır', () => {
  const todos = [make('a'), make('b'), make('c'), make('d', { status: 'doing' })]
  expect(order(moveTodo(todos, 'a', 'todo', 'c', today).todos)).toBe('b:todo c:todo a:todo d:doing')
  expect(order(moveTodo(todos, 'c', 'todo', 'a', today).todos)).toBe('c:todo a:todo b:todo d:doing')
  expect(order(moveTodo(todos, 'a', 'doing', 'd', today).todos)).toBe('b:todo c:todo a:doing d:doing')
  expect(order(moveTodo(todos, 'a', 'done', null, today).todos)).toBe('b:todo c:todo d:doing a:done')
  expect(moveTodo(todos, 'a', 'todo', 'a', today).todos).toBe(todos)
})

it('birleştirmede aynı görevi günceller, yenisini ekler', () => {
  const merged = mergeTodos([make('a'), make('b')], [make('b', { title: 'yeni b' }), make('c')])
  expect(merged.map((todo) => todo.title)).toEqual(['c', 'a', 'yeni b'])
})
