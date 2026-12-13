import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'

const THEME_KEY = 'dompetku:theme'
const ThemeContext = createContext(null)

function readInitialDark() {
  try {
    return localStorage.getItem(THEME_KEY) === 'dark'
  } catch {
    return false
  }
}

export function ThemeProvider({ children }) {
  const [dark, setDark] = useState(readInitialDark)

  useEffect(() => {
    const root = document.documentElement
    root.classList.toggle('dark', dark)
    try {
      localStorage.setItem(THEME_KEY, dark ? 'dark' : 'light')
    } catch {
      // ignore storage errors
    }
    const meta = document.querySelector('meta[name="theme-color"]')
    if (meta) {
      meta.setAttribute('content', dark ? '#020617' : '#10b981')
    }
  }, [dark])

  const toggleDark = useCallback(() => setDark((d) => !d), [])

  const value = useMemo(() => ({ dark, setDark, toggleDark }), [dark, toggleDark])

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

export function useTheme() {
  const ctx = useContext(ThemeContext)
  if (!ctx) throw new Error('useTheme must be used inside ThemeProvider')
  return ctx
}
