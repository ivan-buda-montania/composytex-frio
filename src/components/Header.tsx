import { useEffect, useRef, useState, type MouseEvent } from 'react'
import { content, type SectionId } from '../content/es-MX'
import { useActiveSection } from '../hooks/useActiveSection'
import { prefersReducedMotion } from '../hooks/useReducedMotion'
import { PILOT_EMAIL_ID, PILOT_FORM_ID } from './ids'
import { Logo, MenuIcon } from './svg/icons'
import s from './Header.module.css'

const t = content.header
const SECTION_IDS: readonly SectionId[] = t.nav.map((item) => item.id)

export function Header() {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const menuButton = useRef<HTMLButtonElement>(null)
  const active = useActiveSection(SECTION_IDS)

  // Shadow under the bar once the page scrolls
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Escape closes the mobile menu and returns focus to its button
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      setOpen(false)
      menuButton.current?.focus()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open])

  // The bar's CTA scrolls to the pilot form and focuses its email field
  const goToForm = (e: MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault()
    setOpen(false)
    const reduce = prefersReducedMotion()
    document
      .getElementById(PILOT_FORM_ID)
      ?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' })
    window.setTimeout(
      () => document.getElementById(PILOT_EMAIL_ID)?.focus({ preventScroll: true }),
      reduce ? 0 : 600,
    )
  }

  return (
    <header className={`${s.header} ${scrolled ? s.scrolled : ''}`}>
      <div className={`wrap ${s.inner}`}>
        <a className={s.brand} href="#inicio" aria-label={t.brandLabel}>
          <Logo label={t.logoLabel} />
        </a>
        <nav
          className={`${s.nav} ${open ? s.open : ''}`}
          id="nav"
          aria-label={t.navLabel}
          onClick={(e) => {
            if ((e.target as Element).closest('a')) setOpen(false)
          }}
        >
          {t.nav.map((item) => (
            <a key={item.id} href={`#${item.id}`} aria-current={active === item.id ? 'true' : undefined}>
              {item.label}
            </a>
          ))}
        </nav>
        <a
          className={`btn btn-primary ${s.cta}`}
          href={`#${PILOT_FORM_ID}`}
          aria-label={t.cta.label}
          onClick={goToForm}
        >
          <span className={s.long}>{t.cta.long}</span>
          <span className={s.short}>{t.cta.short}</span>
        </a>
        <button
          ref={menuButton}
          className={s.menuBtn}
          type="button"
          aria-expanded={open}
          aria-controls="nav"
          aria-label={open ? t.menuClose : t.menuOpen}
          onClick={() => setOpen((v) => !v)}
        >
          <MenuIcon />
        </button>
      </div>
    </header>
  )
}
