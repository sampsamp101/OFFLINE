import type { ReactNode } from 'react'
import { ThemeToggle } from '../../components/ThemeToggle'

/** Page header used inside the app (title on the left, theme toggle plus extras on the right). */
export function AppHeader({ title, lead, actions }: { title: ReactNode; lead?: ReactNode; actions?: ReactNode }) {
  return (
    <header className="app-header">
      {lead}
      <div className="app-header__title">{title}</div>
      <div className="app-header__actions">
        {actions}
        <ThemeToggle variant="flat" />
      </div>
    </header>
  )
}
