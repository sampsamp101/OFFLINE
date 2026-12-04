import { useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { usePresenceStore } from '../stores/usePresenceStore'


export function usePresence() {
  useEffect(() => {
    let cancelled = false
    let channel: ReturnType<typeof supabase.channel> | null = null

    const join = async () => {
      const { data: { session } } = await supabase.auth.getSession()
      if (!session || cancelled) return

      // Everyone joins the same channel, and each entry is keyed by user id.
      const room = supabase.channel('online-users', {
        config: { private: true, presence: { key: session.user.id } },
      })
      channel = room

      room
        .on('presence', { event: 'sync' }, () => {
          usePresenceStore.getState().setOnlineIds(Object.keys(room.presenceState()))
        })
        .subscribe(async (status, err) => {
          console.log(`[presence] ${status}`, err ?? '')
          // My own connection is ready, so announce myself.
          if (status === 'SUBSCRIBED') await room.track({ online_at: new Date().toISOString() })
        })
    }
    join()

    return () => {
      cancelled = true
      if (channel) supabase.removeChannel(channel)
      usePresenceStore.getState().setOnlineIds([])
    }
  }, [])
}
