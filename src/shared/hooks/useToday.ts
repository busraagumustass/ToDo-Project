import { useEffect, useState } from 'react'
import { toDateString } from '../lib/date'

// Sayfa gece yarısı açık kalsa da güncel tarihi verir.
export function useToday(): string {
  const [today, setToday] = useState(() => toDateString())

  useEffect(() => {
    const refresh = () => setToday(toDateString())
    const timer = window.setInterval(refresh, 30_000)
    document.addEventListener('visibilitychange', refresh)
    return () => {
      window.clearInterval(timer)
      document.removeEventListener('visibilitychange', refresh)
    }
  }, [])

  return today
}
