import { create } from 'zustand';

/**
 * In-memory cache of the logged-in user's contacts (usernames).
 * Supabase's `contacts` table is the source of truth; this copy lets the
 * Contacts sheet show the list instantly when it reopens.
 */
interface ContactState {
    /** Whose contacts these are, so we never show one user's list to another. */
    ownerId: string | null;
    contacts: string[];
    /** True once the list has been fetched from Supabase at least once. */
    loaded: boolean;
    /** Replace the whole list (after loading from Supabase). */
    setContacts: (ownerId: string, contacts: string[]) => void;
    /** Add one contact (after it was saved to Supabase). */
    addContact: (username: string) => void;
    /** Remove one contact (after it was deleted in Supabase). */
    removeContact: (username: string) => void;
    /** Forget everything (on logout or when a different user logs in). */
    clear: () => void;
}
export const useContactStore = create<ContactState>((set) => ({
    ownerId: null,
    contacts: [],
    loaded: false,
    setContacts: (ownerId, contacts) => set({ ownerId, contacts, loaded: true }),
    addContact: (username) =>
        set((s) => (s.contacts.includes(username) ? s : { contacts: [...s.contacts, username] })),
    removeContact: (username) => set((s) => ({ contacts: s.contacts.filter((c) => c !== username) })),
    clear: () => set({ ownerId: null, contacts: [], loaded: false }),
}));
