import { useEffect, useState } from 'react'
import { useThemeMount } from '#/shared/ui/theme-mount-context'

type Theme = 'light' | 'dark'

const THEME_STORAGE_KEY = 'visio-theme'
const THEMES: readonly Theme[] = ['light', 'dark']

function readInitialTheme(): Theme {
  if (typeof window === 'undefined') return 'light'

  const stored = window.localStorage.getItem(THEME_STORAGE_KEY)
  if (stored === 'light' || stored === 'dark') return stored

  const fromAttribute = document.documentElement.getAttribute('data-theme')
  if (fromAttribute === 'light' || fromAttribute === 'dark')
    return fromAttribute

  return window.matchMedia?.('(prefers-color-scheme: dark)').matches
    ? 'dark'
    : 'light'
}

function applyTheme(target: HTMLElement, theme: Theme) {
  target.classList.toggle('dark', theme === 'dark')
  target.setAttribute('data-theme', theme)
}

export function ThemeSwitcher() {
  const [theme, setTheme] = useState<Theme>(readInitialTheme)
  const mount = useThemeMount()

  useEffect(() => {
    // In WC context targets shadow root mount point; falls back to documentElement in SPA dev mode
    applyTheme(mount ?? document.documentElement, theme)
    window.localStorage.setItem(THEME_STORAGE_KEY, theme)
  }, [theme, mount])

  return (
    <div className="ml-auto flex gap-1">
      {THEMES.map((option) => (
        <button
          key={option}
          type="button"
          onClick={() => setTheme(option)}
          className={`rounded px-2 py-1 text-xs uppercase transition-colors ${
            theme === option
              ? 'bg-primary text-primary-foreground'
              : 'bg-muted hover:bg-muted/80'
          }`}
        >
          {option}
        </button>
      ))}
    </div>
  )
}
