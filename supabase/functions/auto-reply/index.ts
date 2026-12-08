// Offreply auto-reply (step 4: fixed text, no AI yet).
//
// Runs on the server whenever a row is added to `messages`
// (a Database Webhook calls this function with the new row).
// If the receiver has Offline mode on, it replies for them.

import { createClient } from 'npm:@supabase/supabase-js@2'

// Both values are provided to every Edge Function automatically.
// The service role key skips RLS: it only ever lives here, on the server.
const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!)

const FIXED_REPLY = 'I’m away right now. I’ll reply when I’m back.'
/** Don't reply again in the same chat within this many seconds (the "debounce"). */
const COOLDOWN_SECONDS = 30

Deno.serve(async (req) => {
  const payload = await req.json().catch(() => null)
  const id = payload?.record?.id
  if (!id) return new Response('no record', { status: 400 })

  // Don't trust the request body: anyone who finds this URL could send a fake one.
  // Read the real message from the database instead.
  const { data: msg, error } = await admin
    .from('messages')
    .select('id, sender_id, receiver_id, created_at, is_ai')
    .eq('id', id)
    .maybeSingle()
  if (error) return new Response(error.message, { status: 500 })
  if (!msg) return new Response('message not found', { status: 404 })

  // --- Orchestrator rules: every one must pass, or we stay quiet. ---

  // 1. Never reply to an AI message (stops two AIs talking forever).
  if (msg.is_ai) return skip('message is from an AI')

  // 2. Only fresh messages (protects against replaying old ones).
  if (Date.now() - new Date(msg.created_at).getTime() > 2 * 60 * 1000) return skip('message is old')

  // 3. The receiver must have Offline mode on.
  const { data: away } = await admin
    .from('away_settings')
    .select('offline')
    .eq('owner_id', msg.receiver_id)
    .maybeSingle()
  if (!away?.offline) return skip('receiver is online')

  // 4. Cooldown: no AI reply from the receiver in this chat in the last 30 seconds.
  const since = new Date(Date.now() - COOLDOWN_SECONDS * 1000).toISOString()
  const { data: recent } = await admin
    .from('messages')
    .select('id')
    .eq('sender_id', msg.receiver_id)
    .eq('receiver_id', msg.sender_id)
    .eq('is_ai', true)
    .gte('created_at', since)
    .limit(1)
  if (recent && recent.length > 0) return skip('replied recently')

  // --- Reply, as the receiver, marked as AI. ---
  const { error: insertError } = await admin.from('messages').insert({
    sender_id: msg.receiver_id,
    receiver_id: msg.sender_id,
    text: FIXED_REPLY,
    is_ai: true,
  })
  if (insertError) return new Response(insertError.message, { status: 500 })

  return new Response('replied', { status: 200 })
})

function skip(reason: string) {
  console.log(`skipped: ${reason}`)
  return new Response(`skipped: ${reason}`, { status: 200 })
}
