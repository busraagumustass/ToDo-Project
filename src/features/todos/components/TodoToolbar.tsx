import { CATEGORIES } from '../constants'
import type { DateFilter, StatusFilter, TodoFilters, TodoSort } from '../types'

const statusOptions: [StatusFilter, string][] = [['all', 'Tümü'], ['active', 'Aktif'], ['completed', 'Tamamlanan']]

interface TodoToolbarProps {
  filters: TodoFilters
  // Panoda durum sütunlarla, sıra sürüklemeyle belirlenir.
  board: boolean
  onChange: (changes: Partial<TodoFilters>) => void
}

function TodoToolbar({ filters, board, onChange }: TodoToolbarProps) {
  return (
    <>
      <div className="toolbar">
        <label className="search-box">
          <span aria-hidden="true">⌕</span>
          <input
            type="search"
            value={filters.search}
            onChange={(event) => onChange({ search: event.target.value })}
            placeholder="Görevlerde ara..."
            aria-label="Görevlerde ara"
          />
        </label>
        {!board && <div className="segmented" role="group" aria-label="Görev filtreleri">
          {statusOptions.map(([value, label]) => (
            <button key={value} type="button" aria-pressed={filters.status === value} onClick={() => onChange({ status: value })}>
              {label}
            </button>
          ))}
        </div>}
      </div>

      <div className="list-filters">
        <label>
          Kategori
          <select value={filters.category} onChange={(event) => onChange({ category: event.target.value as TodoFilters['category'] })}>
            <option value="all">Tüm kategoriler</option>
            {CATEGORIES.map((item) => <option key={item} value={item}>{item}</option>)}
          </select>
        </label>
        <label>
          Tarih
          <select value={filters.date} onChange={(event) => onChange({ date: event.target.value as DateFilter })}>
            <option value="all">Tüm tarihler</option>
            <option value="upcoming">Önümüzdeki 7 gün</option>
            <option value="overdue">Gecikenler</option>
          </select>
        </label>
        {!board && <label>
          Sırala
          <select value={filters.sort} onChange={(event) => onChange({ sort: event.target.value as TodoSort })}>
            <option value="newest">En yeni</option>
            <option value="dueDate">Son tarihe göre</option>
            <option value="priority">Önceliğe göre</option>
            <option value="manual">Pano sırası</option>
          </select>
        </label>}
      </div>
    </>
  )
}

export default TodoToolbar
