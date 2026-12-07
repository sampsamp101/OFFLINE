import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

/**
 * The Offline mode switch, saved in the `away_settings` table
 * so the server (the AI reply function) can see when I'm away.
 */
export function useAwaySetting() {
  const [offline, setOfflineState] = useState(false)

  // Load my saved setting once. No row yet = never turned on = online.
  useEffect(() => {
    let cancelled = false
    const load = async () => {
      const { data: { session } } = await supabase.auth.getSession()
      if (!session) return
      const { data, error } = await supabase
        .from('away_settings')
        .select('offline')
        .eq('owner_id', session.user.id)
        .maybeSingle()
      if (error) return console.error('Unable to load Offline mode:', error.message)
      if (!cancelled && data) setOfflineState(data.offline)
    }
    load()
    return () => {
      cancelled = true
    }
  }, [])

  const setOffline = useCallback(async (next: boolean) => {
    setOfflineState(next) // flip the switch right away, save in the background
    const { data: { session } } = await supabase.auth.getSession()
    if (!session) return setOfflineState(!next)
    // upsert = insert my row the first time, update it after that
    const { error } = await supabase
      .from('away_settings')
      .upsert({ owner_id: session.user.id, offline: next, updated_at: new Date().toISOString() })
    if (error) {
      console.error('Unable to save Offline mode:', error.message)
      setOfflineState(!next) // saving failed: put the switch back
    }
  }, [])

  return [offline, setOffline] as const
}
