import React, { createContext, useContext, useEffect, useState } from 'react'
import { THEMES, STORAGE_KEYS } from '../utils/constants'
import { getTheme, setTheme } from '../utils/helpers'

interface ThemeContextValue {
  theme: string
  isDark: boolean
  toggleTheme: () => void
  setTheme: (theme: string) => void
}

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined)

export function useTheme() {
  const context = useContext(ThemeContext)
  if (!context) {
    throw new Error('useTheme must be used within ThemeProvider')
  }
  return context
}

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setThemeState] = useState<string>(THEMES.LIGHT)

  useEffect(() => {
    // Initialize theme from localStorage or system preference
    const savedTheme = getTheme()
    const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches 
      ? THEMES.DARK 
      : THEMES.LIGHT
    
    const initialTheme = savedTheme || systemTheme
    setThemeState(initialTheme)
    setTheme(initialTheme)
  }, [])

  const toggleTheme = () => {
    const newTheme = theme === THEMES.LIGHT ? THEMES.DARK : THEMES.LIGHT
    setThemeState(newTheme)
    setTheme(newTheme)
  }

  const changeTheme = (newTheme: string) => {
    setThemeState(newTheme)
    setTheme(newTheme)
  }

  const value: ThemeContextValue = {
    theme,
    isDark: theme === THEMES.DARK,
    toggleTheme,
    setTheme: changeTheme,
  }

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  )
}