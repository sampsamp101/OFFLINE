import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Icon } from '../../components/Icon'
import { Sheet } from '../../components/Sheet'
import { PasswordField, TextField } from '../../components/TextField'
import { useIsDesktop } from '../../hooks/useMediaQuery'
import { AuthLayout } from './AuthLayout'
import { supabase } from '../../lib/supabase'

export function LoginPage() {
  const navigate = useNavigate()
  const isDesktop = useIsDesktop()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [recover, setRecover] = useState(false)

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (!email.trim() || !password) {
      setError('Ensure email and password are filled in!')
      return
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    })

    if (error){
      setError(error.message);
      return;
    }
    
    console.log(data.user,data.session);
    navigate('/app')
  }

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Log in to see what your AI said while you were away."
      footer={
        <>
          New to Offreply? <Link to="/signup">Create an account</Link>
        </>
      }
    >
      <button type="button" className="btn btn--secondary btn--block" onClick={() => navigate('/app')}>
        <Icon name="google" size={20} />
        Continue with Google
      </button>
      <div className="divider-or">or</div>
      
      <form className="auth__form" onSubmit={submit} noValidate>
        <TextField label="Email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <PasswordField label="Password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
        <div className="auth__links">
          <button type="button" className="btn--link" onClick={() => setRecover(true)}>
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

      {recover && <RecoverSheet centered={isDesktop} onClose={() => setRecover(false)} />}
    </AuthLayout>
  )
}

function RecoverSheet({ centered, onClose }: { centered: boolean; onClose: () => void }) {
  const [email, setEmail] = useState('')
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null)

  const send = (e: FormEvent) => {
    e.preventDefault()
    if (!email.trim()) {
      setMsg({ ok: false, text: 'Ensure email is filled in!' })
      return
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setMsg({ ok: false, text: 'Ensure email is entered correctly!' })
      return
    }
    setMsg({ ok: true, text: 'A reset link has been sent to your email.' })
  }

  return (
    <Sheet title="Recover password" onClose={onClose} centered={centered}>
      <form className="auth__form" onSubmit={send} noValidate>
        <p className="muted sheet__lead">Enter the email you signed up with to reset your password.</p>
        <TextField label="Email" type="email" autoComplete="email" tone="card" value={email} onChange={(e) => setEmail(e.target.value)} />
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
