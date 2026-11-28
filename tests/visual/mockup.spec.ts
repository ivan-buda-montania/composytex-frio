// Compares the app with the approved mockup (design/mockup.html), region by region, at 1440 and 390 px.
// Writes the screenshots, a diff image per region and summary.json to tests/visual/output/.
import { expect, test, type Page } from '@playwright/test'
import { mkdirSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import pixelmatch from 'pixelmatch'
import { PNG } from 'pngjs'

const OUT = resolve('tests/visual/output')
const MOCKUP = pathToFileURL(resolve('design/mockup.html')).href

const VIEWPORTS = [
  { name: 'desktop', width: 1440, height: 900 },
  { name: 'mobile', width: 390, height: 844 },
] as const

// Same region in both documents. The app's carry strip has no id: it is the block right after the hero.
const REGIONS = [
  { name: 'header', mockup: '#header', app: 'header' },
  { name: 'hero', mockup: '#inicio', app: '#inicio' },
  { name: 'carry', mockup: '.carry', app: '#inicio + div' },
  { name: 'capacidades', mockup: '#capacidades', app: '#capacidades' },
  { name: 'clientes', mockup: '#clientes', app: '#clientes' },
  { name: 'piloto', mockup: '#piloto', app: '#piloto' },
  { name: 'footer', mockup: 'footer', app: 'footer' },
] as const

// Share of differing pixels allowed per region. Unchanged regions get 2%: the self-hosted Inter is a
// slightly newer build than Google Fonts' and lines can land 1 px apart. Hero and pilot carry the
// approved consent checkbox (the pilot's centered columns shift by ~15 px), and the footer lost the
// mockup disclaimer.
const MAX_DIFF: Record<string, number> = {
  header: 0.02,
  hero: 0.06,
  carry: 0.02,
  capacidades: 0.02,
  clientes: 0.02,
  piloto: 0.12,
  footer: 0.04,
}

const HIDE_HEADER = 'header, .header { visibility: hidden !important; }'

async function prepare(page: Page, url: string) {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto(url, { waitUntil: 'networkidle' })
  await page.evaluate(() => document.fonts.ready)
}

function pad(img: PNG, width: number, height: number) {
  if (img.width === width && img.height === height) return img
  const out = new PNG({ width, height })
  out.data.fill(255)
  PNG.bitblt(img, out, 0, 0, img.width, img.height, 0, 0)
  return out
}

for (const vp of VIEWPORTS) {
  test(`app matches the mockup at ${vp.width}px`, async ({ browser }) => {
    test.setTimeout(120_000)
    mkdirSync(OUT, { recursive: true })
    const context = await browser.newContext({ viewport: { width: vp.width, height: vp.height } })
    const mockup = await context.newPage()
    const app = await context.newPage()
    await prepare(mockup, MOCKUP)
    await prepare(app, '/')

    await mockup.screenshot({ path: join(OUT, `${vp.name}-full-mockup.png`), fullPage: true })
    await app.screenshot({ path: join(OUT, `${vp.name}-full-app.png`), fullPage: true })

    const results: Record<string, { diff: number; mockup: [number, number]; app: [number, number] }> = {}
    for (const region of REGIONS) {
      const style = region.name === 'header' ? '' : HIDE_HEADER
      const a = PNG.sync.read(await mockup.locator(region.mockup).first().screenshot({ style }))
      const b = PNG.sync.read(await app.locator(region.app).first().screenshot({ style }))
      const width = Math.max(a.width, b.width)
      const height = Math.max(a.height, b.height)
      const diff = new PNG({ width, height })
      const changed = pixelmatch(
        pad(a, width, height).data,
        pad(b, width, height).data,
        diff.data,
        width,
        height,
        {
          threshold: 0.1,
        },
      )
      const share = changed / (width * height)
      results[region.name] = {
        diff: Number(share.toFixed(4)),
        mockup: [a.width, a.height],
        app: [b.width, b.height],
      }
      writeFileSync(join(OUT, `${vp.name}-${region.name}-mockup.png`), PNG.sync.write(a))
      writeFileSync(join(OUT, `${vp.name}-${region.name}-app.png`), PNG.sync.write(b))
      writeFileSync(join(OUT, `${vp.name}-${region.name}-diff.png`), PNG.sync.write(diff))
    }
    writeFileSync(join(OUT, `${vp.name}-summary.json`), JSON.stringify(results, null, 2))
    console.log(vp.name, JSON.stringify(results))

    for (const [name, r] of Object.entries(results)) {
      expect
        .soft(r.diff, `${vp.name} ${name}: ${(r.diff * 100).toFixed(2)}% of pixels differ`)
        .toBeLessThanOrEqual(MAX_DIFF[name] ?? 0.01)
    }
    await context.close()
  })
}
