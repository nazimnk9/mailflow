'use client'

import { Monitor, Moon, Sun } from '@/components/solar-icons'
import { useTheme, type ThemeMode } from '@/components/providers/theme-provider'

type ThemeToggleProps = {
  variant?: 'icon' | 'segmented'
  className?: string
}

const MODES: { value: ThemeMode; label: string; Icon: typeof Sun }[] = [
  { value: 'light', label: 'Light', Icon: Sun },
  { value: 'dark', label: 'Dark', Icon: Moon },
  { value: 'system', label: 'System', Icon: Monitor },
]

export function ThemeToggle({ variant = 'icon', className = '' }: ThemeToggleProps) {
  const { theme, resolvedTheme, setTheme, toggleTheme, mounted } = useTheme()

  if (variant === 'segmented') {
    return (
      <div className={`theme-segmented ${className}`} role="group" aria-label="Theme mode">
        {MODES.map(({ value, label, Icon }) => {
          const active = mounted ? theme === value : value === 'light'
          return (
            <button
              key={value}
              type="button"
              className={`theme-segmented-btn ${active ? 'is-active' : ''}`}
              aria-pressed={active}
              onClick={() => setTheme(value)}
            >
              <Icon size={13} />
              <span>{label}</span>
            </button>
          )
        })}
      </div>
    )
  }

  const isDark = mounted && resolvedTheme === 'dark'

  return (
    <button
      type="button"
      className={`theme-icon-button ${className}`}
      onClick={toggleTheme}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
    >
      {isDark ? <Sun size={17} /> : <Moon size={17} />}
    </button>
  )
}
