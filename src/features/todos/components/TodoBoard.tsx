import {
  closestCorners, DndContext, KeyboardSensor, PointerSensor, useDroppable, useSensor, useSensors,
  type Announcements, type DragEndEvent, type UniqueIdentifier,
} from '@dnd-kit/core'
import { SortableContext, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { STATUS_LABELS, STATUSES } from '../constants'
import type { TodoActions } from '../hooks/useTodos'
import type { Todo, TodoStatus } from '../types'
import TodoTags from './TodoTags'

interface BoardProps {
  // Pano sırasındaki görevler.
  todos: Todo[]
  today: string
  actions: TodoActions
  onEdit: (id: string) => void
}

function BoardCard({ todo, today, actions, onEdit }: Omit<BoardProps, 'todos'> & { todo: Todo }) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({ id: todo.id })
  const doneCount = todo.subtasks.filter((subtask) => subtask.done).length

  return (
    <article
      ref={setNodeRef}
      className={`board-card ${todo.status === 'done' ? 'todo-completed' : ''} ${isDragging ? 'dragging' : ''}`}
      style={{ transform: CSS.Translate.toString(transform), transition }}
    >
      <div className="todo-title-row">
        <h3>{todo.title}</h3>
        <button ref={setActivatorNodeRef} className="drag-handle" type="button" {...attributes} {...listeners} aria-label={`${todo.title} görevini taşı`}>⠿</button>
      </div>
      <TodoTags todo={todo} today={today} />
      {todo.subtasks.length > 0 && <p>Alt görevler {doneCount}/{todo.subtasks.length}</p>}
      <div className="todo-actions">
        <select
          value={todo.status}
          aria-label={`${todo.title} durumu`}
          onChange={(event) => actions.setStatus(todo.id, event.target.value as TodoStatus)}
        >
          {STATUSES.map((status) => <option key={status} value={status}>{STATUS_LABELS[status]}</option>)}
        </select>
        <button className="button" type="button" onClick={() => onEdit(todo.id)} aria-label={`${todo.title} görevini düzenle`}>Düzenle</button>
        <button className="button danger" type="button" onClick={() => actions.remove(todo.id)} aria-label={`${todo.title} görevini sil`}>Sil</button>
      </div>
    </article>
  )
}

function BoardColumn({ status, todos, ...cardProps }: BoardProps & { status: TodoStatus }) {
  const { setNodeRef, isOver } = useDroppable({ id: status })

  return (
    <section className={`board-column ${isOver ? 'over' : ''}`} ref={setNodeRef} aria-label={STATUS_LABELS[status]}>
      <h2>{STATUS_LABELS[status]} <span>{todos.length}</span></h2>
      <SortableContext items={todos.map((todo) => todo.id)} strategy={verticalListSortingStrategy}>
        {todos.map((todo) => <BoardCard key={todo.id} todo={todo} {...cardProps} />)}
      </SortableContext>
    </section>
  )
}

function TodoBoard({ todos, ...props }: BoardProps) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )

  const nameOf = (id: UniqueIdentifier) => (
    todos.find((todo) => todo.id === id)?.title ?? `${STATUS_LABELS[id as TodoStatus]} sütunu`
  )
  const announcements: Announcements = {
    onDragStart: ({ active }) => `${nameOf(active.id)} tutuldu.`,
    onDragOver: ({ active, over }) => (over && over.id !== active.id ? `${nameOf(active.id)}, ${nameOf(over.id)} üzerinde.` : undefined),
    onDragEnd: ({ active, over }) => (over ? `${nameOf(active.id)} bırakıldı.` : 'Taşıma yapılmadı.'),
    onDragCancel: () => 'Taşıma iptal edildi.',
  }

  const handleDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over) return
    const target = todos.find((todo) => todo.id === over.id)
    props.actions.move(String(active.id), target?.status ?? (over.id as TodoStatus), target?.id ?? null)
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragEnd={handleDragEnd}
      accessibility={{
        announcements,
        screenReaderInstructions: { draggable: 'Tutmak ve bırakmak için boşluk, taşımak için ok tuşları, iptal için Escape.' },
      }}
    >
      <div className="board">
        {STATUSES.map((status) => (
          <BoardColumn key={status} status={status} todos={todos.filter((todo) => todo.status === status)} {...props} />
        ))}
      </div>
    </DndContext>
  )
}

export default TodoBoard
