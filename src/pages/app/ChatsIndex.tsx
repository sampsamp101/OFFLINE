import { Icon } from '../../components/Icon'
import { LogoMark } from '../../components/Logo'
import { AppHeader } from './AppHeader'
import { ChatList } from './ChatList'
import { useApp } from './context'

export function ChatsIndex() {
  const { openModal } = useApp()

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
