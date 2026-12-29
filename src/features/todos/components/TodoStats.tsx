import type { getStats } from '../lib/todoFilters'

function TodoStats({ stats }: { stats: ReturnType<typeof getStats> }) {
  return (
    <>
      <div className="stats">
        <div><span className="stat-label">Toplam</span><strong>{stats.total}</strong></div>
        <div><span className="stat-label">Yaklaşan</span><strong>{stats.upcoming}</strong></div>
        <div><span className="stat-label">Geciken</span><strong>{stats.overdue}</strong></div>
      </div>
      <div className="secondary-stats">
        <span>{stats.active} aktif</span>
        <span>{stats.completed} tamamlandı</span>
      </div>
    </>
  )
}

export default TodoStats
