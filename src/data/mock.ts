// Sample data for the prototype. Replace with real API data later.

export type Tint = 'amber' | 'green' | 'indigo' | 'pink'
export type MessageKind = 'them' | 'ai' | 'me'

export interface Message {
  id: string
  kind: MessageKind
  text: string
  time: string
  file?: string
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

export const contacts: Contact[] = [
  {
    name: 'Tim',
    tint: 'amber',
    online: true,
    presence: 'Online now',
    lastTime: '14:14:05',
    preview: 'Alright! Here’s the file, Schedule.pdf',
    handledByAI: true,
    messages: [
      { id: 't1', kind: 'them', text: 'Hey! How you doing? It’s been a while, let’s catch up?', time: '13:58:12' },
      { id: 't2', kind: 'ai', text: 'Sorry! I’m at work right now and can’t talk. I’ll get back to you at 6pm?', time: '13:58:13' },
      { id: 't3', kind: 'them', text: 'Cool, let me know your schedule for the rest of the week first, so I can plan a proper time for us to meet.', time: '14:14:04' },
      { id: 't4', kind: 'ai', text: 'Alright! Here’s my schedule.', time: '14:14:05', file: 'Schedule.pdf' },
    ],
  },
  {
    name: 'Maya',
    tint: 'green',
    online: true,
    presence: 'Online now',
    lastTime: '13:40:27',
    preview: 'Can you check the attachment when you get a chance?',
    handledByAI: false,
    messages: [
      { id: 'm1', kind: 'them', text: 'Sent you the draft this morning.', time: '13:39:50' },
      { id: 'm2', kind: 'them', text: 'Can you check the attachment when you get a chance?', time: '13:40:27' },
    ],
  },
  {
    name: 'Priya',
    tint: 'indigo',
    online: false,
    presence: 'Last seen yesterday',
    lastTime: '18:02:41',
    preview: 'Here are my notes! meeting_notes.docx',
    handledByAI: true,
    messages: [
      { id: 'p1', kind: 'them', text: 'Do you have the notes from the meeting?', time: '18:02:40' },
      { id: 'p2', kind: 'ai', text: 'Here are my notes!', time: '18:02:41', file: 'meeting_notes.docx' },
    ],
  },
  {
    name: 'Jordan',
    tint: 'pink',
    online: false,
    presence: 'Last seen yesterday',
    lastTime: '20:15:09',
    preview: 'My bad, saw your messages a couple hours ago.',
    handledByAI: false,
    messages: [
      { id: 'j1', kind: 'me', text: 'Are we still on for Friday?', time: '16:31:22' },
      { id: 'j2', kind: 'them', text: 'My bad, saw your messages a couple hours ago. Was at work earlier.', time: '20:15:09' },
    ],
  },
]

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

export const catchUpItems: CatchUpItem[] = [
  { name: 'Tim', tint: 'amber', tag: 'Sent a file', needsYou: false, asked: 'To catch up, and for your schedule this week.', replied: 'You’re at work until 6pm. Shared Schedule.pdf.' },
  { name: 'Maya', tint: 'green', tag: 'Needs you', needsYou: true, asked: 'Can you check the attachment when you get a chance?', replied: 'You’ll be available around 6pm.' },
  { name: 'Priya', tint: 'indigo', tag: 'Sent a file', needsYou: false, asked: 'For the notes from the meeting.', replied: 'Here are my notes! Shared meeting_notes.docx.' },
]

export const howItWorksSteps = [
  'Simple to set up',
  'Set up things to send out to target users',
  'Update status/notes and upload documents to users',
  'Update things to mention while you are away...',
  'Upload important documents while you are away...',
  'Sit back and relax!',
  'Using our app won’t be a pain',
]
