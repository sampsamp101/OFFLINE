import { useRef, useState, type PointerEvent, type ReactNode } from 'react'

interface SwipeRowProps {
  /** Which way the finger (or mouse) has to move. */
  direction: 'left' | 'right'
  /** Text revealed behind the row while swiping, e.g. "Archive". */
  label: string
  /** Called once when the row is swiped far enough. */
  onSwipe: () => void
  children: ReactNode
}

/** How far (in pixels) the row must travel before letting go counts as a swipe. */
const THRESHOLD = 80

export function SwipeRow({ direction, label, onSwipe, children }: SwipeRowProps) {
  // How far the row has moved in the allowed direction (never negative).
  const [distance, setDistance] = useState(0)
  const [dragging, setDragging] = useState(false)
  const startX = useRef<number | null>(null)
  // True once the pointer moved sideways, so the click that follows is ignored.
  const moved = useRef(false)
  const sign = direction === 'right' ? 1 : -1

  const onPointerDown = (e: PointerEvent) => {
    startX.current = e.clientX
    moved.current = false
  }

  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (startX.current === null) return
    const d = (e.clientX - startX.current) * sign // positive = the allowed direction
    if (!moved.current && d > 5) {
      // It's a swipe, not a tap: keep getting events even if the pointer leaves the row.
      moved.current = true
      setDragging(true)
      e.currentTarget.setPointerCapture(e.pointerId)
    }
    if (moved.current) setDistance(Math.max(0, d))
  }

  const onPointerEnd = () => {
    if (startX.current === null) return
    startX.current = null
    if (distance >= THRESHOLD) onSwipe()
    setDragging(false)
    setDistance(0) // slide back into place
  }

  return (
    <div className={`swipe swipe--${direction}`}>
      <span className="swipe__action" style={{ opacity: Math.min(1, distance / THRESHOLD) }} aria-hidden="true">
        {label}
      </span>
      <div
        className="swipe__content"
        style={{
          transform: `translateX(${distance * sign}px)`,
          transition: dragging ? 'none' : 'transform 0.2s',
        }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerEnd}
        onPointerCancel={onPointerEnd}
        onDragStart={(e) => e.preventDefault()} // stop the browser dragging the link itself
        onClickCapture={(e) => {
          // A swipe ends with a click event; don't let it open the chat.
          if (moved.current) {
            e.preventDefault()
            e.stopPropagation()
          }
        }}
      >
        {children}
      </div>
    </div>
  )
}
