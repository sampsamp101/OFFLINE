# Offreply — Progress Notes

_Last updated: 2026-12-01_

## Where I left off

Designing the **`profiles` table** so users can find each other by username.
Next: decide the two open questions below, then write and run the SQL in Supabase **SQL Editor**.

## Done so far

- Renamed the app from "Offline" to **Offreply**.
- Removed fake data: mock contacts and messages, catch-up entries.
  - Still fake: notes/files on the Offline mode page, "How it works" steps on the landing page.
- Settings icon changed from a sun to a gear.
- Deployed to **Vercel** (root folder = project root; only the two `VITE_SUPABASE_...` variables added).
- Realtime authorization: two policies on `realtime.messages` (checked in SQL Editor):
  - `authenticated_users_can_receive` (SELECT)
  - `authenticated_users_can_send` (INSERT)
- `src/lib/chat.ts`: `joinChat(topic, onMessage)` returns `{ send, leave }`.
  - **Tested and working** between two logged-in browser windows (normal + incognito) through the console.

## `profiles` table — created 2026-12-02

RLS is on, with 3 policies (checked):
- SELECT: any `authenticated` user (`true`), so friend search works
- INSERT: `with_check (auth.uid() = id)`, so you can only create your own row
- UPDATE: `using (auth.uid() = id)`, so you can only edit your own row
- No DELETE policy: rows are only removed when the account is deleted (cascade)
- GRANT: `grant select, insert, update on public.profiles to authenticated;`
  - **Lesson:** in this project, new tables do NOT automatically grant SELECT/INSERT/UPDATE to `authenticated`. Without the grant you get `403 permission denied for table`, even with correct RLS policies. Every new table needs both a **GRANT** and **RLS policies**.

Rows are created automatically by the trigger `on_auth_user_created`, which runs the function `public.handle_new_user()`. It copies `id` and the `username` sent at sign-up. Tested 2026-12-02 and working.
- Caveat: a taken or invalid username makes sign-up fail with a vague "Database error saving new user". Improve the form's checks and messages.

### Design

| Column | Type | Rules | Why |
|---|---|---|---|
| `id` | `uuid` | primary key, references `auth.users(id)`, deleted when the user is deleted | Links the profile to the login |
| `username` | `text` | unique, required, 3–20 characters | What friends search for |
| `display_name` | `text` | optional | Friendly name shown in chats |
| `avatar_url` | `text` | optional | Picture from the `avatars` storage |
| `created_at` | `timestamptz` | defaults to now | When it was made |

- No email or password column: those stay private in Supabase's `auth.users`.
- Online status comes from Realtime **Presence**, not a column.

### Open decisions

1. **RLS:** who can read profiles (any logged-in user?) and who can edit one (only the owner?).
2. **When is a profile created?** Add a username field to the sign-up form, or let users pick one after signing up?

## Roadmap

1. **Profiles** ← next
2. **Friends** table, so adding a contact is saved
3. **Chat screen:** each chat joins its own channel, Send uses `chat.send`, incoming messages show as bubbles
4. **Save messages** in a `messages` table, so offline users still receive them
5. Presence (who's online), then the AI auto-reply

## Known issues / to-dos

- **Rotate keys** (they were visible in a screenshot): Resend API key and Supabase secret key.
- `chat.ts`: calling `joinChat` twice with the same name reuses the channel, so you get duplicate listeners. React StrictMode will trigger this when it's connected to `ChatPage`. Fix it in step 3.
- `chat.ts`: `senderId` comes from the sender and can be faked. Fill it from the logged-in session instead.
- Realtime policies let **any** logged-in user join **any** channel. Tighten them using the channel name and the user ID.
- Remove the temporary dev console hook in `chat.ts` and the `import '../../lib/chat'` line in `AppLayout.tsx` once the chat screen uses `joinChat`.
- Sign-up emails only reach strangers with your own domain + Resend + Supabase custom SMTP. For testing, turn off "Confirm email" or add Google sign-in.
