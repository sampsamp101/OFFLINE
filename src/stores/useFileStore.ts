import { create } from 'zustand';
import { sharedFiles, type SharedFile } from '../data/mock';

/**
 * Shared files and the ones moved to Archived.
 * In memory only (starts from the mock list): a page refresh resets it.
 */
interface FileState {
    files: SharedFile[];
    archived: SharedFile[];
    /** Move a file from the shared list to Archived. */
    archiveFile: (name: string) => void;
    /** Move a file from Archived back to the shared list. */
    restoreFile: (name: string) => void;
}

export const useFileStore = create<FileState>((set) => ({
    files: sharedFiles,
    archived: [],
    archiveFile: (name) =>
        set((s) => {
            const file = s.files.find((f) => f.name === name);
            if (!file) return s;
            return { files: s.files.filter((f) => f.name !== name), archived: [file, ...s.archived] };
        }),
    restoreFile: (name) =>
        set((s) => {
            const file = s.archived.find((f) => f.name === name);
            if (!file) return s;
            return { archived: s.archived.filter((f) => f.name !== name), files: [...s.files, file] };
        }),
}));
