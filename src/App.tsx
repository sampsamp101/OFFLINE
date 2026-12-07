import { useEffect } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { supabase } from './lib/supabase'
import { useAuthStore } from './stores/useAuthStore'
import { useContactStore } from './stores/useContactStore'
import { useFileStore } from './stores/useFileStore'
import { Landing } from './pages/Landing'
import { AppLayout } from './pages/app/AppLayout'
import { AwayPage } from './pages/app/AwayPage'
import { CatchUpPage } from './pages/app/CatchUpPage'
import { ChatPage } from './pages/app/ChatPage'
import { ChatsIndex } from './pages/app/ChatsIndex'
import { LoginPage } from './pages/auth/LoginPage'
import { SignUpPage } from './pages/auth/SignUpPage'

export default function App() {
  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      const user = session?.user ?? null
      useAuthStore.getState().setUser(user)
      // Logged out, or a different user logged in: forget the previous user's contacts.
      if (useContactStore.getState().ownerId !== (user?.id ?? null)) useContactStore.getState().clear()
      // Same for shared files.
      if (useFileStore.getState().ownerId !== (user?.id ?? null)) useFileStore.getState().clear()
    })
    return () => data.subscription.unsubscribe()
  }, [])

  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/signup" element={<SignUpPage />} />
      <Route path="/app" element={<AppLayout />}>
        <Route index element={<ChatsIndex />} />
        <Route path="chat/:name" element={<ChatPage />} />
        <Route path="away" element={<AwayPage />} />
        <Route path="catch-up" element={<CatchUpPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
