import { useState, useEffect } from 'react'

export type Theme = 'light' | 'dark' | 'auto'

function applyTheme(theme: Theme) {
  const root = document.documentElement
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
  const resolved = theme === 'auto' ? (prefersDark ? 'dark' : 'light') : theme
  root.classList.remove('light', 'dark')
  root.classList.add(resolved)
  root.style.colorScheme = resolved
  if (theme === 'auto') {
    root.removeAttribute('data-theme')
  } else {
    root.setAttribute('data-theme', theme)
  }
}

function getStoredTheme(): Theme {
  const stored = window.localStorage.getItem('theme')
  return stored === 'light' || stored === 'dark' || stored === 'auto'
    ? stored
    : 'auto'
}

export function useTheme() {
  const [theme, setThemeState] = useState<Theme | null>(null)

  useEffect(() => {
    setThemeState(getStoredTheme())
  }, [])

  function setTheme(next: Theme) {
    setThemeState(next)
    applyTheme(next)
    window.localStorage.setItem('theme', next)
  }

  return { theme, setTheme }
}
