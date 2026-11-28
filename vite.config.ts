/// <reference types="vitest/config" />
import { defineConfig, type Connect, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import { site } from './src/content/es-MX.ts'
import { validateEmail } from './src/lib/email.ts'

const escape = (value: string) =>
  value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

// <head> metadata comes from the content file so every text lives in one place.
function headMetadata(): Plugin {
  const pageUrl = `${site.url}/`
  const tags = [
    `<title>${escape(site.title)}</title>`,
    `<meta name="description" content="${escape(site.description)}" />`,
    `<link rel="canonical" href="${pageUrl}" />`,
    `<meta name="theme-color" content="${site.themeColor}" />`,
    `<link rel="icon" type="image/svg+xml" href="/favicon.svg" />`,
    `<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32.png" />`,
    `<link rel="apple-touch-icon" href="/apple-touch-icon.png" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:locale" content="${site.locale}" />`,
    `<meta property="og:site_name" content="${escape(site.name)}" />`,
    `<meta property="og:title" content="${escape(site.title)}" />`,
    `<meta property="og:description" content="${escape(site.description)}" />`,
    `<meta property="og:url" content="${pageUrl}" />`,
    `<meta property="og:image" content="${site.url}${site.ogImage}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta property="og:image:alt" content="${escape(site.ogImageAlt)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
  ]
  return {
    name: 'head-metadata',
    transformIndexHtml: (html) => html.replace('<!--head-->', tags.join('\n    ')),
  }
}

// Without VITE_API_URL, `npm run dev` and `npm run preview` answer the signup form locally so it can be
// tried end to end. Nothing is stored. Production always calls the real API (see infra/api).
function mockSignupApi(): Plugin {
  const handler: Connect.NextHandleFunction = (req, res, next) => {
    if (req.url !== '/api/registros' || req.method !== 'POST') return next()
    let body = ''
    req.on('data', (chunk) => (body += chunk))
    req.on('end', () => {
      let status = 400
      try {
        const data = JSON.parse(body) as { email?: unknown; consent?: unknown }
        if (typeof data.email === 'string' && validateEmail(data.email).ok && data.consent === true)
          status = 201
      } catch {
        // malformed JSON stays a 400
      }
      res.statusCode = status
      res.setHeader('Content-Type', 'application/json')
      setTimeout(() => res.end(JSON.stringify({ ok: status === 201 })), 400)
    })
  }
  return {
    name: 'mock-signup-api',
    configureServer: (server) => void server.middlewares.use(handler),
    configurePreviewServer: (server) => void server.middlewares.use(handler),
  }
}

export default defineConfig({
  plugins: [react(), headMetadata(), mockSignupApi()],
  test: {
    environment: 'jsdom',
    include: ['tests/unit/**/*.test.{ts,tsx}'],
    setupFiles: ['tests/unit/setup.ts'],
    css: { modules: { classNameStrategy: 'non-scoped' } },
  },
})
