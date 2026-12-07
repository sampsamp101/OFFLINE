import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import { Icon } from '../../components/Icon'
import { SwipeRow } from '../../components/SwipeRow'
import { Switch } from '../../components/Switch'
import { useNotes } from '../../hooks/useNotes'
import { useFileStore } from '../../stores/useFileStore'
import { AppHeader } from './AppHeader'
import { useApp } from './context'

export function AwayPage() {
  const { offline, setOffline } = useApp()
  const { notes, loaded: notesLoaded, error: notesError, addNote: saveNote, removeNote } = useNotes()
  const [draft, setDraft] = useState('')
  const files = useFileStore((s) => s.files)
  const loaded = useFileStore((s) => s.loaded)
  const loadFiles = useFileStore((s) => s.load)
  const upload = useFileStore((s) => s.upload)
  const archiveFile = useFileStore((s) => s.archiveFile)

  const fileInputRef = useRef<HTMLInputElement>(null)
  const [uploading, setUploading] = useState(false)
  const [fileMsg, setFileMsg] = useState<{ ok: boolean; text: string } | null>(null)

  // Fetch the file lists from Supabase Storage when the page opens.
  useEffect(() => {
    loadFiles().then((error) => {
      if (error) setFileMsg({ ok: false, text: `Couldn’t load files: ${error}` })
    })
  }, [loadFiles])

  const onPick = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = '' // so picking the same file again still fires onChange
    if (!file) return
    setUploading(true)
    const error = await upload(file)
    setUploading(false)
    setFileMsg(error ? { ok: false, text: error } : { ok: true, text: `${file.name} uploaded!` })
  }

  const archive = async (name: string) => {
    const error = await archiveFile(name)
    if (error) setFileMsg({ ok: false, text: `Couldn’t archive ${name}: ${error}` })
  }

  const addNote = (e: FormEvent) => {
    e.preventDefault()
    const text = draft.trim()
    if (!text) return
    setDraft('')
    saveNote(text)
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
          {notesError && (
            <p className="status-msg status-msg--err" role="status">
              {notesError}
            </p>
          )}
          <ul className="note-list">
            {!notesLoaded && <li className="muted">Loading notes…</li>}
            {notesLoaded && notes.length === 0 && <li className="muted">No notes yet.</li>}
            {notes.map((n) => {
              const remove = () => removeNote(n.id)
              return (
                <li key={n.id}>
                  <SwipeRow direction="right" label="Delete" onSwipe={remove}>
                    <div className="note card">
                      <span>{n.text}</span>
                      <button type="button" className="icon-btn icon-btn--ghost" onClick={remove} aria-label={`Remove note: ${n.text}`}>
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
            <input id="note-input" className="field__input field__input--surface" placeholder="Add something to mention" maxLength={300} value={draft} onChange={(e) => setDraft(e.target.value)} />
            <button type="submit" className="btn btn--soft btn--sm">
              <Icon name="plus" size={16} /> Add
            </button>
          </form>
        </section>

        <section className="away-section">
          <h2>Shared files</h2>
          <p className="muted">People can get these from your AI while you’re away.</p>
          {fileMsg && (
            <p className={fileMsg.ok ? 'status-msg status-msg--ok' : 'status-msg status-msg--err'} role="status">
              {fileMsg.text}
            </p>
          )}
          <ul className="file-list">
            {!loaded && <li className="muted">Loading files…</li>}
            {loaded && files.length === 0 && <li className="muted">No shared files.</li>}
            {files.map((f) => (
              <li key={f.name}>
                <SwipeRow direction="right" label="Archive" onSwipe={() => archive(f.name)}>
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
            <input ref={fileInputRef} type="file" hidden onChange={onPick} />
            <button type="button" className="btn btn--primary btn--sm" disabled={uploading} onClick={() => fileInputRef.current?.click()}>
              <Icon name="upload" size={16} /> {uploading ? 'Uploading…' : 'Upload'}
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
