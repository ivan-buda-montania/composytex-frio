import { content, privacyNoticeUpdated, site } from './content/es-MX'
import { Sprite } from './components/svg/Sprite'
import { Logo } from './components/svg/icons'

const t = content.privacy
const updated = new Intl.DateTimeFormat(site.lang, { dateStyle: 'long', timeZone: 'UTC' }).format(
  new Date(`${privacyNoticeUpdated}T00:00:00Z`),
)

/** Static privacy notice (prerendered to aviso-de-privacidad.html, no JavaScript). Styled in global.css. */
export function PrivacyNotice() {
  return (
    <>
      <Sprite />
      <header className="legal-header">
        <div className="wrap">
          <a className="brand" href="/" aria-label={content.header.brandLabel}>
            <Logo label={content.header.logoLabel} />
          </a>
        </div>
      </header>
      <main className="wrap legal">
        <div>
          <h1>{t.title}</h1>
          <p className="legal-updated">
            {t.updatedLabel} <time dateTime={privacyNoticeUpdated}>{updated}</time>
          </p>
        </div>
        {t.sections.map((section) => (
          <section key={section.heading}>
            <h2>{section.heading}</h2>
            {section.paragraphs.map((text) => (
              <p key={text.slice(0, 40)}>{text}</p>
            ))}
          </section>
        ))}
        <a className="btn btn-primary" href="/">
          {t.back}
        </a>
      </main>
    </>
  )
}
