import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Icon } from '../../components/Icon'
import { Sheet } from '../../components/Sheet'
import { PasswordField, TextField } from '../../components/TextField'
import { useIsDesktop } from '../../hooks/useMediaQuery'
import { AuthLayout } from './AuthLayout'

type Recover = 'user' | 'password' | null

export function LoginPage() {
  const navigate = useNavigate()
  const isDesktop = useIsDesktop()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [recover, setRecover] = useState<Recover>(null)

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!username.trim() || !password) {
      setError('Ensure user and password is filled in!')
      return
    }
    setError('')
    navigate('/app')
  }

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Log in to see what your AI said while you were away."
      footer={
        <>
          New to Offline? <Link to="/signup">Create an account</Link>
        </>
      }
    >
      <button type="button" className="btn btn--secondary btn--block" onClick={() => navigate('/app')}>
        <Icon name="google" size={20} />
        Continue with Google
      </button>
      <div className="divider-or">or</div>

      <form className="auth__form" onSubmit={submit} noValidate>
        <TextField label="Username" autoComplete="username" value={username} onChange={(e) => setUsername(e.target.value)} />
        <PasswordField label="Password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
        <div className="auth__links">
          <button type="button" className="btn--link" onClick={() => setRecover('user')}>
            Forgot username?
          </button>
          <button type="button" className="btn--link" onClick={() => setRecover('password')}>
            Forgot password?
          </button>
        </div>
        {error && (
          <p className="status-msg status-msg--err" role="alert">
            {error}
          </p>
        )}
        <button type="submit" className="btn btn--primary btn--block">
          Log in
        </button>
      </form>

      {recover && <RecoverSheet kind={recover} centered={isDesktop} onClose={() => setRecover(null)} />}
    </AuthLayout>
  )
}

function RecoverSheet({ kind, centered, onClose }: { kind: 'user' | 'password'; centered: boolean; onClose: () => void }) {
  const [email, setEmail] = useState('')
  const [user, setUser] = useState('')
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null)

  const send = (e: FormEvent) => {
    e.preventDefault()
    if (!email.trim() || (kind === 'password' && !user.trim())) {
      setMsg({ ok: false, text: 'Ensure all fields are filled in!' })
      return
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setMsg({ ok: false, text: 'Ensure email is entered correctly!' })
      return
    }
    setMsg({ ok: true, text: kind === 'user' ? 'Your username has been sent to your email.' : 'A reset link has been sent to your email.' })
  }

  return (
    <Sheet title={kind === 'user' ? 'Recover user' : 'Recover password'} onClose={onClose} centered={centered}>
      <form className="auth__form" onSubmit={send} noValidate>
        <p className="muted sheet__lead">
          {kind === 'user' ? 'Enter the email you signed up with and we’ll send your username.' : 'Enter your email and username to reset your password.'}
        </p>
        <TextField label="Email" type="email" autoComplete="email" tone="card" value={email} onChange={(e) => setEmail(e.target.value)} />
        {kind === 'password' && (
          <TextField label="Username" autoComplete="username" tone="card" value={user} onChange={(e) => setUser(e.target.value)} />
        )}
        {msg && (
          <p className={msg.ok ? 'status-msg status-msg--ok' : 'status-msg status-msg--err'} role="status">
            {msg.text}
          </p>
        )}
        <button type="submit" className="btn btn--primary btn--block">
          Send
        </button>
      </form>
    </Sheet>
  )
}
