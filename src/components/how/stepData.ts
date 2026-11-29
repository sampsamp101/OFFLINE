// Content for the "How it works" demo screens.

export const feed = [
  { initial: 'J', ai: false, text: 'My bad, saw your messages a couple hours ago. was at work earlier.' },
  { initial: 'W', ai: true, text: 'team_schedule.xlsx' },
  { initial: 'M', ai: false, text: 'Can you check the attachment when you get a chance?' },
  { initial: 'P', ai: true, text: 'Here are my notes! meeting_notes.docx' },
  { initial: 'S', ai: true, text: 'I have shared the final draft, financial.xlsx. Feel free to edit.' },
]

export const demoMenu = ['Dashboard', 'Compose Message', 'Target Users', 'TempSlates', 'Schedule', 'Settings']
export const notes = ['Tell user I am at work', 'Tell user I will be available around 6pm', 'Tell user my office is located at bay area']
export const mentions = [
  'Tell user I am at work',
  'Tell user I will be available around 6pm',
  'Tell user my office is at bay area',
  'Tell user I will call back later',
  'Tell user to email me for urgent things',
  'Tell user I am in a meeting',
]
export const attachments = ['Schedule.pdf', 'Account_details.pdf', 'Monthly_spendings.pdf']
export const paths = ['C:/Document/money_balance.pdf', 'C:/Document/money_security.pdf', 'C:/Document/timetable.xlsx', 'C:/Document/Pictures']

export type Line = { who: 'them' | 'ai' | 'me'; text: string }
export const offlineChat: Line[] = [
  { who: 'them', text: 'Hey Tim! how you doing? It’s been a while, let’s catch up?' },
  { who: 'ai', text: 'Sorry! I am currently at work! can’t talk now, I’ll get back to you at 6pm?' },
  { who: 'them', text: 'Cool, let me know your schedule for the rest of the week first.' },
  { who: 'ai', text: 'Alright! here’s the file, Schedule.pdf' },
]
export const onlineChat: Line[] = [
  { who: 'me', text: 'Hey man, sorry! Was busy at work. I got a notification you were chatting with my AI.' },
  { who: 'them', text: 'No worries, I already got the files. Shall we meet around 12pm?' },
  { who: 'me', text: 'Cool, thanks! I got this app installed, so I don’t have to reply while I’m busy.' },
]

export const stepTitles = ['Homepage', 'Menu', 'Status', 'Things to mention', 'Upload', 'Chat with Tim', 'Chat with Tim']

export function demoMenuActive(step: number) {
  return step === 2 ? 'Settings' : step === 4 ? 'TempSlates' : 'Dashboard'
}
