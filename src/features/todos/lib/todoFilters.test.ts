import { expect, it } from 'vitest'
import type { Todo, TodoFilters } from '../types'
import { filterTodos, getStats } from './todoFilters'

const today = '2026-12-29'
const make = (id: string, changes: Partial<Todo> = {}): Todo => ({
  id, title: id, description: '', dueDate: '', priority: 'medium', category: 'Diğer',
  status: 'todo', subtasks: [], recurrence: null, createdAt: `2026-01-0${id}T00:00:00.000Z`, ...changes,
})
const base: TodoFilters = { search: '', status: 'all', category: 'all', date: 'all', sort: 'newest' }
const ids = (todos: Todo[], changes: Partial<TodoFilters>) => (
  filterTodos(todos, { ...base, ...changes }, today).map((todo) => todo.id).join('')
)

it('7 günlük sınırı yıl dönümünde doğru uygular', () => {
  const todos = [
    make('1', { dueDate: '2026-12-28' }), make('2', { dueDate: today }), make('3', { dueDate: '2027-01-05' }),
    make('4', { dueDate: '2027-01-06' }), make('5'), make('6', { dueDate: today, status: 'done' }),
  ]
  expect(ids(todos, { date: 'upcoming' })).toBe('32')
  expect(ids(todos, { date: 'overdue' })).toBe('1')
  expect(getStats(todos, today)).toEqual({ total: 6, active: 5, completed: 1, upcoming: 2, overdue: 1, percent: 17 })
})

it('tarihsiz görevleri sona, yüksek önceliği başa koyar', () => {
  const todos = [make('1'), make('2', { dueDate: '2027-01-01', priority: 'low' }), make('3', { dueDate: today, priority: 'high' })]
  expect(ids(todos, { sort: 'dueDate' })).toBe('321')
  expect(ids(todos, { sort: 'priority' })).toBe('312')
  expect(ids(todos, { sort: 'newest' })).toBe('321')
})

it('Türkçe büyük/küçük harfe duyarsız arar ve filtreleri birleştirir', () => {
  const todos = [make('1', { title: 'IŞIK al' }), make('2', { description: 'ışık', status: 'done' }), make('3', { category: 'İş' })]
  expect(ids(todos, { search: ' ışık ' })).toBe('21')
  expect(ids(todos, { search: 'ışık', status: 'active' })).toBe('1')
  expect(ids(todos, { category: 'İş' })).toBe('3')
})
