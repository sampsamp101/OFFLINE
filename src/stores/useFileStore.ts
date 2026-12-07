import { create } from 'zustand';
import { supabase } from '../lib/supabase';
import type { SharedFile } from '../data/mock';

/**
 * Shared files, stored in the Supabase Storage bucket `shared-files`:
 *   <user id>/<file name>           shared
 *   <user id>/archived/<file name>  archived
 * Actions return an error message, or null when they worked.
 */
const BUCKET = 'shared-files';

interface FileState {
    /** Whose files these are, so one user's list is never shown to another. */
    ownerId: string | null;
    files: SharedFile[];
    archived: SharedFile[];
    loaded: boolean;
    /** Fetch both lists from Storage. */
    load: () => Promise<string | null>;
    upload: (file: File) => Promise<string | null>;
    /** Move a file from the shared list to Archived. */
    archiveFile: (name: string) => Promise<string | null>;
    /** Move a file from Archived back to the shared list. */
    restoreFile: (name: string) => Promise<string | null>;
    /** Forget everything (on logout or when a different user logs in). */
    clear: () => void;
}

async function myId() {
    const { data: { session } } = await supabase.auth.getSession();
    return session?.user.id ?? null;
}

/** Every uploaded file is shown to everyone for now. */
const toShared = (name: string): SharedFile => ({ name, audience: 'Everyone', tone: 'warm' });

/**
 * File names in one folder. Folders come back with id null, so skip those,
 * and hidden files like the dashboard's `.emptyFolderPlaceholder`.
 */
async function listNames(folder: string) {
    const { data, error } = await supabase.storage.from(BUCKET).list(folder, { sortBy: { column: 'name', order: 'asc' } });
    if (error) throw error;
    return data.filter((f) => f.id !== null && !f.name.startsWith('.')).map((f) => f.name);
}

export const useFileStore = create<FileState>((set, get) => ({
    ownerId: null,
    files: [],
    archived: [],
    loaded: false,

    load: async () => {
        const me = await myId();
        if (!me) {
            // Nothing to wait for: show the empty list instead of "Loading…" forever.
            set({ ownerId: null, files: [], archived: [], loaded: true });
            return 'You need to be logged in.';
        }
        try {
            const [shared, archived] = await Promise.all([listNames(me), listNames(`${me}/archived`)]);
            // The user may have logged out (or switched) while this was loading.
            if ((await myId()) !== me) return null;
            set({ ownerId: me, files: shared.map(toShared), archived: archived.map(toShared), loaded: true });
            return null;
        } catch (error) {
            // Stop showing "Loading…"; the page shows the error message instead.
            set({ loaded: true });
            return (error as Error).message;
        }
    },

    upload: async (file) => {
        const me = await myId();
        if (!me) return 'You need to be logged in.';
        const { files, archived } = get();
        if (files.some((f) => f.name === file.name)) return `${file.name} is already shared.`;
        // Same name in Archived would make archiving/restoring collide later.
        if (archived.some((f) => f.name === file.name)) return `${file.name} is in Archived. Restore it instead.`;
        const { error } = await supabase.storage
            .from(BUCKET)
            .upload(`${me}/${file.name}`, file, { contentType: file.type });
        if (error) return error.message;
        set((s) => ({ files: [...s.files, toShared(file.name)] }));
        return null;
    },

    archiveFile: async (name) => {
        const me = await myId();
        if (!me) return 'You need to be logged in.';
        const { error } = await supabase.storage.from(BUCKET).move(`${me}/${name}`, `${me}/archived/${name}`);
        if (error) return error.message;
        set((s) => ({
            files: s.files.filter((f) => f.name !== name),
            archived: [toShared(name), ...s.archived],
        }));
        return null;
    },

    restoreFile: async (name) => {
        const me = await myId();
        if (!me) return 'You need to be logged in.';
        const { error } = await supabase.storage.from(BUCKET).move(`${me}/archived/${name}`, `${me}/${name}`);
        if (error) return error.message;
        set((s) => ({
            archived: s.archived.filter((f) => f.name !== name),
            files: [...s.files, toShared(name)],
        }));
        return null;
    },

    clear: () => set({ ownerId: null, files: [], archived: [], loaded: false }),
}));
