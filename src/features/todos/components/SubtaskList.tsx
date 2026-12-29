import { useState, type FormEvent } from 'react'
import { TITLE_MAX } from '../constants'
import type { Subtask, Todo } from '../types'

interface SubtaskListProps {
  todo: Todo
  onChange: (id: string, update: (subtasks: Subtask[]) => Subtask[]) => void
}

function SubtaskList({ todo, onChange }: SubtaskListProps) {
  const [title, setTitle] = useState('')
  const { subtasks } = todo
  const doneCount = subtasks.filter((subtask) => subtask.done).length

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    const cleanTitle = title.trim()
    if (!cleanTitle) return
    onChange(todo.id, (items) => [...items, { id: crypto.randomUUID(), title: cleanTitle, done: false }])
    setTitle('')
  }

  return (
    <details className="subtasks">
      <summary>Alt görevler{subtasks.length > 0 && ` ${doneCount}/${subtasks.length}`}</summary>
      <ul>
        {subtasks.map((subtask) => (
          <li key={subtask.id}>
            <label>
              <input
                type="checkbox"
                checked={subtask.done}
                onChange={() => onChange(todo.id, (items) => items.map((item) => (
                  item.id === subtask.id ? { ...item, done: !item.done } : item
                )))}
              />
              <span>{subtask.title}</span>
            </label>
            <button
              className="button"
              type="button"
              aria-label={`${subtask.title} alt görevini sil`}
              onClick={() => onChange(todo.id, (items) => items.filter((item) => item.id !== subtask.id))}
            >
              ✕
            </button>
          </li>
        ))}
      </ul>
      <form onSubmit={handleSubmit}>
        <input
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          maxLength={TITLE_MAX}
          placeholder="Yeni alt görev"
          aria-label={`${todo.title} için yeni alt görev`}
        />
        <button className="button" type="submit">Ekle</button>
      </form>
    </details>
  )
}

export default SubtaskList
