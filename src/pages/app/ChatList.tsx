import { useState } from 'react'
import { NavLink } from 'react-router-dom'
import { Avatar } from '../../components/Avatar'
import { Icon } from '../../components/Icon'
import { contacts } from '../../data/mock'

export function ChatList() {
  const [query, setQuery] = useState('')
  const shown = contacts.filter((c) => c.name.toLowerCase().includes(query.trim().toLowerCase()))
  const aiCount = contacts.filter((c) => c.handledByAI).length

  return (
    <div className="chat-list">
      <label className="search">
        <Icon name="search" size={18} />
        <span className="sr-only">Search chats</span>
        <input type="search" placeholder="Search chats" value={query} onChange={(e) => setQuery(e.target.value)} />
      </label>
      <span className="chat-list__meta muted">
        <Icon name="sparkle" size={14} /> {aiCount} handled by AI
      </span>
      <ul className="chat-list__items">
        {shown.map((c) => (
          <li key={c.name}>
            <NavLink to={`/app/chat/${c.name.toLowerCase()}`} className="chat-row">
              <Avatar name={c.name} tint={c.tint} online={c.online} />
              <span className="chat-row__text">
                <span className="chat-row__top">
                  <strong>{c.name}</strong>
                  <span className="chat-row__time muted">{c.lastTime}</span>
                </span>
                <span className="chat-row__preview muted">
                  {c.handledByAI && <span className="chat-row__ai">✦ AI</span>}
                  {c.preview}
                </span>
              </span>
            </NavLink>
          </li>
        ))}
        {contacts.length === 0 && <li className="chat-list__empty muted">No chats yet.</li>}
        {contacts.length > 0 && shown.length === 0 && <li className="chat-list__empty muted">No chats match “{query}”.</li>}
      </ul>
    </div>
  )
}
