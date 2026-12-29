import { useEffect, useState } from 'react'
import { readItem, writeItem } from '../lib/safeStorage'

const THEME_KEY = 'todo-project-theme'
type Theme = 'light' | 'dark'

// Kullanıcı seçim yapmadıysa sistem tercihi geçerlidir.
function initialTheme(): Theme {
  const saved = readItem(THEME_KEY)
  if (saved === 'light' || saved === 'dark') return saved
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

export function useTheme() {
  const [theme, setTheme] = useState<Theme>(initialTheme)

  useEffect(() => {
    document.documentElement.dataset.theme = theme
  }, [theme])

  const toggleTheme = () => {
    const next = theme === 'light' ? 'dark' : 'light'
    writeItem(THEME_KEY, next)
    setTheme(next)
  }

  return { theme, toggleTheme }
}
