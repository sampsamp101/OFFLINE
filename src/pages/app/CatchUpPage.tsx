import { Link } from 'react-router-dom'
import { Avatar } from '../../components/Avatar'
import { catchUpItems } from '../../data/mock'
import { AppHeader } from './AppHeader'

export function CatchUpPage() {
  const needsYou = catchUpItems.filter((c) => c.needsYou).length
  return (
    <div className="app-page">
      <AppHeader title="Catch up" />
      <div className="catch-up">
        <section className="catch-up__summary">
          <span className="pill pill--ok">Welcome back</span>
          <h2>
            {catchUpItems.length === 0
              ? 'Nothing to catch up on.'
              : `Your AI handled ${catchUpItems.length} chat${catchUpItems.length === 1 ? '' : 's'}. ${needsYou} need${needsYou === 1 ? 's' : ''} you.`}
          </h2>
        </section>
        <ul className="catch-up__list">
          {catchUpItems.map((item) => (
            <li key={item.name} className="catch-card card">
              <div className="catch-card__head">
                <Avatar name={item.name} tint={item.tint} size={40} />
                <strong>{item.name}</strong>
                <span className={`pill pill--sm ${item.needsYou ? 'pill--warm' : 'pill--soft'}`}>{item.tag}</span>
              </div>
              <p>
                <span className="muted">Asked: </span>
                {item.asked}
              </p>
              <p>
                <span className="muted">AI replied: </span>
                {item.replied}
              </p>
              <Link to={`/app/chat/${item.name.toLowerCase()}`} className="btn btn--soft btn--sm btn--pill catch-card__open">
                Open chat
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
