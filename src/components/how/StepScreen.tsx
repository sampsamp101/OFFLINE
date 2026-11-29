import { attachments, demoMenu as menu, feed, mentions, notes, offlineChat, onlineChat, paths } from './stepData'

// The demo screen shown inside the phone / browser mockups for each "How it works" step.

interface StepScreenProps {
  step: number
  wide?: boolean
}

export function StepScreen({ step, wide = false }: StepScreenProps) {
  const grid = wide ? 'demo-grid demo-grid--two' : 'demo-grid'

  if (step === 1 || (step === 2 && wide)) {
    return (
      <ul className={`demo-list ${step === 2 ? 'demo-list--dim' : ''}`}>
        {feed.map((f) => (
          <li key={f.text}>
            <span className="demo-avatar">{f.initial}</span>
            <span>
              {f.ai && <strong className="demo-accent">AI: </strong>}
              {f.text}
            </span>
          </li>
        ))}
      </ul>
    )
  }

  if (step === 2) {
    return (
      <div className="demo-card demo-menu">
        {menu.map((m) => (
          <span key={m} className={m === 'Settings' ? 'demo-menu__item demo-menu__item--active' : 'demo-menu__item'}>
            {m}
          </span>
        ))}
      </div>
    )
  }

  if (step === 3) {
    return (
      <div className={grid}>
        <div className="demo-stack">
          <span className="demo-pill">● Offline</span>
          <span className="demo-label">List of things to mention when offline</span>
          <ul className="demo-card demo-bullets">
            {notes.map((n) => (
              <li key={n}>{n}</li>
            ))}
          </ul>
        </div>
        <div className="demo-stack">
          <span className="demo-label">Attachments</span>
          <ul className="demo-card demo-plain">
            {attachments.map((a) => (
              <li key={a}>{a}</li>
            ))}
          </ul>
          <span className="demo-button">Upload</span>
        </div>
      </div>
    )
  }

  if (step === 4) {
    return (
      <div className={grid}>
        <div className="demo-stack">
          <span className="demo-label">Things to Mention</span>
          <ul className="demo-soft demo-plain">
            {mentions.map((m) => (
              <li key={m}>{m}</li>
            ))}
          </ul>
        </div>
        <div className="demo-stack">
          <span className="demo-label">Attachments</span>
          <ul className="demo-card demo-plain">
            {attachments.map((a) => (
              <li key={a}>{a}</li>
            ))}
          </ul>
        </div>
      </div>
    )
  }

  if (step === 5) {
    return (
      <div className="demo-stack">
        <span className="demo-label">Choose files to upload</span>
        <div className="demo-card demo-paths">
          {paths.map((p) => (
            <span key={p}>{p}</span>
          ))}
        </div>
        <div className="demo-row">
          <span className="demo-button demo-button--secondary">Select</span>
          <span className="demo-button">Upload</span>
        </div>
      </div>
    )
  }

  const lines = step === 6 ? offlineChat : onlineChat
  return (
    <div className="demo-chat">
      <span className="demo-pill demo-pill--center">{step === 6 ? 'You’re offline · AI is replying' : 'You’re back online'}</span>
      {lines.map((l) => (
        <div key={l.text} className={`demo-bubble demo-bubble--${l.who}`}>
          {l.who !== 'them' && <strong className="demo-bubble__label">{l.who === 'ai' ? 'AI · ' : 'YOU · '}</strong>}
          {l.text}
        </div>
      ))}
    </div>
  )
}
