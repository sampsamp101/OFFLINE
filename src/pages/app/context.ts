import { createContext, useContext } from 'react'

export type ModalName = 'profile' | 'settings' | 'contacts' | 'archived' | 'logout'

export interface AppContextValue {
  offline: boolean
  setOffline: (next: boolean) => void
  modal: ModalName | null
  openModal: (name: ModalName) => void
  closeModal: () => void
}

export const AppContext = createContext<AppContextValue | null>(null)

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used inside AppLayout')
  return ctx
}
