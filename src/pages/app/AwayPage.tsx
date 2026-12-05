import { useState, type FormEvent } from 'react'
import { Icon } from '../../components/Icon'
import { SwipeRow } from '../../components/SwipeRow'
import { Switch } from '../../components/Switch'
import { initialNotes } from '../../data/mock'
import { useFileStore } from '../../stores/useFileStore'
import { AppHeader } from './AppHeader'
import { useApp } from './context'

export function AwayPage() {
  const { offline, setOffline } = useApp()
  const [notes, setNotes] = useState(initialNotes)
  const [draft, setDraft] = useState('')
  const files = useFileStore((s) => s.files)
  const archiveFile = useFileStore((s) => s.archiveFile)

  const addNote = (e: FormEvent) => {
    e.preventDefault()
    const text = draft.trim()
    if (!text) return
    setNotes((n) => [...n, text])
    setDraft('')
  }

  return (
    <div className="app-page">
      <AppHeader title="Offline mode" />
      <div className="away">
        <section className={offline ? 'away-status away-status--on' : 'away-status'}>
          <div>
            <strong>{offline ? 'You’re offline' : 'You’re online'}</strong>
            <span>{offline ? 'Your AI is replying to everyone for you.' : 'Turn on to let your AI reply while you’re away.'}</span>
          </div>
          <Switch checked={offline} onChange={setOffline} label="Offline mode" onAccent={offline} />
        </section>

        <section className="away-section">
          <h2>Things to mention</h2>
          <p className="muted">Your AI uses these notes when people message you.</p>
          <ul className="note-list">
            {notes.map((n, i) => {
              const remove = () => setNotes((all) => all.filter((_, j) => j !== i))
              return (
                <li key={`${n}-${i}`}>
                  <SwipeRow direction="right" label="Delete" onSwipe={remove}>
                    <div className="note card">
                      <span>{n}</span>
                      <button type="button" className="icon-btn icon-btn--ghost" onClick={remove} aria-label={`Remove note: ${n}`}>
                        <Icon name="close" size={16} />
                      </button>
                    </div>
                  </SwipeRow>
                </li>
              )
            })}
          </ul>
          <form className="note-add" onSubmit={addNote}>
            <label className="sr-only" htmlFor="note-input">
              New note
            </label>
            <input id="note-input" className="field__input field__input--surface" placeholder="Add something to mention" value={draft} onChange={(e) => setDraft(e.target.value)} />
            <button type="submit" className="btn btn--soft btn--sm">
              <Icon name="plus" size={16} /> Add
            </button>
          </form>
        </section>

        <section className="away-section">
          <h2>Shared files</h2>
          <p className="muted">People can get these from your AI while you’re away.</p>
          <ul className="file-list">
            {files.length === 0 && <li className="muted">No shared files.</li>}
            {files.map((f) => (
              <li key={f.name}>
                <SwipeRow direction="right" label="Archive" onSwipe={() => archiveFile(f.name)}>
                  <div className="file-row card">
                    <span className="file-row__icon">
                      <Icon name="file" size={18} />
                    </span>
                    <strong>{f.name}</strong>
                    <span className={`pill pill--sm pill--${f.tone}`}>{f.audience}</span>
                  </div>
                </SwipeRow>
              </li>
            ))}
          </ul>
          <div className="away-actions">
            <button type="button" className="btn btn--primary btn--sm">
              <Icon name="upload" size={16} /> Upload
            </button>
            <button type="button" className="btn btn--secondary btn--sm">
              Schedule
            </button>
          </div>
        </section>
      </div>
    </div>
  )
}
