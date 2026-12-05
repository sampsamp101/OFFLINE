import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { useContactStore } from '../stores/useContactStore'

export interface ChatPreview {
  id: string
  name: string
  avatarUrl: string
  lastText: string
  lastAt: string
}

async function fetchPreviews(): Promise<ChatPreview[]> {
  const { data: { session } } = await supabase.auth.getSession()
  if (!session) return []
  const me = session.user.id

  // 1. Every message I sent or received, newest first.
  const { data: messages, error: messagesError } = await supabase
    .from('messages')
    .select('sender_id, receiver_id, text, created_at')
    .or(`sender_id.eq.${me},receiver_id.eq.${me}`)
    .order('created_at', { ascending: false })
  if (messagesError) throw messagesError

  // 2. Keep the newest message per person. The "other person" is whichever id isn't mine.
  const latest = new Map<string, { text: string; created_at: string }>()
  for (const m of messages) {
    const other = m.sender_id === me ? m.receiver_id : m.sender_id
    if (!latest.has(other)) latest.set(other, m) // rows are newest first, so the first one wins
  }

  // 3. Contacts I haven't talked to yet still get a row (with no last message).
  const { data: contactRows, error: contactsError } = await supabase
    .from('contacts')
    .select('contact_id')
    .eq('owner_id', me)
  if (contactsError) throw contactsError
  const ids = new Set([...latest.keys(), ...contactRows.map((r) => r.contact_id as string)])
  if (ids.size === 0) return []

  // 4. Chats I archived. One stays hidden until a newer message arrives.
  const { data: archivedRows, error: archivedError } = await supabase
    .from('archived_chats')
    .select('other_id, archived_at')
    .eq('owner_id', me)
  if (archivedError) throw archivedError
  for (const a of archivedRows) {
    const last = latest.get(a.other_id)
    if (!last || new Date(last.created_at) <= new Date(a.archived_at)) ids.delete(a.other_id)
  }
  if (ids.size === 0) return []

  // 5. Look up everyone's username in one query.
  const { data: profiles, error: profilesError } = await supabase
    .from('profiles')
    .select('id, username')
    .in('id', [...ids])
  if (profilesError) throw profilesError

  const previews = profiles.map((p) => ({
    id: p.id,
    name: p.username,
    avatarUrl: supabase.storage.from('avatars').getPublicUrl(`${p.id}/avatar`).data.publicUrl,
    lastText: latest.get(p.id)?.text ?? '',
    lastAt: latest.get(p.id)?.created_at ?? '',
  }))

  return previews.sort((a, b) => b.lastAt.localeCompare(a.lastAt))
}

/** Lets every open chat list know it should fetch again. */
const CHATS_CHANGED = 'chats:changed'

/** Hide my chat with this person (kept in the database; only hidden for me). */
export async function archiveChat(otherId: string) {
  const { data: { session } } = await supabase.auth.getSession()
  if (!session) return
  const { error } = await supabase
    .from('archived_chats')
    .upsert({ owner_id: session.user.id, other_id: otherId, archived_at: new Date().toISOString() })
  if (error) return console.error('Unable to archive chat:', error.message)
  window.dispatchEvent(new Event(CHATS_CHANGED))
}

export interface ArchivedChat {
  id: string
  name: string
  avatarUrl: string
  archivedAt: string
}

/** Chats I archived that are still hidden (no newer message since archiving). */
export async function fetchArchived(): Promise<ArchivedChat[]> {
  const { data: { session } } = await supabase.auth.getSession()
  if (!session) return []
  const me = session.user.id

  // 1. My archive rows.
  const { data: archivedRows, error: archivedError } = await supabase
    .from('archived_chats')
    .select('other_id, archived_at')
    .eq('owner_id', me)
  if (archivedError) throw archivedError
  if (archivedRows.length === 0) return []
  const ids = archivedRows.map((a) => a.other_id as string)

  // 2. Newest message per person, to drop chats that came back to the inbox.
  const { data: messages, error: messagesError } = await supabase
    .from('messages')
    .select('sender_id, receiver_id, created_at')
    .or(`sender_id.eq.${me},receiver_id.eq.${me}`)
    .order('created_at', { ascending: false })
  if (messagesError) throw messagesError
  const latest = new Map<string, string>()
  for (const m of messages) {
    const other = m.sender_id === me ? m.receiver_id : m.sender_id
    if (!latest.has(other)) latest.set(other, m.created_at)
  }
  const stillHidden = archivedRows.filter((a) => {
    const last = latest.get(a.other_id)
    return !last || new Date(last) <= new Date(a.archived_at)
  })
  if (stillHidden.length === 0) return []

  // 3. other_id points at auth.users, not profiles, so look the names up separately.
  const { data: profiles, error: profilesError } = await supabase
    .from('profiles')
    .select('id, username')
    .in('id', ids)
  if (profilesError) throw profilesError
  const names = new Map(profiles.map((p) => [p.id as string, p.username as string]))

  return stillHidden
    .filter((a) => names.has(a.other_id))
    .map((a) => ({
      id: a.other_id,
      name: names.get(a.other_id)!,
      avatarUrl: supabase.storage.from('avatars').getPublicUrl(`${a.other_id}/avatar`).data.publicUrl,
      archivedAt: a.archived_at,
    }))
    .sort((a, b) => b.archivedAt.localeCompare(a.archivedAt))
}

/** Put an archived chat back in my inbox. */
export async function unarchiveChat(otherId: string) {
  const { data: { session } } = await supabase.auth.getSession()
  if (!session) return false
  const { error, count } = await supabase
    .from('archived_chats')
    .delete({ count: 'exact' })
    .eq('owner_id', session.user.id)
    .eq('other_id', otherId)
  if (error) {
    console.error('Unable to unarchive chat:', error.message)
    return false
  }
  // RLS blocks deletes silently (0 rows), so treat that as a failure too.
  if (count === 0) return false
  window.dispatchEvent(new Event(CHATS_CHANGED))
  return true
}

export function useChatPreviews() {
  const [previews, setPreviews] = useState<ChatPreview[]>([])
  const [loading, setLoading] = useState(true)
  const [failed, setFailed] = useState(false)
  // Only used to know when to fetch again: it changes when a contact is added.
  const contactCount = useContactStore((s) => s.contacts.length)

  useEffect(() => {
    let cancelled = false
    let latest = 0 // which fetch is the newest

    const load = async () => {
      const run = ++latest
      // A reply is stale if the list closed, or a newer fetch has started since.
      const stale = () => cancelled || run !== latest
      try {
        const result = await fetchPreviews()
        if (stale()) return
        setPreviews(result)
        setFailed(false)
      } catch (error) {
        console.error('Unable to load chats:', error)
        if (!stale()) setFailed(true)
      } finally {
        if (!stale()) setLoading(false)
      }
    }
    load()

    // Live updates: fetch again whenever a message row is added (sent or received).
    // Needs `messages` in the supabase_realtime publication. The name is unique so
    // that two lists (sidebar and page) don't share one channel.
    const channel = supabase
      .channel(`inbox:${crypto.randomUUID()}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages' }, () => {
        load()
      })
      .subscribe((status, err) => {
        console.log(`[inbox] ${status}`, err ?? '')
      })

    // Fetch again after an archive (archiving doesn't add a message, so realtime won't fire).
    window.addEventListener(CHATS_CHANGED, load)

    return () => {
      cancelled = true
      window.removeEventListener(CHATS_CHANGED, load)
      supabase.removeChannel(channel)
    }
  }, [contactCount])

  return { previews, loading, failed }
}
