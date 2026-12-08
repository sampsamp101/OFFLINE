import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Avatar } from '../../components/Avatar'
import { ChatBubble } from '../../components/ChatBubble'
import { Icon } from '../../components/Icon'
import { CHAT_DATE,type Contact, type Message } from '../../data/mock'
import { AppHeader } from './AppHeader'
import { useApp } from './context'
import { supabase } from '../../lib/supabase'
import { joinChat } from '../../lib/chat'
import { usePresenceStore } from '../../stores/usePresenceStore'

export function ChatPage() {
  
  const { name } = useParams()
  const contact: Contact = {
    name: name ?? '',
    tint: 'indigo',
    online: false,
    presence: '',
    lastTime: '',
    preview: '',
    handledByAI: false,
    messages: [],
  }
  return <ChatThread key={name} contact={contact} />
}

interface MessageRow {
  id: string
  sender_id: string
  text: string
  created_at: string
  is_ai?: boolean
}

// Turn a database row into the shape ChatBubble draws.
function toMessage(row: MessageRow, myId: string): Message {
  return {
    id: row.id,
    // An AI reply sent for me shows on my side as "AI reply"; one sent for them stays on their side.
    kind: row.sender_id === myId ? (row.is_ai ? 'ai' : 'me') : 'them',
    ai: row.is_ai ?? false,
    text: row.text,
    time: new Date(row.created_at).toLocaleTimeString('en-GB', { hour12: false }),
  }
}

function ChatThread({ contact }: { contact: Contact }) {
  const navigate = useNavigate()
  const { offline, setOffline } = useApp()
  const [messages, setMessages] = useState<Message[]>(contact.messages)
  const [draft, setDraft] = useState('')
  // My id and the other person's id. null until they've been looked up.
  const [ids, setIds] = useState<{ me: string; them: string } | null>(null)
  // Is the other person connected? undefined until we know their id, so no dot is drawn.
  const isOnline = usePresenceStore((s) => (ids ? s.onlineIds.includes(ids.them) : undefined))
  // The live channel for this chat, kept so `send` can use it.
  const chatRef = useRef<ReturnType<typeof joinChat> | null>(null)
  // Load the saved conversation when the chat opens.
  useEffect(() => {
    let cancelled = false
    let dbChannel: ReturnType<typeof supabase.channel> | null = null

    const load = async () => {
      const { data: { session } } = await supabase.auth.getSession()
      if (!session) return
      const me = session.user.id

      const { data: profile, error: profileError } = await supabase.from('profiles').select('id').eq('username', contact.name).maybeSingle()
      if (profileError || !profile) return console.error('Unable to find user:', profileError?.message ?? contact.name)
      const them = profile.id

      // Rows I sent to them, or they sent to me, oldest first.
      const { data, error } = await supabase
        .from('messages')
        .select('id, sender_id, text, created_at, is_ai')
        .or(`and(sender_id.eq.${me},receiver_id.eq.${them}),and(sender_id.eq.${them},receiver_id.eq.${me})`)
        .order('created_at')
      if (error) return console.error('Unable to load messages:', error.message)
      if (cancelled) return

      setIds({ me, them })
      setMessages(data.map((row) => toMessage(row, me)))

      // Both people sort the same two ids, so both build the same channel name.
      const topic = `chat:${[me, them].sort().join(':')}`
      chatRef.current = joinChat(topic, (message) => {
        const incoming = toMessage({ id: message.id, sender_id: message.senderId, text: message.text, created_at: message.sentAt }, me)
        // Add it only if it isn't on screen already.
        setMessages((m) => (m.some((x) => x.id === incoming.id) ? m : [...m, incoming]))
      })

      // Messages the server writes (AI auto-replies) never go through the broadcast above,
      // so also listen for new rows sent to me by this contact.
      dbChannel = supabase
        .channel(`db-chat:${me}:${them}`)
        .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages', filter: `receiver_id=eq.${me}` }, ({ new: row }) => {
          const r = row as MessageRow & { receiver_id: string }
          if (r.sender_id !== them) return
          const incoming = toMessage(r, me)
          setMessages((m) => (m.some((x) => x.id === incoming.id) ? m : [...m, incoming]))
        })
        // AI replies the server sent for me (while I'm offline) to this contact.
        .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages', filter: `sender_id=eq.${me}` }, ({ new: row }) => {
          const r = row as MessageRow & { receiver_id: string }
          if (!r.is_ai || r.receiver_id !== them) return
          const incoming = toMessage(r, me)
          setMessages((m) => (m.some((x) => x.id === incoming.id) ? m : [...m, incoming]))
        })
        .subscribe()
    }
    load()
    // Leaving this chat: hang up the channels.
    return () => {
      cancelled = true
      chatRef.current?.leave()
      chatRef.current = null
      if (dbChannel) supabase.removeChannel(dbChannel)
    }
  }, [contact.name])

  const send = async (e: FormEvent) => {
    e.preventDefault()
    const text = draft.trim()
    if (!text || !ids) return
    setDraft('')

    // sender_id is filled in by the table (default auth.uid()).
    const { data, error } = await supabase
      .from('messages')
      .insert({ receiver_id: ids.them, text })
      .select('id, sender_id, text, created_at, is_ai')
      .single()
    if (error) {
      console.error('Unable to send message:', error.message)
      setDraft(text) // give the text back so it isn't lost
      return
    }
    setMessages((m) => [...m, toMessage(data, ids.me)])
    chatRef.current?.send({ id: data.id, text: data.text, senderId: data.sender_id, sentAt: data.created_at })
  }

  const goOnline = () => {
    setOffline(false)
    navigate('/app/catch-up')
  }

  return (
    <div className="app-page chat">

      <AppHeader
        lead={
          <Link to="/app" className="icon-btn icon-btn--flat chat__back" aria-label="Back to chats">
            <Icon name="back" size={18} />
          </Link>
        }
        title={
          <span className="chat__who">
            <Avatar name={contact.name} tint={contact.tint} size={38} online={isOnline} />
            <span>
              <strong>{contact.name}</strong>
              <span className="chat__presence muted">{isOnline !== undefined && (isOnline ? 'Online' : 'Offline')}</span>
            </span>
          </span>
        }
        actions={
          <button type="button" className="btn btn--soft btn--sm btn--pill" onClick={() => setMessages([])}>
            Clear
          </button>
        }
      />

      {offline && (
        <div className="offline-banner">
          <span>
            <strong>You’re offline.</strong> Your AI is replying for you.
          </span>
          <button type="button" className="btn btn--primary btn--sm btn--pill" onClick={goOnline}>
            Go online
          </button>
        </div>
      )}

      <div className="chat__thread" aria-live="polite">
        <span className="pill pill--card pill--sm chat__date">{CHAT_DATE}</span>
        {messages.map((m) => (
          <ChatBubble key={m.id} message={m} />
        ))}
        {messages.length === 0 && <p className="muted chat__empty">No messages yet. Say hi!</p>}
      </div>

      <form className="composer" onSubmit={send}>
        <button type="button" className="icon-btn icon-btn--ghost" aria-label="Attach a file">
          <Icon name="plus" size={20} />
        </button>
        <label className="sr-only" htmlFor="composer-input">
          Message {contact.name}
        </label>
        <input id="composer-input" className="composer__input" placeholder="Type a message" value={draft} onChange={(e) => setDraft(e.target.value)} />
        
        <button type="submit" className="composer__send" aria-label="Send" disabled={!draft.trim()} >
          <Icon name="send" size={18} />
        </button>

      </form>

    </div>
  )
}
