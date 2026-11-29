import { useId, useState, type InputHTMLAttributes, type ReactNode } from 'react'
import { Icon } from './Icon'

interface TextFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string
  hint?: ReactNode
  tone?: 'surface' | 'card'
}

export function TextField({ label, hint, tone = 'surface', className, ...input }: TextFieldProps) {
  const id = useId()
  return (
    <div className="field">
      <label className="field__label" htmlFor={id}>
        {label}
      </label>
      <input id={id} className={`field__input field__input--${tone} ${className ?? ''}`} {...input} />
      {hint && <span className="field__hint">{hint}</span>}
    </div>
  )
}

export function PasswordField({ label, hint, tone = 'surface', ...input }: TextFieldProps) {
  const id = useId()
  const [visible, setVisible] = useState(false)
  return (
    <div className="field">
      <label className="field__label" htmlFor={id}>
        {label}
      </label>
      <span className="field__password">
        <input
          id={id}
          className={`field__input field__input--${tone} field__input--with-button`}
          type={visible ? 'text' : 'password'}
          {...input}
        />
        <button
          type="button"
          className="field__reveal"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`}
          aria-pressed={visible}
        >
          <Icon name="eye" size={18} />
        </button>
      </span>
      {hint && <span className="field__hint">{hint}</span>}
    </div>
  )
}
