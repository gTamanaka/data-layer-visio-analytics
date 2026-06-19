import { createContext, useContext } from 'react'

export const ThemeMountContext = createContext<HTMLElement | null>(null)

export function useThemeMount() {
  return useContext(ThemeMountContext)
}
