import { useState, type ChangeEvent, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Icon } from '../../components/Icon'
import { Sheet } from '../../components/Sheet'
import { PasswordField, TextField } from '../../components/TextField'
import { useIsDesktop } from '../../hooks/useMediaQuery'
import { AuthLayout } from './AuthLayout'
import { supabase } from '../../lib/supabase'

const PASSWORD_RULE = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/
const PASSWORD_MSG =
  'Password must be at least 8 characters, include one uppercase letter, one lowercase letter, one number, and one special character!'

export function SignUpPage() {
  const navigate = useNavigate()
  const isDesktop = useIsDesktop()
  const [form, setForm] = useState({ username: '', email: '', password: '', confirm: '' })
  const [error, setError] = useState('')
  const [verifyEmail, setVerifyEmail] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const set = (key: keyof typeof form) => (e: ChangeEvent<HTMLInputElement>) => setForm((f) => ({ ...f, [key]: e.target.value }))

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (busy) return
    const { password, confirm } = form
    const username = form.username.trim()
    const email = form.email.trim()
    let msg = ''
    if (!username || !email || !password || !confirm) msg = 'Ensure all fields are filled in!'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) msg = 'Ensure email is entered correctly!'
    else if (!PASSWORD_RULE.test(password)) msg = PASSWORD_MSG
    else if (password !== confirm) msg = 'Ensure confirmation password matches the password field!'

    setError(msg)
    if (msg) return

    setBusy(true)
    const { data, error: signUpError } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { username } },
    })
    setBusy(false)

    if (signUpError) {
      setError(signUpError.message)
      return
    }
    // With email confirmation on, Supabase returns a user with no identities for an existing email.
    if (data.user?.identities?.length === 0) {
      setError('An account with this email has already been registered.')
      return
    }

    if (data.session) navigate('/app')
    else setVerifyEmail(email)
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
        <button type="submit" className="btn btn--primary btn--block" disabled={busy}>
          {busy ? 'Creating account…' : 'Create account'}
        </button>
      </form>

      {verifyEmail && (
        <VerifySheet email={verifyEmail} centered={isDesktop} onClose={() => setVerifyEmail(null)} onDone={() => navigate('/app')} />
      )}
    </AuthLayout>
  )
}

function VerifySheet({ email, centered, onClose, onDone }: { email: string; centered: boolean; onClose: () => void; onDone: () => void }) {
  const [code, setCode] = useState('')
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null)
  const [busy, setBusy] = useState(false)

  const verify = async (e: FormEvent) => {
    e.preventDefault()
    if (busy) return
    if (!/^\d{6}$/.test(code)) {
      setMsg({ ok: false, text: 'Please enter 6 digits only' })
      return
    }

    setBusy(true)
    const { error } = await supabase.auth.verifyOtp({ email, token: code, type: 'email' })
    setBusy(false)

    if (error) {
      setMsg({ ok: false, text: error.message })
      return
    }
    onDone()
  }

  const resend = async () => {
    if (busy) return
    setBusy(true)
    const { error } = await supabase.auth.resend({ type: 'signup', email })
    setBusy(false)
    setCode('')
    setMsg(error ? { ok: false, text: error.message } : { ok: true, text: 'Six-digit code sent again.' })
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
          onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
        />
        {msg && (
          <p className={msg.ok ? 'status-msg status-msg--ok' : 'status-msg status-msg--err'} role="status">
            {msg.text}
          </p>
        )}
        <button type="submit" className="btn btn--primary btn--block" disabled={busy}>
          {busy ? 'Verifying…' : 'Verify'}
        </button>
        <button type="button" className="btn--link" onClick={resend} disabled={busy}>
          Resend code
        </button>
      </form>
    </Sheet>
  )
}
