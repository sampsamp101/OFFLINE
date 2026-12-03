import { supabase } from './supabase'

export interface ChatMessage {
  id: string
  text: string
  senderId: string
  sentAt: string
}

export function joinChat(topic: string, onMessage: (message: ChatMessage) => void) {
  const channel = supabase.channel(topic, {
    // private: Supabase checks the RLS policies on realtime.messages before letting you join.
    // self: false: don't echo your own messages back (the UI already shows them).
    config: { private: true, broadcast: { self: false } },
  })

  // 1. Listen. Register before subscribing so no early message is missed.
  channel.on('broadcast', { event: 'message' }, ({ payload }) => {
    onMessage(payload as ChatMessage)
  })

  // 2. Join.
  channel.subscribe((status, err) => {
    console.log(`[chat] ${topic}: ${status}`, err ?? '')
  })

  return {
    // 3. Send.
    send: (message: ChatMessage) => channel.send({ type: 'broadcast', event: 'message', payload: message }),
    leave: () => supabase.removeChannel(channel),
  }
}

// Dev-only: exposes joinChat in the browser console for testing.
// Remove this (and the import in AppLayout.tsx) once the chat UI uses joinChat.
if (import.meta.env.DEV) {
  Object.assign(window, { joinChat })
}
