import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import profileUrl from '../../assets/profile.jpg'
import { Avatar } from '../../components/Avatar'
import { Icon } from '../../components/Icon'
import { Sheet } from '../../components/Sheet'
import { SwipeRow } from '../../components/SwipeRow'
import { useIsDesktop } from '../../hooks/useMediaQuery'
import { fetchArchived, unarchiveChat, type ArchivedChat } from '../../hooks/useChatPreviews'
import { useApp } from './context'
import { useAuthStore } from '../../stores/useAuthStore'
import { useContactStore } from '../../stores/useContactStore'
import { useFileStore } from '../../stores/useFileStore'
import { supabase } from '../../lib/supabase'
import * as nsfwjs from 'nsfwjs'

// Loaded on the first upload, then reused.
let modelPromise: Promise<nsfwjs.NSFWJS> | undefined

async function isExplicit(file: File) {
  modelPromise ??= nsfwjs.load()
  const model = await modelPromise

  // classify() needs an image element, so build one from the picked file.
  const url = URL.createObjectURL(file)
  try {
    const img = new Image()
    img.src = url
    await img.decode()
    const predictions = await model.classify(img)
    return predictions.some(
      (p) => (p.className === 'Sexy' || p.className === 'Porn' || p.className === 'Hentai') && p.probability > 0.6,
    )
  } finally {
    URL.revokeObjectURL(url)
  }
}

export function AppModals() {
  const { modal, closeModal } = useApp()
  const centered = useIsDesktop()
  if (!modal) return null
  if (modal === 'profile') return <ProfileSheet centered={centered} onClose={closeModal} />
  if (modal === 'settings') return <SettingsSheet centered={centered} onClose={closeModal} />
  if (modal === 'contacts') return <ContactsSheet centered={centered} onClose={closeModal} />
  if (modal === 'archived') return <ArchivedSheet centered={centered} onClose={closeModal} />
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

    try {
      if (await isExplicit(file)) {
        setStatus('error')
        setMessage('That photo looks explicit, so it was not uploaded.')
        return
      }
    } catch {
      setStatus('error')
      setMessage("Couldn't check that photo, so it was not uploaded.")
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
          <button type="button" className="btn btn--secondary btn--block" onClick={() => openModal('archived')}>
            <Icon name="archive" size={18} /> Archived chats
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
  const removeContact = useContactStore((s) => s.removeContact)

  const [name, setName] = useState('')
  // The contact waiting for "Remove?" to be confirmed, after a swipe.
  const [pending, setPending] = useState<string | null>(null)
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

  const remove = async (username: string) => {
    setPending(null)
    const { data: { session } } = await supabase.auth.getSession()
    if (!session) return setMsg({ ok: false, text: 'You need to be logged in.' })

    // The store only keeps usernames, so look up the id first.
    const { data: profile, error } = await supabase.from('profiles').select('id').eq('username', username).maybeSingle()
    if (error || !profile) return setMsg({ ok: false, text: error?.message ?? `Couldn’t find ${username}.` })

    const { error: deleteError, count } = await supabase
      .from('contacts')
      .delete({ count: 'exact' })
      .eq('owner_id', session.user.id)
      .eq('contact_id', profile.id)
    if (deleteError) return setMsg({ ok: false, text: deleteError.message })
    // RLS doesn't raise an error when it blocks a delete: it just deletes 0 rows.
    if (count === 0) return setMsg({ ok: false, text: `Couldn’t remove ${username}.` })

    removeContact(username)
    setMsg({ ok: true, text: `${username} was removed from your contacts.` })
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
        {contacts.map((n) =>
          pending === n ? (
            <li key={n} className="contacts__confirm">
              <span>
                Remove <strong>{n}</strong>?
              </span>
              <button type="button" className="btn btn--soft btn--sm" onClick={() => setPending(null)}>
                Cancel
              </button>
              <button type="button" className="btn btn--primary btn--sm" onClick={() => remove(n)}>
                Remove
              </button>
            </li>
          ) : (
            <li key={n}>
              <SwipeRow direction="right" label="Remove" onSwipe={() => setPending(n)}>
                <div className="contacts__row" onClick={() => {
                  onClose()
                  navigate(`/app/chat/${n}`)
                }}>
                  <Avatar name={n} tint="indigo" size={36} />
                  <strong>{n}</strong>
                </div>
              </SwipeRow>
            </li>
          ),
        )}
      </ul>

    </Sheet>
  )
}

function ArchivedSheet({ centered, onClose }: SheetProps) {
  const navigate = useNavigate()
  const [chats, setChats] = useState<ArchivedChat[]>([])
  const archivedFiles = useFileStore((s) => s.archived)
  const restoreFile = useFileStore((s) => s.restoreFile)
  const loadFiles = useFileStore((s) => s.load)

  // Archived files live in Supabase Storage; refresh them when the sheet opens.
  useEffect(() => {
    loadFiles().then((error) => {
      if (error) console.error('Unable to load archived files:', error)
    })
  }, [loadFiles])
  const [loading, setLoading] = useState(true)
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null)

  // Fetch the archived list each time the sheet opens.
  useEffect(() => {
    let cancelled = false
    fetchArchived()
      .then((result) => {
        if (!cancelled) setChats(result)
      })
      .catch((error) => {
        console.error('Unable to load archived chats:', error)
        if (!cancelled) setMsg({ ok: false, text: 'Couldn’t load archived chats.' })
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [])

  const restore = async (chat: ArchivedChat) => {
    const ok = await unarchiveChat(chat.id)
    if (!ok) return setMsg({ ok: false, text: `Couldn’t unarchive ${chat.name}.` })
    setChats((all) => all.filter((c) => c.id !== chat.id))
    setMsg({ ok: true, text: `${chat.name} is back in your chats.` })
  }

  return (
    <Sheet title="Archived" onClose={onClose} centered={centered}>
      {msg && (
        <p className={msg.ok ? 'status-msg status-msg--ok' : 'status-msg status-msg--err'} role="status">
          {msg.text}
        </p>
      )}
      <p className="eyebrow archived__label">Chats</p>
      <ul className="contacts__list">
        {loading && <li className="muted">Loading archived chats…</li>}
        {!loading && chats.length === 0 && <li className="muted">No archived chats.</li>}
        {chats.map((c) => (
          <li key={c.id}>
            <SwipeRow direction="right" label="Unarchive" onSwipe={() => restore(c)}>
              <div
                className="contacts__row"
                onClick={() => {
                  onClose()
                  navigate(`/app/chat/${c.name}`)
                }}
              >
                <Avatar name={c.name} tint="indigo" size={36} src={c.avatarUrl} />
                <strong>{c.name}</strong>
              </div>
            </SwipeRow>
          </li>
        ))}
      </ul>

      <p className="eyebrow archived__label">Files</p>
      <ul className="contacts__list">
        {archivedFiles.length === 0 && <li className="muted">No archived files.</li>}
        {archivedFiles.map((f) => (
          <li key={f.name}>
            <SwipeRow
              direction="right"
              label="Restore"
              onSwipe={async () => {
                const error = await restoreFile(f.name)
                setMsg(error ? { ok: false, text: `Couldn’t restore ${f.name}: ${error}` } : { ok: true, text: `${f.name} is back in your shared files.` })
              }}
            >
              <div className="contacts__row">
                <span className="file-row__icon">
                  <Icon name="file" size={18} />
                </span>
                <strong>{f.name}</strong>
              </div>
            </SwipeRow>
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
