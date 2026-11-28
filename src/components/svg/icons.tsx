// Line icons from the mockup, unchanged. All decorative (aria-hidden): the text next to them carries the meaning.
import type { ReactNode } from 'react'
import type { CapabilityIcon, ClientIcon, ProductIcon } from '../../content/es-MX'

const line = {
  viewBox: '0 0 48 48',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: '3',
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
} as const

export function MenuIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d="M4 7h16M4 12h16M4 17h16" />
    </svg>
  )
}

/** Location pin. The hero uses a heavier stroke than the pilot zone card. */
export function PinIcon({ strokeWidth = '3' }: { strokeWidth?: string }) {
  return (
    <svg {...line} strokeWidth={strokeWidth}>
      <path d="M24 43s14-12 14-23a14 14 0 1 0-28 0c0 11 14 23 14 23z" />
      <circle cx="24" cy="20" r="5" />
    </svg>
  )
}

const capability: Record<CapabilityIcon, ReactNode> = {
  reuse: (
    <svg {...line} stroke="#1F63E0">
      <path d="M8 24a16 16 0 0 1 28-10.6L40 17" />
      <path d="M40 7v10H30" />
      <path d="M40 24a16 16 0 0 1-28 10.6L8 31" />
      <path d="M8 41V31h10" />
    </svg>
  ),
  cold: (
    <svg {...line} stroke="#1F63E0">
      <path d="M24 4v40M6.7 14l34.6 20M6.7 34l34.6-20" />
      <path d="M19 8l5 5 5-5M19 40l5-5 5 5" />
    </svg>
  ),
  sensor: (
    <svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <rect x="19" y="4" width="10" height="30" rx="5" stroke="#1F63E0" strokeWidth="3" />
      <circle cx="24" cy="37" r="7" fill="#1F63E0" />
      <rect x="22" y="16" width="4" height="20" rx="2" fill="#1F63E0" />
      <path d="M33 10h5M33 17h5M33 24h5" stroke="#8FA6C9" strokeWidth="3" strokeLinecap="round" />
    </svg>
  ),
  gps: (
    <svg {...line} stroke="#1F63E0">
      <path d="M24 43s14-12 14-23a14 14 0 1 0-28 0c0 11 14 23 14 23z" />
      <circle cx="24" cy="20" r="5" />
    </svg>
  ),
  monitor: (
    <svg {...line} stroke="#1F63E0">
      <rect x="4" y="8" width="40" height="28" rx="4" />
      <path d="M16 42h16M24 36v6" />
      <path d="M10 28l8-8 6 5 10-11" />
    </svg>
  ),
  trace: (
    <svg {...line} stroke="#1F63E0">
      <rect x="9" y="6" width="30" height="36" rx="4" />
      <path d="M16 16h16M16 24h16M16 32h9" />
      <path d="M29 33l3 3 6-7" />
    </svg>
  ),
}

export const CapabilityGlyph = ({ name }: { name: CapabilityIcon }) => capability[name]

const client: Record<ClientIcon, ReactNode> = {
  farma: (
    <svg {...line}>
      <path d="M6 42V22l10 6V22l10 6V12h8v30" />
      <path d="M34 42V8h8v34" />
      <path d="M4 42h40" />
    </svg>
  ),
  lab: (
    <svg {...line}>
      <path d="M18 6h12M20 6v12L9 38a3 3 0 0 0 2.6 4.5h24.8A3 3 0 0 0 39 38L28 18V6" />
      <path d="M14 30h20" />
    </svg>
  ),
  distri: (
    <svg {...line}>
      <path d="M4 12h24v20H4z" />
      <path d="M28 18h9l7 7v7H28" />
      <circle cx="13" cy="36" r="4" />
      <circle cx="35" cy="36" r="4" />
    </svg>
  ),
  farmacia: (
    <svg {...line}>
      <path d="M6 18l4-10h28l4 10" />
      <path d="M8 18v24h32V18" />
      <path d="M6 18h36" />
      <path d="M24 25v10M19 30h10" />
    </svg>
  ),
  clinica: (
    <svg {...line}>
      <path d="M14 6v10a10 10 0 0 0 20 0V6" />
      <path d="M24 26v6a8 8 0 0 0 16 0v-4" />
      <circle cx="40" cy="24" r="4" />
    </svg>
  ),
  hospital: (
    <svg {...line}>
      <path d="M8 42V10h32v32" />
      <path d="M4 42h40" />
      <path d="M24 15v12M18 21h12" />
      <path d="M20 42v-8h8v8" />
    </svg>
  ),
  agro: (
    <svg {...line}>
      <path d="M24 42V24" />
      <path d="M24 28C24 18 16 12 6 13c0 10 8 16 18 15z" />
      <path d="M24 24C24 13 32 6 42 7c0 11-8 18-18 17z" />
      <path d="M8 42h32" />
    </svg>
  ),
}

export const ClientGlyph = ({ name }: { name: ClientIcon }) => client[name]

const productSymbol: Record<ProductIcon, string> = {
  insulina: '#ico-insulina',
  vacuna: '#ico-vacuna',
  termo: '#ico-termo',
  muestra: '#ico-muestra',
  reactivo: '#ico-reactivo',
  bioinsumo: '#ico-bioinsumo',
}

/** Product illustrations live in the sprite (they share gradients). */
export function ProductGlyph({ name }: { name: ProductIcon }) {
  return (
    <svg viewBox="0 0 84 84" aria-hidden="true">
      <use href={productSymbol[name]} />
    </svg>
  )
}

/** The original Composytex logo (symbol #cx-logo in the sprite). */
export function Logo({ label }: { label: string }) {
  return (
    <svg role="img" aria-label={label} viewBox="0 0 533.1 100">
      <use href="#cx-logo" />
    </svg>
  )
}
