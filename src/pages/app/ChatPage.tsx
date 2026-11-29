import { useState, type FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Avatar } from '../../components/Avatar'
import { ChatBubble } from '../../components/ChatBubble'
import { Icon } from '../../components/Icon'
import { CHAT_DATE, findContact, type Contact, type Message } from '../../data/mock'
import { AppHeader } from './AppHeader'
import { useApp } from './context'

export function ChatPage() {
  const { name } = useParams()
  const contact = findContact(name)
  if (!contact) {
    return (
      <div className="empty-state">
        <h2>Chat not found</h2>
        <Link to="/app" className="btn btn--primary btn--sm btn--pill">
          Back to chats
        </Link>
      </div>
    )
  }
  // key resets the thread state when switching between chats
  return <ChatThread key={contact.name} contact={contact} />
}

function now() {
  return new Date().toLocaleTimeString('en-GB', { hour12: false })
}

function ChatThread({ contact }: { contact: Contact }) {
  const navigate = useNavigate()
  const { offline, setOffline } = useApp()
  const [messages, setMessages] = useState<Message[]>(contact.messages)
  const [draft, setDraft] = useState('')

  const send = (e: FormEvent) => {
    e.preventDefault()
    const text = draft.trim()
    if (!text) return
    setMessages((m) => [...m, { id: crypto.randomUUID(), kind: 'me', text, time: now() }])
    setDraft('')
  }

  const goOnline = () => {
    setOffline(false)
    navigate('/app/catch-up')
  }

  return (
    <div className="app-page chat">
      <AppHeader
        lead={
          <Link to="/app" className="icon-btn icon-btn--flat chat__back" aria-label="Back to chats">
            <Icon name="back" size={18} />
          </Link>
        }
        title={
          <span className="chat__who">
            <Avatar name={contact.name} tint={contact.tint} size={38} online={contact.online} />
            <span>
              <strong>{contact.name}</strong>
              <span className="chat__presence muted">{contact.presence}</span>
            </span>
          </span>
        }
        actions={
          <button type="button" className="btn btn--soft btn--sm btn--pill" onClick={() => setMessages([])}>
            Clear
          </button>
        }
      />

      {offline && (
        <div className="offline-banner">
          <span>
            <strong>You’re offline.</strong> Your AI is replying for you.
          </span>
          <button type="button" className="btn btn--primary btn--sm btn--pill" onClick={goOnline}>
            Go online
          </button>
        </div>
      )}

      <div className="chat__thread" aria-live="polite">
        <span className="pill pill--card pill--sm chat__date">{CHAT_DATE}</span>
        {messages.map((m) => (
          <ChatBubble key={m.id} message={m} />
        ))}
        {messages.length === 0 && <p className="muted chat__empty">No messages yet. Say hi!</p>}
      </div>

      <form className="composer" onSubmit={send}>
        <button type="button" className="icon-btn icon-btn--ghost" aria-label="Attach a file">
          <Icon name="plus" size={20} />
        </button>
        <label className="sr-only" htmlFor="composer-input">
          Message {contact.name}
        </label>
        <input id="composer-input" className="composer__input" placeholder="Type a message" value={draft} onChange={(e) => setDraft(e.target.value)} />
        <button type="submit" className="composer__send" aria-label="Send" disabled={!draft.trim()}>
          <Icon name="send" size={18} />
        </button>
      </form>
    </div>
  )
}
