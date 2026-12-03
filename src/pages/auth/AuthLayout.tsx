import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Logo } from '../../components/Logo'
import { ThemeToggle } from '../../components/ThemeToggle'

interface AuthLayoutProps {
  title: string
  subtitle: string
  children: ReactNode
  footer: ReactNode
}

/** Shared frame for log in and sign up: indigo brand panel on desktop, plain card on phones. */
export function AuthLayout({ title, subtitle, children, footer }: AuthLayoutProps) {
  return (
    <div className="auth">
      <aside className="auth__brand">
        <Logo onBrand />
        <div className="auth__pitch">
          <h2>Your friends get a reply, even when you’re away.</h2>
          <p>Leave notes and files once. Offreply handles the rest and tells you what you missed.</p>
        </div>
        <span className="auth__quote">✦ “I’m at work until 6pm. Talk then?”</span>
      </aside>

      <div className="auth__panel">
        <header className="auth__top">
          <span className="auth__mobile-logo">
            <Logo size={28} />
          </span>
          <ThemeToggle />
        </header>

        <main className="auth__form-wrap">
          <div className="auth__head">
            <h1>{title}</h1>
            <p className="muted">{subtitle}</p>
          </div>
          {children}
          <p className="auth__footer muted">{footer}</p>
          <Link to="/" className="auth__back muted">
            ← Back to home
          </Link>
        </main>
      </div>
    </div>
  )
}
