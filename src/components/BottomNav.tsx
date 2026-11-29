import { NavLink } from 'react-router-dom'
import { Icon } from './Icon'

interface BottomNavProps {
  onContacts: () => void
  onProfile: () => void
}

export function BottomNav({ onContacts, onProfile }: BottomNavProps) {
  return (
    <nav className="bottom-nav" aria-label="Main">
      <NavLink to="/app" end className="bottom-nav__item">
        <span className="bottom-nav__icon">
          <Icon name="chat" />
        </span>
        Chats
      </NavLink>
      <NavLink to="/app/away" className="bottom-nav__item">
        <span className="bottom-nav__icon">
          <Icon name="moon" />
        </span>
        Offline mode
      </NavLink>
      <button type="button" className="bottom-nav__item" onClick={onContacts}>
        <span className="bottom-nav__icon">
          <Icon name="contacts" />
        </span>
        Contacts
      </button>
      <button type="button" className="bottom-nav__item" onClick={onProfile}>
        <span className="bottom-nav__icon">
          <Icon name="profile" />
        </span>
        Profile
      </button>
    </nav>
  )
}
