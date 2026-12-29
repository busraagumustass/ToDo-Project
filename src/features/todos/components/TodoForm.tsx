import { useId, useState, type FormEvent } from 'react'
import { CATEGORIES, DEFAULT_CATEGORY, DESCRIPTION_MAX, FREQUENCIES, FREQUENCY_LABELS, PRIORITIES, PRIORITY_LABELS, TITLE_MAX } from '../constants'
import type { Frequency, Todo, TodoDraft } from '../types'

const emptyDraft: TodoDraft = {
  title: '', description: '', dueDate: '', priority: 'medium', category: DEFAULT_CATEGORY, frequency: null,
}

const toDraft = ({ title, description, dueDate, priority, category, recurrence }: Todo): TodoDraft => (
  { title, description, dueDate, priority, category, frequency: recurrence?.frequency ?? null }
)

interface TodoFormProps {
  editingTodo?: Todo
  onSubmit: (draft: TodoDraft) => void
  onCancel?: () => void
}

// Yeni görev eklemek veya verilen görevi düzenlemek için kullanılan form.
function TodoForm({ editingTodo, onSubmit, onCancel }: TodoFormProps) {
  const [draft, setDraft] = useState<TodoDraft>(editingTodo ? toDraft(editingTodo) : emptyDraft)
  const [titleError, setTitleError] = useState('')
  const [dateError, setDateError] = useState('')
  const errorId = useId()
  const dateErrorId = useId()
  const update = (changes: Partial<TodoDraft>) => setDraft((current) => ({ ...current, ...changes }))

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const title = draft.title.trim()
    if (!title) {
      setTitleError('Başlık boş olamaz.')
      return
    }
    if (draft.frequency && !draft.dueDate) {
      setDateError('Tekrarlayan görev için son tarih seç.')
      return
    }
    onSubmit({ ...draft, title, description: draft.description.trim() })
    setDraft(emptyDraft)
  }

  return (
    <form className="todo-form" onSubmit={handleSubmit}>
      <div className="form-heading">
        <div>
          <span className="eyebrow">{editingTodo ? 'Kaydı Düzenle' : 'Yeni Görev'}</span>
          <h2>{editingTodo ? 'Görevi güncelle' : 'Görev oluştur'}</h2>
        </div>
        {onCancel && (
          <button className="button cancel-button" type="button" onClick={onCancel} aria-label="Düzenlemeyi iptal et">✕</button>
        )}
      </div>

      <label>
        Görev başlığı
        <input
          value={draft.title}
          onChange={(event) => {
            update({ title: event.target.value })
            setTitleError('')
          }}
          placeholder="Örn. Proje sunumunu hazırla"
          maxLength={TITLE_MAX}
          autoFocus={Boolean(editingTodo)}
          required
          aria-invalid={Boolean(titleError)}
          aria-describedby={titleError ? errorId : undefined}
        />
      </label>
      {titleError && <p className="field-error" id={errorId} role="alert">{titleError}</p>}

      <label>
        Açıklama
        <textarea
          value={draft.description}
          onChange={(event) => update({ description: event.target.value })}
          placeholder="Göreve ait kısa notlar..."
          maxLength={DESCRIPTION_MAX}
          rows={4}
        />
      </label>

      <div className="form-row">
        <label>
          Son tarih
          <input
            type="date"
            value={draft.dueDate}
            onChange={(event) => {
              update({ dueDate: event.target.value })
              setDateError('')
            }}
            aria-invalid={Boolean(dateError)}
            aria-describedby={dateError ? dateErrorId : undefined}
          />
        </label>
        <label>
          Öncelik
          <select value={draft.priority} onChange={(event) => update({ priority: event.target.value as Todo['priority'] })}>
            {PRIORITIES.map((item) => <option key={item} value={item}>{PRIORITY_LABELS[item]}</option>)}
          </select>
        </label>
      </div>

      {dateError && <p className="field-error" id={dateErrorId} role="alert">{dateError}</p>}

      <div className="form-row">
        <label>
          Kategori
          <select value={draft.category} onChange={(event) => update({ category: event.target.value as Todo['category'] })}>
            {CATEGORIES.map((item) => <option key={item} value={item}>{item}</option>)}
          </select>
        </label>
        <label>
          Tekrar
          <select
            value={draft.frequency ?? ''}
            onChange={(event) => {
              update({ frequency: (event.target.value || null) as Frequency | null })
              setDateError('')
            }}
          >
            <option value="">Tekrarlanmaz</option>
            {FREQUENCIES.map((item) => <option key={item} value={item}>{FREQUENCY_LABELS[item]}</option>)}
          </select>
        </label>
      </div>

      <button className="primary-button" type="submit">
        {editingTodo ? 'Değişiklikleri kaydet' : 'Görev ekle'}
      </button>
    </form>
  )
}

export default TodoForm
