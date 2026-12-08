// Sample data for the prototype. Replace with real API data later.

export type Tint = 'amber' | 'green' | 'indigo' | 'pink'
export type MessageKind = 'them' | 'ai' | 'me'

export interface Message {
  id: string
  kind: MessageKind
  text: string
  time: string
  file?: string
  /** Written by the AI (messages.is_ai). */
  ai?: boolean
}

export interface Contact {
  name: string
  tint: Tint
  online: boolean
  presence: string
  lastTime: string
  preview: string
  handledByAI: boolean
  messages: Message[]
}

export const CHAT_DATE = '27/11/2026'

// Real contacts will come from Supabase.
export const contacts: Contact[] = []

export function findContact(name: string | undefined): Contact | undefined {
  return contacts.find((c) => c.name.toLowerCase() === name?.toLowerCase())
}

export const initialNotes = [
  'I’m at work right now',
  'I’ll be available around 6pm',
  'Email me for anything urgent',
]

export interface SharedFile {
  name: string
  audience: string
  tone: 'warm' | 'soft'
}

export const sharedFiles: SharedFile[] = [
  { name: 'Schedule.pdf', audience: 'Everyone', tone: 'warm' },
  { name: 'meeting_notes.docx', audience: 'Work team', tone: 'soft' },
  { name: 'team_schedule.xlsx', audience: 'Work team', tone: 'soft' },
]

export interface CatchUpItem {
  name: string
  tint: Tint
  tag: string
  needsYou: boolean
  asked: string
  replied: string
}

// Real catch-up items will come from the AI replies saved in Supabase.
export const catchUpItems: CatchUpItem[] = []

export const howItWorksSteps = [
  'Simple to set up',
  'Set up things to send out to target users',
  'Update status/notes and upload documents to users',
  'Update things to mention while you are away...',
  'Upload important documents while you are away...',
  'Sit back and relax!',
  'Using our app won’t be a pain',
]
