import { useState, type ChangeEvent, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Icon } from '../../components/Icon'
import { Sheet } from '../../components/Sheet'
import { PasswordField, TextField } from '../../components/TextField'
import { useIsDesktop } from '../../hooks/useMediaQuery'
import { AuthLayout } from './AuthLayout'

const PASSWORD_RULE = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/
const PASSWORD_MSG =
  'Password must be at least 8 characters, include one uppercase letter, one lowercase letter, one number, and one special character!'

export function SignUpPage() {
  const navigate = useNavigate()
  const isDesktop = useIsDesktop()
  const [form, setForm] = useState({ username: '', email: '', password: '', confirm: '' })
  const [error, setError] = useState('')
  const [verifying, setVerifying] = useState(false)

  const set = (key: keyof typeof form) => (e: ChangeEvent<HTMLInputElement>) => setForm((f) => ({ ...f, [key]: e.target.value }))

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const { username, email, password, confirm } = form
    let msg = ''
    if (!username.trim() || !email.trim() || !password || !confirm) msg = 'Ensure all fields are filled in!'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) msg = 'Ensure email is entered correctly!'
    else if (!PASSWORD_RULE.test(password)) msg = PASSWORD_MSG
    else if (password !== confirm) msg = 'Ensure confirmation password matches the password field!'
    setError(msg)
    if (!msg) setVerifying(true)
  }

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Set up once, and your AI keeps chatting while you’re away."
      footer={
        <>
          Already have an account? <Link to="/login">Log in</Link>
        </>
      }
    >
      <button type="button" className="btn btn--secondary btn--block" onClick={() => navigate('/app')}>
        <Icon name="google" size={20} />
        Sign up with Google
      </button>
      <div className="divider-or">or</div>

      <form className="auth__form" onSubmit={submit} noValidate>
        <TextField label="Username" autoComplete="username" value={form.username} onChange={set('username')} />
        <TextField label="Email" type="email" autoComplete="email" value={form.email} onChange={set('email')} />
        <PasswordField
          label="Password"
          autoComplete="new-password"
          value={form.password}
          onChange={set('password')}
          hint="At least 8 characters with upper and lower case, a number and a symbol."
        />
        <PasswordField label="Confirm password" autoComplete="new-password" value={form.confirm} onChange={set('confirm')} />
        {error && (
          <p className="status-msg status-msg--err" role="alert">
            {error}
          </p>
        )}
        <button type="submit" className="btn btn--primary btn--block">
          Create account
        </button>
      </form>

      {verifying && <VerifySheet email={form.email} centered={isDesktop} onClose={() => setVerifying(false)} onDone={() => navigate('/app')} />}
    </AuthLayout>
  )
}

function VerifySheet({ email, centered, onClose, onDone }: { email: string; centered: boolean; onClose: () => void; onDone: () => void }) {
  const [code, setCode] = useState('')
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null)

  const verify = (e: FormEvent) => {
    e.preventDefault()
    if (!/^\d{6}$/.test(code)) {
      setMsg({ ok: false, text: 'Please enter 6 digits only' })
      return
    }
    onDone()
  }

  return (
    <Sheet title="Verify your email" onClose={onClose} centered={centered}>
      <form className="auth__form" onSubmit={verify} noValidate>
        <p className="muted sheet__lead">
          We sent a 6-digit code to <strong>{email}</strong>.
        </p>
        <TextField
          label="Code"
          tone="card"
          inputMode="numeric"
          autoComplete="one-time-code"
          placeholder="6-digit code"
          maxLength={6}
          value={code}
          onChange={(e) => setCode(e.target.value)}
        />
        {msg && (
          <p className={msg.ok ? 'status-msg status-msg--ok' : 'status-msg status-msg--err'} role="status">
            {msg.text}
          </p>
        )}
        <button type="submit" className="btn btn--primary btn--block">
          Verify
        </button>
        <button type="button" className="btn--link" onClick={() => setMsg({ ok: true, text: 'Six-digit code sent again.' })}>
          Resend code
        </button>
      </form>
    </Sheet>
  )
}
