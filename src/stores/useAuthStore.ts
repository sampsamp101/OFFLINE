import { create } from 'zustand';
import type { User } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';

interface AuthState {
    username: string;
    email: string;
    avatarUrl: string;
    /** Copy the fields we display from a Supabase user (or clear them on logout). */
    setUser: (user: User | null) => void;
    setAvatarUrl: (url: string) => void;
}

export const useAuthStore = create<AuthState>((set) => ({
    username: '',
    email: '',
    avatarUrl: '',
    setUser: (user) => {
        let avatarUrl = '';
        if (user) {
            const path = `${user.id}/avatar`;
            const { data } = supabase.storage.from('avatars').getPublicUrl(path);
            avatarUrl = data.publicUrl;
        }
        set({
            username: user?.user_metadata?.username ?? '',
            email: user?.email ?? '',
            avatarUrl,
        });
    },
    setAvatarUrl: (url) => set({ avatarUrl: url }),
}));
