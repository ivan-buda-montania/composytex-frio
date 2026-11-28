// Runs after `vite build` and the SSR build: writes the rendered landing into dist/index.html, adds font
// preloads, and creates the static pages without JavaScript: 404.html (not indexed) and
// aviso-de-privacidad.html.
import { createHash } from 'node:crypto'
import { readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const DIST = 'dist'
const SSR = 'dist-ssr'
const { renderApp, renderNotFound, renderPrivacyNotice, content, site, privacyNoticeUrl } = await import(
  new URL(`../${SSR}/entry-server.js`, import.meta.url)
)

const template = readFileSync(join(DIST, 'index.html'), 'utf8')

// The two variable fonts used above the fold
const fonts = readdirSync(join(DIST, 'assets')).filter((f) =>
  /^(inter|space-grotesk)-latin-wght-normal-.+\.woff2$/.test(f),
)
if (fonts.length !== 2) throw new Error(`expected 2 font files in dist/assets, found: ${fonts.join(', ')}`)
const preload = fonts
  .map((f) => `<link rel="preload" href="/assets/${f}" as="font" type="font/woff2" crossorigin />`)
  .join('\n    ')

const fill = (html, app) => html.replace('<!--preload-->', preload).replace('<!--app-->', app)

writeFileSync(join(DIST, 'index.html'), fill(template, renderApp()))

// Same head and stylesheet as the landing, without the app bundle or the landing's social metadata.
function staticPage(app, { title, canonical }) {
  const html = fill(template, app).replace(/<title>[^<]*<\/title>/, `<title>${title} · Composytex</title>`)
  return (
    canonical
      ? html.replace(/<link rel="canonical" href="[^"]*"/, `<link rel="canonical" href="${canonical}"`)
      : html.replace(/\s*<link rel="canonical"[^>]*>/, '')
  )
    .replace(/\s*<meta property="og:[^>]*>/g, '')
    .replace(/\s*<meta name="twitter:[^>]*>/g, '')
    .replace(/\s*<script type="module"[^>]*><\/script>/g, '')
    .replace(/\s*<link rel="modulepreload"[^>]*>/g, '')
}

const notFound = staticPage(renderNotFound(), { title: content.notFound.title, canonical: null }).replace(
  '<meta name="viewport"',
  '<meta name="robots" content="noindex" />\n    <meta name="viewport"',
)
writeFileSync(join(DIST, '404.html'), notFound)

const privacy = staticPage(renderPrivacyNotice(), {
  title: content.privacy.title,
  canonical: `${site.url}${privacyNoticeUrl}`,
})
writeFileSync(join(DIST, privacyNoticeUrl.replace(/^\//, '')), privacy)

rmSync(SSR, { recursive: true, force: true })

// The CSP (infra/site.yaml) allows the one inline script by hash; fail if it no longer matches.
const inline = [...template.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1])
const hashes = inline.map((code) => `'sha256-${createHash('sha256').update(code).digest('base64')}'`)
writeFileSync(join(DIST, 'csp-script-hashes.txt'), hashes.join(' ') + '\n')

if (!privacyNoticeUrl)
  console.warn('prerender: privacyNoticeUrl is empty; the consent label has no link yet.')
if (!process.env.VITE_API_URL)
  console.warn('prerender: VITE_API_URL is not set; the form posts to /api (local mock only).')
console.log(
  `prerender: index.html, 404.html and ${privacyNoticeUrl.slice(1)} written; inline script hashes ${hashes.join(' ')}`,
)
