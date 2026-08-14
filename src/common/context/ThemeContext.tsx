import { createContext, useContext, useEffect, type ReactNode } from 'react'
import { useLocalStorage } from '@/common/hooks/useLocalStorage'

export type AppTheme = 'light' | 'dark' | 'warm'

export const themeOptions: { value: AppTheme; label: string; description: string }[] = [
  { value: 'light', label: 'Light', description: 'Bright default theme for daytime use' },
  { value: 'dark', label: 'Dark', description: 'Low-glare dark palette for night shifts' },
  { value: 'warm', label: 'Warm', description: 'Eye-comfortable sepia tones for long sessions' },
]

interface ThemeContextValue {
  theme: AppTheme
  setTheme: (theme: AppTheme) => void
}

const ThemeContext = createContext<ThemeContextValue | null>(null)

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useLocalStorage<AppTheme>('app-theme', 'light')

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
  }, [theme])

  return <ThemeContext.Provider value={{ theme, setTheme }}>{children}</ThemeContext.Provider>
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext)
  if (!ctx) {
    throw new Error('useTheme must be used within a ThemeProvider')
  }
  return ctx
}