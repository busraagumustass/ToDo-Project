import { FREQUENCY_LABELS, PRIORITY_LABELS, STATUS_LABELS } from '../constants'
import type { Todo } from '../types'

// Hücreyi tırnaklar ve elektronik tabloda formül olarak çalışmasını önler.
function escapeCsvCell(value: string) {
  const safeValue = /^\s*[=+\-@]/.test(value) ? `'${value}` : value
  return `"${safeValue.replaceAll('"', '""')}"`
}

export function toCsv(todos: Todo[]): string {
  const rows = todos.map((todo) => [
    todo.title,
    todo.description,
    todo.category,
    PRIORITY_LABELS[todo.priority],
    todo.dueDate,
    STATUS_LABELS[todo.status],
    todo.recurrence ? FREQUENCY_LABELS[todo.recurrence.frequency] : '',
  ])
  const table = [['Başlık', 'Açıklama', 'Kategori', 'Öncelik', 'Son tarih', 'Durum', 'Tekrar'], ...rows]
  // BOM, Excel'in Türkçe karakterleri doğru okuması için gerekir.
  return `\uFEFF${table.map((row) => row.map(escapeCsvCell).join(';')).join('\r\n')}`
}
