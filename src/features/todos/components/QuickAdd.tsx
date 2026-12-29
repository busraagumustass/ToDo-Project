import { useId, useState, type FormEvent } from 'react'
import { formatDate } from '../../../shared/lib/date'
import { FREQUENCY_LABELS, PRIORITY_LABELS, TITLE_MAX } from '../constants'
import { parseQuickAdd } from '../lib/quickAdd'
import type { TodoDraft } from '../types'

function describe(draft: TodoDraft): string {
  if (!draft.title) return 'Görev için bir başlık yaz.'
  if (draft.title.length > TITLE_MAX) return `Başlık en fazla ${TITLE_MAX} karakter olabilir.`
  return [
    `“${draft.title}”`,
    draft.dueDate && formatDate(draft.dueDate),
    draft.frequency && FREQUENCY_LABELS[draft.frequency],
    draft.category,
    `${PRIORITY_LABELS[draft.priority]} öncelik`,
  ].filter(Boolean).join(' · ')
}

interface QuickAddProps {
  today: string
  onAdd: (draft: TodoDraft) => void
}

function QuickAdd({ today, onAdd }: QuickAddProps) {
  const [text, setText] = useState('')
  const hintId = useId()
  const draft = parseQuickAdd(text, today)
  const valid = Boolean(draft.title) && draft.title.length <= TITLE_MAX

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    if (!valid) return
    onAdd(draft)
    setText('')
  }

  return (
    <form className="quick-add" onSubmit={handleSubmit}>
      <div className="quick-add-row">
        <input
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder="yarın rapor hazırla #iş !yüksek"
          aria-label="Hızlı görev ekle"
          aria-describedby={hintId}
        />
        <button className="button" type="submit" disabled={!valid}>Hızlı ekle</button>
      </div>
      <p id={hintId} aria-live="polite">
        {text.trim() ? describe(draft) : 'Tarih (yarın, cuma, 15 ocak, her pazartesi), #kategori ve !öncelik yazabilirsin.'}
      </p>
    </form>
  )
}

export default QuickAdd
