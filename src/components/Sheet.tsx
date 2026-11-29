import { useEffect, useId, type ReactNode } from 'react'
import { Icon } from './Icon'

interface SheetProps {
  title: string
  onClose: () => void
  children: ReactNode
  hideTitle?: boolean
  centered?: boolean
}

/** A bottom sheet on phones and a centred dialog on wider screens. */
export function Sheet({ title, onClose, children, hideTitle = false, centered = false }: SheetProps) {
  const titleId = useId()

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div className="sheet-overlay" onClick={onClose}>
      <div
        className={centered ? 'sheet sheet--centered' : 'sheet'}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onClick={(e) => e.stopPropagation()}
      >
        <span className="sheet__handle" aria-hidden="true" />
        <button type="button" className="sheet__close" onClick={onClose} aria-label="Close">
          <Icon name="close" size={18} strokeWidth={2.2} />
        </button>
        <h2 id={titleId} className={hideTitle ? 'sr-only' : 'sheet__title'}>
          {title}
        </h2>
        {children}
      </div>
    </div>
  )
}
