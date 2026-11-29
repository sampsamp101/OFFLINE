interface SwitchProps {
  checked: boolean
  onChange: (next: boolean) => void
  label: string
  onAccent?: boolean
}

export function Switch({ checked, onChange, label, onAccent = false }: SwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      className={`switch ${checked ? 'switch--on' : ''} ${onAccent ? 'switch--on-accent' : ''}`}
      onClick={() => onChange(!checked)}
    >
      <span className="switch__knob" />
    </button>
  )
}
