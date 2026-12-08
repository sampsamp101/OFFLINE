import type { Message } from '../data/mock'
import { Icon } from './Icon'

export function ChatBubble({ message }: { message: Message }) {
  const { kind, text, time, file, ai } = message
  const mine = kind !== 'them'
  const aiLabel = file ? '✦ AI reply · shared a file' : '✦ AI reply'
  const label = kind === 'ai' || ai ? aiLabel : kind === 'me' ? 'You' : null

  return (
    <div className={`bubble-row ${mine ? 'bubble-row--mine' : ''}`}>
      {label && <span className="bubble-row__label">{label}</span>}
      <div className={`bubble bubble--${kind}`}>
        {text}
        {file && (
          <span className="bubble__file">
            <span className="bubble__file-icon">
              <Icon name="file" size={17} />
            </span>
            <span className="bubble__file-text">
              <strong>{file}</strong>
              <span className="muted">From your offline files</span>
            </span>
          </span>
        )}
      </div>
      <span className="bubble-row__time">{time}</span>
    </div>
  )
}
