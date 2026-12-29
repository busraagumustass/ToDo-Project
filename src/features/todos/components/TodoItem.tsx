import type { TodoActions } from '../hooks/useTodos'
import type { Todo } from '../types'
import SubtaskList from './SubtaskList'
import TodoTags from './TodoTags'

interface TodoItemProps {
  todo: Todo
  today: string
  actions: TodoActions
  onEdit: (id: string) => void
}

function TodoItem({ todo, today, actions, onEdit }: TodoItemProps) {
  const done = todo.status === 'done'

  return (
    <article className={`todo-item ${done ? 'todo-completed' : ''}`}>
      <button
        className="check-button"
        type="button"
        onClick={() => actions.setStatus(todo.id, done ? 'todo' : 'done')}
        aria-pressed={done}
        aria-label={`${todo.title} tamamlandı`}
      >
        {done ? '✓' : ''}
      </button>

      <div className="todo-content">
        <div className="todo-title-row">
          <h3>{todo.title}</h3>
          {todo.status === 'doing' && <span className="tag">Yapılıyor</span>}
        </div>
        {todo.description && <p>{todo.description}</p>}
        <TodoTags todo={todo} today={today} />
        <SubtaskList todo={todo} onChange={actions.updateSubtasks} />
      </div>

      <div className="todo-actions">
        <button className="button" type="button" onClick={() => onEdit(todo.id)} aria-label={`${todo.title} görevini düzenle`}>Düzenle</button>
        <button className="button danger" type="button" onClick={() => actions.remove(todo.id)} aria-label={`${todo.title} görevini sil`}>Sil</button>
      </div>
    </article>
  )
}

export default TodoItem
