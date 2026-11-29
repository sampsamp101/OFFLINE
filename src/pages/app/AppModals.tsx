import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import profileUrl from '../../assets/profile.jpg'
import { Avatar } from '../../components/Avatar'
import { Icon } from '../../components/Icon'
import { Sheet } from '../../components/Sheet'
import { contacts as allContacts } from '../../data/mock'
import { useIsDesktop } from '../../hooks/useMediaQuery'
import { useApp } from './context'

/** Profile, settings, contacts and log-out dialogs for the app. */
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
  return (
    <Sheet title="Profile" onClose={onClose} centered={centered} hideTitle>
      <div className="profile">
        <img className="profile__photo" src={profileUrl} alt="" width={88} height={88} />
        <strong className="profile__name">Guest</strong>
        <dl className="profile__info">
          <div>
            <dt className="muted">Email</dt>
            <dd>Email not registered</dd>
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
  const [list, setList] = useState(['Tim', 'Maya'])
  const [name, setName] = useState('')
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null)

  const add = (e: FormEvent) => {
    e.preventDefault()
    const n = name.trim()
    if (!n) return setMsg({ ok: false, text: 'Type in user to add to your contact list!' })
    const match = allContacts.find((c) => c.name.toLowerCase() === n.toLowerCase())
    if (match && list.includes(match.name)) return setMsg({ ok: false, text: `${match.name} is already in your contact list!` })
    if (!match) return setMsg({ ok: false, text: 'The user is not registered!' })
    setList((l) => [...l, match.name])
    setMsg({ ok: true, text: `${match.name} was added to your contact list!` })
    setName('')
  }

  return (
    <Sheet title="Contacts" onClose={onClose} centered={centered}>
      <form className="contacts__add" onSubmit={add} noValidate>
        <label className="sr-only" htmlFor="contact-input">
          Username to add
        </label>
        <input id="contact-input" className="field__input field__input--card" placeholder="Add by username" value={name} onChange={(e) => setName(e.target.value)} />
        <button type="submit" className="btn btn--primary btn--sm">
          Add
        </button>
      </form>
      {msg && (
        <p className={msg.ok ? 'status-msg status-msg--ok' : 'status-msg status-msg--err'} role="status">
          {msg.text}
        </p>
      )}
      <ul className="contacts__list">
        {list.map((n) => {
          const c = allContacts.find((x) => x.name === n)
          return (
            <li key={n} className="contacts__row">
              {c && <Avatar name={c.name} tint={c.tint} size={36} online={c.online} />}
              <strong>{n}</strong>
              <span className="muted">{c?.presence}</span>
            </li>
          )
        })}
      </ul>
    </Sheet>
  )
}

function LogoutSheet({ centered, onClose }: SheetProps) {
  const navigate = useNavigate()
  return (
    <Sheet title="Log out?" onClose={onClose} centered={centered}>
      <p className="muted sheet__lead">Your AI will stop replying for you until you log back in.</p>
      <div className="logout__actions">
        <button type="button" className="btn btn--secondary btn--block" onClick={onClose}>
          Cancel
        </button>
        <button
          type="button"
          className="btn btn--primary btn--block"
          onClick={() => {
            onClose()
            navigate('/login')
          }}
        >
          Log out
        </button>
      </div>
    </Sheet>
  )
}
