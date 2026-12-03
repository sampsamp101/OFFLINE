import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import profileUrl from '../../assets/profile.jpg'
import { Avatar } from '../../components/Avatar'
import { Icon } from '../../components/Icon'
import { Sheet } from '../../components/Sheet'
import { useIsDesktop } from '../../hooks/useMediaQuery'
import { useApp } from './context'
import { useAuthStore } from '../../stores/useAuthStore'
import { useContactStore } from '../../stores/useContactStore'
import { supabase } from '../../lib/supabase'

export function AppModals() {
  const { modal, closeModal } = useApp()
  const centered = useIsDesktop()
  if (!modal) return null
  if (modal === 'profile') return <ProfileSheet centered={centered} onClose={closeModal} />
  if (modal === 'settings') return <SettingsSheet centered={centered} onClose={closeModal} />
  if (modal === 'contacts') return <ContactsSheet centered={centered} onClose={closeModal} />
  return <LogoutSheet centered={centered} onClose={closeModal} />
}

interface SheetProps {
  centered: boolean
  onClose: () => void
}

function ProfileSheet({ centered, onClose }: SheetProps) {
  const { openModal } = useApp()
  const username = useAuthStore((s) => s.username)
  const email = useAuthStore((s) => s.email)
  const avatarUrl = useAuthStore((s) => s.avatarUrl)
  const setAvatarUrl = useAuthStore((s) => s.setAvatarUrl)

  const [status, setStatus] = useState<'idle' | 'uploading' | 'success' | 'error'>('idle')
  const [message, setMessage] = useState('')
  const [avatarMissing, setAvatarMissing] = useState(false)

  const fileInputRef = useRef<HTMLInputElement>(null)
  
  const uploadFile = useCallback(async (file: File) => {
    setStatus('uploading')
    setMessage('')

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      setStatus('error')
      setMessage('You need to be logged in to upload a photo.')
      return
    }

    const path = `${user.id}/avatar`
    const { error } = await supabase.storage
      .from('avatars')
      .upload(path, file, { upsert: true, contentType: file.type })

    if (error) {
      setStatus('error')
      setMessage(error.message)
      return
    }
    const { data } = supabase.storage.from('avatars').getPublicUrl(path)
    setAvatarUrl(`${data.publicUrl}?t=${Date.now()}`)
    setAvatarMissing(false)
    setStatus('success')
    setMessage(`${file.name} uploaded!`)
  }, [setAvatarUrl])

  return (
    <Sheet title="Profile" onClose={onClose} centered={centered} hideTitle>
      <div className="profile">
        <img
          className="profile__photo"
          src={avatarUrl && !avatarMissing ? avatarUrl : profileUrl}
          onError={() => setAvatarMissing(true)}
          alt=""
          width={88}
          height={88}
        />
        <strong className="profile__name">{username || 'Guest'}</strong>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png"
          hidden
          onChange={(e) => {
            const file = e.target.files?.[0]
            if (file) uploadFile(file)
            e.target.value = '' // allow picking the same file again
          }}
        />
        <button
          type="button"
          className="btn btn--secondary btn--block"
          disabled={status === 'uploading'}
          onClick={() => fileInputRef.current?.click()}
        >
          {status === 'uploading' ? 'Uploading…' : 'Change photo'}
        </button>
        {message && <p className="muted">{message}</p>}
        <dl className="profile__info">
          <div>
            <dt className="muted">Email</dt>
            <dd>{email || 'Email not registered'}</dd>
          </div>
          <div>
            <dt className="muted">Phone</dt>
            <dd>[PHONE NUMBER]</dd>
          </div>
        </dl>
        <div className="profile__actions">
          <button type="button" className="btn btn--secondary btn--block" onClick={() => openModal('settings')}>
            <Icon name="settings" size={18} /> Settings
          </button>
          <button type="button" className="btn btn--muted btn--block" onClick={() => openModal('logout')}>
            <Icon name="logout" size={18} /> Log out
          </button>
        </div>
      </div>
    </Sheet>
  )
}

const sliders = [
  { id: 'message-auto-hidden', label: 'Message auto hidden' },
  { id: 'message-auto-delete', label: 'Message auto delete' },
  { id: 'brightness', label: 'Brightness' },
  { id: 'adaptive-theme', label: 'Adaptive theme' },
]

function SettingsSheet({ centered, onClose }: SheetProps) {
  const [values, setValues] = useState<Record<string, number>>(() => Object.fromEntries(sliders.map((s) => [s.id, 30])))
  return (
    <Sheet title="Settings" onClose={onClose} centered={centered}>
      <div className="settings">
        {sliders.map((s) => (
          <label key={s.id} className="settings__row" htmlFor={s.id}>
            <span className="settings__label">
              {s.label}
              <span className="muted">{values[s.id]}%</span>
            </span>
            <input
              id={s.id}
              type="range"
              min={0}
              max={100}
              value={values[s.id]}
              onChange={(e) => setValues((v) => ({ ...v, [s.id]: Number(e.target.value) }))}
            />
          </label>
        ))}
      </div>
    </Sheet>
  )
}

function ContactsSheet({ centered, onClose }: SheetProps) {
  // The list lives in the Zustand store, so it survives the sheet closing.
  const navigate = useNavigate();
  const contacts = useContactStore((s) => s.contacts)
  const loaded = useContactStore((s) => s.loaded)
  const setContacts = useContactStore((s) => s.setContacts)
  const addContact = useContactStore((s) => s.addContact)

  const [name, setName] = useState('')
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null)
  const [busy, setBusy] = useState(false)

  // Every time the sheet opens: show the cached list instantly (from the store),
  // and refresh it from Supabase in the background.
  useEffect(() => {
    const load = async () => {
      // getSession() reads the login already saved in the browser: no network trip.
      const { data: { session } } = await supabase.auth.getSession()
      if (!session) return

      const { data, error } = await supabase
        .from('contacts')
        .select('contact:profiles!contact_id(username)') // follow contact_id to get the username
        .eq('owner_id', session.user.id)
        .order('created_at')
      if (error) {
        console.error('Unable to load contacts:', error.message)
        return
      }
      const names = data.map((row) => (row.contact as unknown as { username: string }).username)
      setContacts(session.user.id, names)
    }
    load()
  }, [setContacts])

  const add = async (e: FormEvent) => {
    e.preventDefault()
    if (busy) return
    const n = name.trim()
    if (!n) return setMsg({ ok: false, text: 'Type in user to add to your contact list!' })

    const { data: { session } } = await supabase.auth.getSession()
    const user = session?.user
    if (!user) return setMsg({ ok: false, text: 'You need to be logged in.' })

    if (contacts.includes(n)) return setMsg({ ok: false, text: `${n} is already in your contact list!` })

    setBusy(true)
    try {
      const { data, error } = await supabase.from('profiles').select('id, username').eq('username', n).maybeSingle()
      if (error) return setMsg({ ok: false, text: error.message })
      if (!data) return setMsg({ ok: false, text: 'The user is not registered!' })

      // Block adding yourself
      if (data.id === user.id) return setMsg({ ok: false, text: 'You can’t add yourself as a contact!' })

      const { error: insertError } = await supabase.from('contacts').insert({ owner_id: user.id, contact_id: data.id })
      if (insertError?.code === '23505') return setMsg({ ok: false, text: `${data.username} is already in your contact list!` })
      if (insertError) return setMsg({ ok: false, text: insertError.message })

      // Only show success AFTER the save worked
      addContact(data.username)
      setMsg({ ok: true, text: `${data.username} was added to your contact list!` })
      setName('')
    } finally {
      setBusy(false)
    }
  }

  return (
    <Sheet title="Contacts" onClose={onClose} centered={centered}>
      <form className="contacts__add" onSubmit={add} noValidate>
        <label className="sr-only" htmlFor="contact-input">
          Username to add
        </label>
        <input id="contact-input" className="field__input field__input--card" placeholder="Add by username" value={name} onChange={(e) => setName(e.target.value)} />
        <button type="submit" className="btn btn--primary btn--sm" disabled={busy}>
          Add
        </button>
      </form>
      {msg && (
        <p className={msg.ok ? 'status-msg status-msg--ok' : 'status-msg status-msg--err'} role="status">
          {msg.text}
        </p>
      )}

      <ul className="contacts__list">
        {!loaded && <li className="muted">Loading contacts…</li>}
        {loaded && contacts.length === 0 && <li className="muted">No contacts yet.</li>}
        {contacts.map((n) => (
          <li key={n} className="contacts__row" onClick={() => {
            onClose()
            navigate(`/app/chat/${n}`)
          }}>
            <Avatar name={n} tint="indigo" size={36} />
            <strong>{n}</strong>
          </li>
        ))}
      </ul>

    </Sheet>
  )
}

function LogoutSheet({ centered, onClose }: SheetProps) {
  const navigate = useNavigate()
  const [error, setError] = useState('')

  const logOut = async () => {
    // Clears the saved session; the onAuthStateChange listener in App.tsx then clears the store.
    const { error } = await supabase.auth.signOut()
    if (error) {
      setError(error.message)
      return
    }
    onClose()
    navigate('/login')
  }

  return (
    <Sheet title="Log out?" onClose={onClose} centered={centered}>
      <p className="muted sheet__lead">Your AI will stop replying for you until you log back in.</p>
      {error && <p role="alert">{error}</p>}
      <div className="logout__actions">
        <button type="button" className="btn btn--secondary btn--block" onClick={onClose}>
          Cancel
        </button>
        <button
          type="button"
          className="btn btn--primary btn--block"
          onClick={logOut}
        >
          Log out
        </button>
      </div>
    </Sheet>
  )
}
