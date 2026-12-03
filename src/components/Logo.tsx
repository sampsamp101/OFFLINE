import { Link } from 'react-router-dom'
import logoUrl from '../assets/logo.png'

interface LogoProps {
  to?: string
  size?: number
  onBrand?: boolean
}

export function LogoMark({ size = 32, onBrand = false }: { size?: number; onBrand?: boolean }) {
  return (
    <img
      src={logoUrl}
      alt=""
      width={size}
      height={size}
      className={onBrand ? 'logo-mark logo-mark--on-brand' : 'logo-mark'}
    />
  )
}

export function Logo({ to = '/', size = 32, onBrand = false }: LogoProps) {
  return (
    <Link to={to} className="logo">
      <LogoMark size={size} onBrand={onBrand} />
      <span className="logo__word">Offreply</span>
    </Link>
  )
}
