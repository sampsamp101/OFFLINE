import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

export interface Note {
  id: string
  text: string
}

/** My "Things to mention" notes, saved in the `notes` table so the AI can read them. */
export function useNotes() {
  const [notes, setNotes] = useState<Note[]>([])
  const [loaded, setLoaded] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false
    const load = async () => {
      const { data: { session } } = await supabase.auth.getSession()
      if (!session) return setLoaded(true)
      const { data, error } = await supabase
        .from('notes')
        .select('id, text')
        .eq('owner_id', session.user.id)
        .order('created_at')
      if (cancelled) return
      if (error) setError(`Couldn’t load notes: ${error.message}`)
      else setNotes(data)
      setLoaded(true)
    }
    load()
    return () => {
      cancelled = true
    }
  }, [])

  const addNote = useCallback(async (text: string) => {
    const { data: { session } } = await supabase.auth.getSession()
    if (!session) return setError('You need to be logged in.')
    // .select() returns the saved row, so we get its real id.
    const { data, error } = await supabase
      .from('notes')
      .insert({ owner_id: session.user.id, text })
      .select('id, text')
      .single()
    if (error) return setError(`Couldn’t save note: ${error.message}`)
    setError('')
    setNotes((all) => [...all, data])
  }, [])

  const removeNote = useCallback(async (id: string) => {
    const { error, count } = await supabase.from('notes').delete({ count: 'exact' }).eq('id', id)
    // RLS blocks deletes silently (0 rows), so treat that as a failure too.
    if (error || count === 0) return setError(`Couldn’t delete note${error ? `: ${error.message}` : '.'}`)
    setError('')
    setNotes((all) => all.filter((n) => n.id !== id))
  }, [])

  return { notes, loaded, error, addNote, removeNote }
}
