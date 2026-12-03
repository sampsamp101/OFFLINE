import { useState } from 'react'
import { Icon } from '../../components/Icon'
import { ChatPreviewList } from './ChatPreviewList'

export function ChatList() {
  const [query, setQuery] = useState('')

  return (
    <div className="chat-list">
      <label className="search">
        <Icon name="search" size={18} />
        <span className="sr-only">Search chats</span>
        <input type="search" placeholder="Search chats" value={query} onChange={(e) => setQuery(e.target.value)} />
      </label>
      <ChatPreviewList query={query} />
    </div>
  )
}
