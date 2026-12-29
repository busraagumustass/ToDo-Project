import { useState } from 'react'
import UndoToast from '../../shared/components/UndoToast'
import { useTheme } from '../../shared/hooks/useTheme'
import { useToday } from '../../shared/hooks/useToday'
import { downloadFile } from '../../shared/lib/download'
import { readItem, writeItem } from '../../shared/lib/safeStorage'
import CompletionRing from './components/CompletionRing'
import ImportButton from './components/ImportButton'
import QuickAdd from './components/QuickAdd'
import StorageAlert from './components/StorageAlert'
import TodoBoard from './components/TodoBoard'
import TodoForm from './components/TodoForm'
import TodoItem from './components/TodoItem'
import TodoStats from './components/TodoStats'
import TodoToolbar from './components/TodoToolbar'
import TopBar from './components/TopBar'
import { useDueNotifications } from './hooks/useDueNotifications'
import { useTodos } from './hooks/useTodos'
import { toCsv } from './lib/exportTodos'
import { filterTodos, getStats } from './lib/todoFilters'
import { serializeTodos } from './lib/todoSchema'
import type { TodoDraft, TodoFilters } from './types'

const VIEW_KEY = 'todo-project-view'
const initialFilters: TodoFilters = { search: '', status: 'all', category: 'all', date: 'all', sort: 'newest' }

function TodoPage() {
  const today = useToday()
  const { theme, toggleTheme } = useTheme()
  const { todos, undo, notice, backup, store, actions } = useTodos()
  const { permission, requestPermission } = useDueNotifications(todos, today)
  const [filters, setFilters] = useState(initialFilters)
  const [board, setBoard] = useState(() => readItem(VIEW_KEY) === 'board')
  const [formOpen, setFormOpen] = useState(false)
  // Kopya yerine kimlik tutulur; form açıkken listede yapılan değişiklik kaybolmaz.
  const [editingId, setEditingId] = useState<string | null>(null)

  const editingTodo = todos.find((todo) => todo.id === editingId)
  const visibleTodos = filterTodos(todos, board ? { ...filters, status: 'all', sort: 'manual' } : filters, today)
  const stats = getStats(todos, today)

  const changeView = (nextBoard: boolean) => {
    setBoard(nextBoard)
    writeItem(VIEW_KEY, nextBoard ? 'board' : 'list')
  }

  const saveEdit = (draft: TodoDraft) => {
    if (editingTodo) actions.update(editingTodo.id, draft)
    setEditingId(null)
  }

  const clearAll = () => {
    if (window.confirm('Tüm görevler silinsin mi?')) actions.clearAll()
  }

  return (
    <main className="app-shell">
      <TopBar
        today={today}
        theme={theme}
        onToggleTheme={toggleTheme}
        reminderPermission={permission}
        onEnableReminders={requestPermission}
      />

      {notice && (
        <StorageAlert
          notice={notice}
          onDownloadBackup={backup ? () => downloadFile(backup, 'gorevler-yedek.json', 'application/json') : undefined}
          onDismiss={store.dismissNotice}
        />
      )}

      <div className="dashboard">
        <aside className="sidebar">
          <TodoStats stats={stats} />
          {/* Yalnızca dar ekranda görünür; liste formun altında kalmasın diye form kapalı başlar. */}
          <button className="button form-toggle" type="button" aria-expanded={formOpen} onClick={() => setFormOpen(!formOpen)}>
            {formOpen ? 'Formu kapat' : '+ Yeni görev'}
          </button>
          {editingTodo && (
            <TodoForm key={editingTodo.id} editingTodo={editingTodo} onSubmit={saveEdit} onCancel={() => setEditingId(null)} />
          )}
          {/* Düzenleme sırasında gizlenir ama kaldırılmaz; yarım kalan yeni görev korunur. */}
          <div className={`create-form ${formOpen ? 'open' : ''}`} hidden={Boolean(editingTodo)}>
            <TodoForm onSubmit={actions.add} />
          </div>
        </aside>

        <section className="todo-panel">
          <div className="panel-heading">
            <div><span className="eyebrow">Görevlerim</span><h1>Günlük planım</h1></div>
            <CompletionRing percent={stats.percent} completed={stats.completed} total={stats.total} />
          </div>

          <QuickAdd today={today} onAdd={actions.add} />

          <div className="list-actions">
            <div className="segmented" role="group" aria-label="Görünüm">
              <button type="button" aria-pressed={!board} onClick={() => changeView(false)}>Liste</button>
              <button type="button" aria-pressed={board} onClick={() => changeView(true)}>Pano</button>
            </div>
            <ImportButton todos={todos} onImport={actions.importTodos} />
            <button className="button" type="button" onClick={() => downloadFile(serializeTodos(todos, 2), `gorevler-${today}.json`, 'application/json')} disabled={!stats.total}>JSON dışa aktar</button>
            <button className="button" type="button" onClick={() => downloadFile(toCsv(todos), `gorevler-${today}.csv`, 'text/csv')} disabled={!stats.total}>CSV dışa aktar</button>
            <button className="button" type="button" onClick={actions.clearCompleted} disabled={!stats.completed}>Tamamlananları temizle</button>
            <button className="button danger" type="button" onClick={clearAll} disabled={!stats.total}>Tüm görevleri sil</button>
          </div>

          <TodoToolbar filters={filters} board={board} onChange={(changes) => setFilters((current) => ({ ...current, ...changes }))} />

          {board && visibleTodos.length > 0 && (
            <TodoBoard todos={visibleTodos} today={today} actions={actions} onEdit={setEditingId} />
          )}
          <div className="todo-list">
            {!board && visibleTodos.map((todo) => (
              <TodoItem key={todo.id} todo={todo} today={today} actions={actions} onEdit={setEditingId} />
            ))}
            {!visibleTodos.length && (
              <div className="empty-state">
                <span aria-hidden="true">✓</span>
                <h2>{todos.length ? 'Görev bulunamadı' : 'Henüz görev yok'}</h2>
                <p>{todos.length ? 'Arama veya filtreyi değiştirmeyi dene.' : 'Formdan ilk görevini ekle.'}</p>
              </div>
            )}
          </div>
        </section>
      </div>

      {undo && <UndoToast label={undo.label} onUndo={store.undo} onDismiss={store.dismissUndo} />}
    </main>
  )
}

export default TodoPage
