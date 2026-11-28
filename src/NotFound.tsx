import { content } from './content/es-MX'
import { Sprite } from './components/svg/Sprite'
import { Logo } from './components/svg/icons'

const t = content.notFound

/** Static 404 page (prerendered to 404.html, served by CloudFront for unknown paths). Styled in global.css. */
export function NotFound() {
  return (
    <>
      <Sprite />
      <main className="wrap not-found">
        <a className="brand" href="/" aria-label={content.header.brandLabel}>
          <Logo label={content.header.logoLabel} />
        </a>
        <span className="eyebrow">404</span>
        <h1>{t.title}</h1>
        <a className="btn btn-primary" href="/">
          {t.home}
        </a>
      </main>
    </>
  )
}
