import { useMemo, useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { BottomNav } from '../../components/BottomNav'
import { Icon } from '../../components/Icon'
import { Logo } from '../../components/Logo'
import { Switch } from '../../components/Switch'
import { useIsDesktop } from '../../hooks/useMediaQuery'
import { usePresence } from '../../hooks/usePresence'
import { useAwaySetting } from '../../hooks/useAwaySetting'
import { AppModals } from './AppModals'
import { ChatList } from './ChatList'
import { AppContext, type AppContextValue, type ModalName } from './context'

export function AppLayout() {
  usePresence()
  const isDesktop = useIsDesktop()
  const { pathname } = useLocation()
  const [offline, setOffline] = useAwaySetting()
  const [modal, setModal] = useState<ModalName | null>(null)
  const value = useMemo<AppContextValue>(
    () => ({ offline, setOffline, modal, openModal: setModal, closeModal: () => setModal(null) }),
    [offline, setOffline, modal],
  )

  const inChat = pathname.startsWith('/app/chat/')
  return (
    <AppContext.Provider value={value}>
      <div className={isDesktop ? 'app app--desktop' : 'app'}>
        {isDesktop && (
          <aside className="sidebar">
            <div className="sidebar__top">
              <Logo to="/app" size={30} />
            </div>
            <div className={offline ? 'status-card status-card--on' : 'status-card'}>
              <span>
                <strong>{offline ? 'You’re offline' : 'You’re online'}</strong>
                <span>{offline ? 'AI is replying for you' : 'Replies are up to you'}</span>
              </span>
              <Switch checked={offline} onChange={setOffline} label="Offline mode" onAccent={offline} />
            </div>
            <nav className="sidebar__nav" aria-label="Main">
              <NavLink to="/app" end className="sidebar__link">
                <Icon name="chat" size={18} /> Chats
              </NavLink>
              <NavLink to="/app/away" className="sidebar__link">
                <Icon name="moon" size={18} /> Offline mode
              </NavLink>
              <NavLink to="/app/catch-up" className="sidebar__link">
                <Icon name="check" size={18} /> Catch up
              </NavLink>
              <button type="button" className="sidebar__link" onClick={() => setModal('contacts')}>
                <Icon name="contacts" size={18} /> Contacts
              </button>
              <button type="button" className="sidebar__link" onClick={() => setModal('profile')}>
                <Icon name="profile" size={18} /> Profile
              </button>
              <button type="button" className="sidebar__link" onClick={() => setModal('archived')}>
                <Icon name="archive" size={18} /> Archived
              </button>
            </nav>
            <div className="sidebar__chats">
              <span className="eyebrow sidebar__label">Recent chats</span>
              <ChatList />
            </div>
          </aside>
        )}
        <main className="app__main">
          <Outlet />
        </main>
        {!isDesktop && !inChat && <BottomNav onContacts={() => setModal('contacts')} onProfile={() => setModal('profile')} />}
        <AppModals />
      </div>
    </AppContext.Provider>
  )
}
