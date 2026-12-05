import { NavLink } from 'react-router-dom'
import { Avatar } from '../../components/Avatar'
import { Icon } from '../../components/Icon'
import { archiveChat, useChatPreviews } from '../../hooks/useChatPreviews'
import { SwipeRow } from '../../components/SwipeRow'
import { useApp } from './context'

/** Today shows the time (13:22), older messages show the date (02/12). */
function shortTime(iso: string) {
  if (!iso) return ''
  const date = new Date(iso)
  return date.toDateString() === new Date().toDateString()
    ? date.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
    : date.toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit' })
}

export function ChatPreviewList({ query }: { query: string }) {
  const { previews, loading, failed } = useChatPreviews()
  const { openModal } = useApp()

  if (loading) return <p className="chat-list__empty muted">Loading chats…</p>
  if (failed) return <p className="chat-list__empty muted">Couldn’t load your chats. Refresh to try again.</p>

  if (previews.length === 0) {
    return (
      <div className="empty-state">
        <span className="empty-state__icon">
          <Icon name="chat" size={28} />
        </span>
        <h2>No chats yet</h2>
        <p className="muted">Add contacts to start chatting.</p>
        <button type="button" className="btn btn--primary btn--sm btn--pill" onClick={() => openModal('contacts')}>
          Add contacts
        </button>
      </div>
    )
  }

  const shown = previews.filter((p) => p.name.toLowerCase().includes(query.trim().toLowerCase()))

  return (
    <ul className="chat-list__items">
      {shown.map((p) => (
        <li key={p.id}>
          <SwipeRow direction="left" label="Archive" onSwipe={() => archiveChat(p.id)}>
          <NavLink to={`/app/chat/${p.name}`} className="chat-row">
            <Avatar name={p.name} tint="indigo" src={p.avatarUrl} />
            <span className="chat-row__text">
              <span className="chat-row__top">
                <strong>{p.name}</strong>
                <span className="chat-row__time muted">{shortTime(p.lastAt)}</span>
              </span>
              <span className="chat-row__preview muted">{p.lastText || 'Say hi!'}</span>
            </span>
          </NavLink>
          </SwipeRow>
        </li>
      ))}
      {shown.length === 0 && <li className="chat-list__empty muted">No chats match “{query}”.</li>}
    </ul>
  )
}
