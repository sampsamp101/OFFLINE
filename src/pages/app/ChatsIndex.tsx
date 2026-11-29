import { Icon } from '../../components/Icon'
import { LogoMark } from '../../components/Logo'
import { useIsDesktop } from '../../hooks/useMediaQuery'
import { AppHeader } from './AppHeader'
import { ChatList } from './ChatList'
import { useApp } from './context'

export function ChatsIndex() {
  const isDesktop = useIsDesktop()
  const { openModal } = useApp()

  if (isDesktop) {
    return (
      <div className="empty-state">
        <span className="empty-state__icon">
          <Icon name="chat" size={28} />
        </span>
        <h2>Pick a chat</h2>
        <p className="muted">Choose a conversation on the left to see what you and your AI said.</p>
      </div>
    )
  }

  return (
    <div className="app-page">
      <AppHeader
        title={
          <span className="app-header__brand">
            <LogoMark size={28} /> Chats
          </span>
        }
        actions={
          <button type="button" className="icon-btn icon-btn--flat" onClick={() => openModal('settings')} aria-label="Settings">
            <Icon name="settings" size={18} />
          </button>
        }
      />
      <ChatList />
    </div>
  )
}
