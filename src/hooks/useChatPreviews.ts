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

  const { data: rows, error } = await supabase
    .from('contacts')
    .select('contact:profiles!contact_id(id, username)')
    .eq('owner_id', me)
    .order('created_at')
  if (error) throw error
  const friends = rows.map((row) => row.contact as unknown as { id: string; username: string })

  const previews = await Promise.all(
    friends.map(async (friend) => {
      const { data, error } = await supabase
        .from('messages')
        .select('text, created_at')
        .or(`and(sender_id.eq.${me},receiver_id.eq.${friend.id}),and(sender_id.eq.${friend.id},receiver_id.eq.${me})`)
        .order('created_at', { ascending: false }) // newest first
        .limit(1)
      if (error) throw error

      return {
        id: friend.id,
        name: friend.username,

        avatarUrl: supabase.storage.from('avatars').getPublicUrl(`${friend.id}/avatar`).data.publicUrl,
        lastText: data[0]?.text ?? '',
        lastAt: data[0]?.created_at ?? '',
      }
    }),
  )

  return previews.sort((a, b) => b.lastAt.localeCompare(a.lastAt))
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

    return () => {
      cancelled = true
      supabase.removeChannel(channel)
    }
  }, [contactCount])

  return { previews, loading, failed }
}
