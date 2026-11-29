import { useTheme } from '../theme/useTheme'
import { Icon } from './Icon'

export function ThemeToggle({ variant = 'raised' }: { variant?: 'raised' | 'flat' }) {
  const { theme, toggle } = useTheme()
  const night = theme === 'night'
  return (
    <button
      type="button"
      className={`icon-btn icon-btn--${variant}`}
      onClick={toggle}
      aria-label={night ? 'Switch to day mode' : 'Switch to night mode'}
    >
      <Icon name={night ? 'sun' : 'moon'} size={18} />
    </button>
  )
}
