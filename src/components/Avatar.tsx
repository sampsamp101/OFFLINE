import type { Tint } from '../data/mock'

interface AvatarProps {
  name: string
  tint: Tint
  size?: number
  online?: boolean
}

export function Avatar({ name, tint, size = 44, online }: AvatarProps) {
  return (
    <span
      className={`avatar avatar--${tint}`}
      style={{ width: size, height: size, fontSize: Math.round(size * 0.36) }}
      aria-hidden="true"
    >
      {name[0]}
      {online !== undefined && <span className={online ? 'avatar__dot avatar__dot--on' : 'avatar__dot'} />}
    </span>
  )
}
