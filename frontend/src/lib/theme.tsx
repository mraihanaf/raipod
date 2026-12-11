import { createContext, use, useState } from 'react'
import type { ReactNode } from 'react'

export type Theme = 'dark' | 'light'

const storageKey = 'raipod-theme'

interface ThemeContextValue {
  theme: Theme
  setTheme: (theme: Theme) => void
}

const ThemeContext = createContext<ThemeContextValue | null>(null)

function readTheme(): Theme {
  if (typeof document === 'undefined') return 'dark'
  return document.documentElement.classList.contains('dark') ? 'dark' : 'light'
}

/** Owns the light/dark choice: `<html class="dark">` plus localStorage (read pre-paint in index.html). */
export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<Theme>(readTheme)

  const setTheme = (next: Theme) => {
    document.documentElement.classList.toggle('dark', next === 'dark')
    try {
      localStorage.setItem(storageKey, next)
    } catch {
      // Storage can be unavailable (private mode); the class change still applies.
    }
    setThemeState(next)
  }

  return <ThemeContext value={{ theme, setTheme }}>{children}</ThemeContext>
}

export function useTheme(): ThemeContextValue {
  const value = use(ThemeContext)
  if (value === null)
    throw new Error('useTheme must be used inside ThemeProvider')
  return value
}
