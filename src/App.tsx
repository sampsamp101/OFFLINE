import { Navigate, Route, Routes } from 'react-router-dom'
import { Landing } from './pages/Landing'
import { AppLayout } from './pages/app/AppLayout'
import { AwayPage } from './pages/app/AwayPage'
import { CatchUpPage } from './pages/app/CatchUpPage'
import { ChatPage } from './pages/app/ChatPage'
import { ChatsIndex } from './pages/app/ChatsIndex'
import { LoginPage } from './pages/auth/LoginPage'
import { SignUpPage } from './pages/auth/SignUpPage'

export default function App() {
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
