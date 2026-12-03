import { useState } from 'react'
import type { Tint } from '../data/mock'

interface AvatarProps {
  name: string
  tint: Tint
  size?: number
  online?: boolean
  /** Photo link. If it's missing or fails to load, the first letter of the name is shown. */
  src?: string
}

export function Avatar({ name, tint, size = 44, online, src }: AvatarProps) {
  // The link that failed to load. A different link gets a fresh try.
  const [failedSrc, setFailedSrc] = useState('')

  return (
    <span
      className={`avatar avatar--${tint}`}
      style={{ width: size, height: size, fontSize: Math.round(size * 0.36) }}
      aria-hidden="true"
    >
      {src && src !== failedSrc ? <img className="avatar__img" src={src} alt="" onError={() => setFailedSrc(src)} /> : name[0]}
      {online !== undefined && <span className={online ? 'avatar__dot avatar__dot--on' : 'avatar__dot'} />}
    </span>
  )
}
