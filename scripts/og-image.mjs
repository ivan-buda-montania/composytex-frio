// Regenerates public/og-image.png (1200×630, the size social networks expect) from the built hero.
// usage: npm run build && npm run preview -- --port 4173 & node scripts/og-image.mjs
import { chromium } from '@playwright/test'

const url = process.argv[2] ?? 'http://localhost:4173/'
const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, reducedMotion: 'reduce' })
await page.goto(url, { waitUntil: 'networkidle' })
await page.evaluate(() => document.fonts.ready)
await page.screenshot({ path: 'public/og-image.png' })
await browser.close()
console.log('public/og-image.png written')
