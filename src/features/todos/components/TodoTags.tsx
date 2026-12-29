import { formatDate } from '../../../shared/lib/date'
import { FREQUENCY_LABELS, PRIORITY_LABELS } from '../constants'
import { getDueStatus, type DueStatus } from '../lib/dueStatus'
import type { Todo } from '../types'

const dueLabels: Partial<Record<DueStatus, string>> = { overdue: 'Gecikti', today: 'Bugün', tomorrow: 'Yarın' }

// Liste ve pano kartlarının ortak öncelik, kategori ve tarih bilgisi.
function TodoTags({ todo, today }: { todo: Todo; today: string }) {
  const dueStatus = todo.status === 'done' ? null : getDueStatus(todo.dueDate, today)
  const dueLabel = dueStatus && dueLabels[dueStatus]

  return (
    <div className="todo-meta">
      <span className={`tag priority-${todo.priority}`}>{PRIORITY_LABELS[todo.priority]}</span>
      <span className="tag">{todo.category}</span>
      <span>{todo.dueDate ? formatDate(todo.dueDate) : 'Tarih yok'}</span>
      {dueLabel && <span className={`tag due-${dueStatus}`}>{dueLabel}</span>}
      {todo.recurrence && <span className="tag">↻ {FREQUENCY_LABELS[todo.recurrence.frequency]}</span>}
    </div>
  )
}

export default TodoTags
