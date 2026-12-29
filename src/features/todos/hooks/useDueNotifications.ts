import { useEffect, useState } from 'react'
import { showNotification } from '../../../shared/lib/notify'
import { readItem, writeItem } from '../../../shared/lib/safeStorage'
import type { Todo } from '../types'

const NOTIFIED_KEY = 'todo-project-notified'
export type ReminderPermission = NotificationPermission | 'unsupported'

// Gösterimi süren bildirimler; liste bu sırada değişirse ikinci kez gönderilmez.
const sending = new Set<string>()

function loadNotified(): string[] {
  try {
    const value: unknown = JSON.parse(readItem(NOTIFIED_KEY) ?? '[]')
    return Array.isArray(value) ? value.filter((item) => typeof item === 'string') : []
  } catch {
    return []
  }
}

async function remind(todo: Todo) {
  const key = `${todo.id}:${todo.dueDate}`
  if (sending.has(key) || loadNotified().includes(key)) return
  sending.add(key)
  if (await showNotification('Bugünkü görev', `${todo.title} görevinin son tarihi bugün.`, key)) {
    // Geçmiş günlerin kayıtları elenir; liste sonsuza dek büyümez.
    const current = loadNotified().filter((item) => item.endsWith(`:${todo.dueDate}`))
    writeItem(NOTIFIED_KEY, JSON.stringify([...current, key]))
  }
  sending.delete(key)
}

// Uygulama açıkken, son tarihi bugün olan her görev için bir kez bildirim gösterir.
export function useDueNotifications(todos: Todo[], today: string) {
  const [permission, setPermission] = useState<ReminderPermission>(() => (
    'Notification' in window ? Notification.permission : 'unsupported'
  ))

  useEffect(() => {
    if (permission !== 'granted') return
    todos.filter((todo) => todo.status !== 'done' && todo.dueDate === today).forEach((todo) => void remind(todo))
  }, [todos, today, permission])

  const requestPermission = async () => setPermission(await Notification.requestPermission())

  return { permission, requestPermission }
}
