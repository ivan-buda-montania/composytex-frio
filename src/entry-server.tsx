// Build-time rendering (scripts/prerender.mjs): the landing and the 404 page as static HTML.
import { StrictMode } from 'react'
import { renderToString } from 'react-dom/server'
import { App } from './App'
import { NotFound } from './NotFound'

export { content, site, privacyNoticeUrl } from './content/es-MX'

export const renderApp = () =>
  renderToString(
    <StrictMode>
      <App />
    </StrictMode>,
  )

export const renderNotFound = () => renderToString(<NotFound />)
