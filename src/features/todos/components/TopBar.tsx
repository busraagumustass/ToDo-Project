import { formatLongDate } from '../../../shared/lib/date'
import type { ReminderPermission } from '../hooks/useDueNotifications'

const reminderLabels: Record<ReminderPermission, string> = {
  granted: 'Bildirimler açık',
  denied: 'Bildirim izni kapalı',
  unsupported: 'Bildirim desteklenmiyor',
  default: 'Hatırlatıcıları aç',
}

interface TopBarProps {
  today: string
  theme: 'light' | 'dark'
  onToggleTheme: () => void
  reminderPermission: ReminderPermission
  onEnableReminders: () => void
}

function TopBar({ today, theme, onToggleTheme, reminderPermission, onEnableReminders }: TopBarProps) {
  return (
    <header className="topbar">
      <div className="brand"><span className="brand-mark" aria-hidden="true">✓</span><span>GörevPaneli</span></div>
      <div className="topbar-actions">
        <span className="today">{formatLongDate(today)}</span>
        <button className="button theme-toggle" type="button" onClick={onToggleTheme}>
          <span aria-hidden="true">{theme === 'light' ? '☾' : '☀'}</span>
          {theme === 'light' ? 'Karanlık mod' : 'Aydınlık mod'}
        </button>
        <button
          className="button"
          type="button"
          onClick={onEnableReminders}
          disabled={reminderPermission !== 'default'}
          title={reminderPermission === 'denied' ? 'Bildirim izni tarayıcı ayarlarından açılabilir' : undefined}
        >
          {reminderLabels[reminderPermission]}
        </button>
      </div>
    </header>
  )
}

export default TopBar
