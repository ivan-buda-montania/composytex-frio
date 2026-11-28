import { content } from '../content/es-MX'
import { Logo } from './svg/icons'
import s from './Footer.module.css'

const t = content.footer

export function Footer() {
  return (
    <footer className={s.footer}>
      <div className="wrap">
        <div className={s.grid}>
          <div className={s.brandCol}>
            <a className={s.brand} href="#inicio" aria-label={content.header.brandLabel}>
              <Logo label={content.header.logoLabel} />
            </a>
            <p>{t.tagline}</p>
          </div>
          <div>
            <h4>{t.sectionsTitle}</h4>
            <ul>
              {content.header.nav.map((item) => (
                <li key={item.id}>
                  <a href={`#${item.id}`}>{item.label}</a>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4>{t.contactTitle}</h4>
            <ul>
              <li>
                <a href={`mailto:${t.email}`}>{t.email}</a>
              </li>
              <li>
                <a href={t.phoneHref}>{t.phone}</a>
              </li>
              <li>
                <span className={s.city}>{t.city}</span>
              </li>
            </ul>
          </div>
        </div>
        <div className={s.legal}>
          <span>{t.copyright}</span>
        </div>
      </div>
    </footer>
  )
}
