import { createContext } from 'react'

export type Theme = 'day' | 'night'

export interface ThemeContextValue {
  theme: Theme
  toggle: () => void
}

export const ThemeContext = createContext<ThemeContextValue | null>(null)
