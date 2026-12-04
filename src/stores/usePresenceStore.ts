import { create } from 'zustand';


interface PresenceState {
    onlineIds: string[];
    setOnlineIds: (ids: string[]) => void;
}

export const usePresenceStore = create<PresenceState>((set) => ({
    onlineIds: [],
    setOnlineIds: (onlineIds) => set({ onlineIds }),
}));
