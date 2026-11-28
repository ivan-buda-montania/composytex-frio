import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'

const WCAG = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']

async function expectNoA11yViolations(page: Page) {
  const { violations } = await new AxeBuilder({ page }).withTags(WCAG).analyze()
  expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([])
}

test.describe('page', () => {
  test('is prerendered: content and metadata are in the HTML', async ({ request }) => {
    const html = await (await request.get('/')).text()
    expect(html).toContain('<html lang="es-MX"')
    expect(html).toContain('Cadena fría reutilizable, <span>de ida y vuelta.</span>')
    expect(html).toContain('<link rel="canonical" href="https://frio.composytex.com/"')
    expect(html).toContain('property="og:image" content="https://frio.composytex.com/og-image.png"')
    expect(html).not.toContain('fonts.googleapis.com')
    expect(html).not.toMatch(/\sstyle="/) // the CSP forbids inline styles
  })

  test('hydrates without console errors', async ({ page }) => {
    const errors: string[] = []
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
    page.on('pageerror', (e) => errors.push(e.message))
    await page.goto('/')
    await page.waitForLoadState('networkidle')
    expect(errors).toEqual([])
  })

  test('serves robots.txt, sitemap.xml and the 404 page', async ({ request, page }) => {
    expect(await (await request.get('/robots.txt')).text()).toContain(
      'Sitemap: https://frio.composytex.com/sitemap.xml',
    )
    expect(await (await request.get('/sitemap.xml')).text()).toContain(
      '<loc>https://frio.composytex.com/</loc>',
    )
    await page.goto('/404.html')
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Página no encontrada')
    await expect(page.getByRole('link', { name: 'Ir al inicio', exact: true })).toHaveAttribute('href', '/')
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex')
  })
})

test.describe('privacy notice', () => {
  test('is a static page with the responsible party, purpose and retention', async ({ page, request }) => {
    const html = await (await request.get('/aviso-de-privacidad.html')).text()
    expect(html).not.toContain('<script type="module"')
    expect(html).toContain(
      '<link rel="canonical" href="https://frio.composytex.com/aviso-de-privacidad.html"',
    )
    await page.goto('/aviso-de-privacidad.html')
    await expect(page).toHaveTitle('Aviso de privacidad · Composytex')
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Aviso de privacidad')
    await expect(page.getByText(/Composytex SAS de CV/)).toBeVisible()
    await expect(page.getByText(/Sur 23 486, Leyes de Reforma 2da Secc, Iztapalapa, 09310/)).toBeVisible()
    await expect(page.getByText(/durante dos años a partir de tu registro/)).toBeVisible()
    await expect(page.locator('time')).toHaveText('27 de noviembre de 2026')
  })

  test('both forms link to it from the consent checkbox, in a new tab', async ({ page }) => {
    await page.goto('/')
    for (const id of ['hero', 'pilot']) {
      const link = page.locator(`#form-${id}`).getByRole('link', { name: 'Aviso de privacidad' })
      await expect(link).toHaveAttribute('href', '/aviso-de-privacidad.html')
      await expect(link).toHaveAttribute('target', '_blank')
    }
  })
})

test.describe('accessibility (WCAG 2.1 AA)', () => {
  test('desktop', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/')
    await expectNoA11yViolations(page)
  })

  test('mobile with the menu open', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/')
    await page.getByRole('button', { name: 'Abrir menú' }).click()
    await expectNoA11yViolations(page)
  })

  test('404 page', async ({ page }) => {
    await page.goto('/404.html')
    await expectNoA11yViolations(page)
  })

  test('privacy notice', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto('/aviso-de-privacidad.html')
    await expectNoA11yViolations(page)
  })

  test('the skip link jumps past the header to the first form field', async ({ page }) => {
    await page.goto('/')
    await page.keyboard.press('Tab')
    await expect(page.getByRole('link', { name: 'Saltar al contenido' })).toBeFocused()
    await page.keyboard.press('Enter')
    await expect(page).toHaveURL(/#contenido$/)
    await page.keyboard.press('Tab')
    await expect(page.locator('#email-hero')).toBeFocused()
  })

  test('the header and both forms are reachable with Tab, in order', async ({ page }) => {
    await page.goto('/')
    const order: string[] = []
    for (let i = 0; i < 40; i++) {
      await page.keyboard.press('Tab')
      order.push(
        await page.evaluate(() => {
          const el = document.activeElement!
          return el.id || el.getAttribute('aria-label') || el.textContent!.trim()
        }),
      )
    }
    const at = (name: string) => order.indexOf(name)
    for (const name of ['Composytex, ir al inicio', 'Inicio', 'Capacidades', 'Para quién es', 'Piloto']) {
      expect(at(name), name).toBeGreaterThan(-1)
    }
    expect(at('email-hero')).toBeGreaterThan(at('Piloto'))
    expect(at('consent-hero')).toBeGreaterThan(at('email-hero'))
    expect(order).not.toContain('website-hero') // the honeypot is skipped
  })
})

test.describe('responsive', () => {
  for (const width of [360, 390, 480, 680, 768, 960, 1024, 1080, 1280, 1440]) {
    test(`no horizontal scroll at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 })
      await page.goto('/')
      // Strict: lift the body's overflow-x guard and measure what really overflows.
      const overflow = await page.evaluate(() => {
        document.body.style.overflowX = 'visible'
        return document.documentElement.scrollWidth - window.innerWidth
      })
      expect(overflow).toBeLessThanOrEqual(0)
    })
  }
})

test.describe('header', () => {
  test('mobile menu opens, closes with Escape and returns focus', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto('/')
    const nav = page.getByRole('navigation', { name: 'Secciones' })
    const button = page.locator('button[aria-controls="nav"]')
    await expect(nav).toBeHidden()
    await button.click()
    await expect(nav).toBeVisible()
    await expect(button).toHaveAttribute('aria-expanded', 'true')
    await page.keyboard.press('Escape')
    await expect(nav).toBeHidden()
    await expect(button).toBeFocused()
    await expect(button).toHaveAccessibleName('Abrir menú')
  })

  test('choosing a section closes the menu and scrolls to it', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto('/')
    await page.getByRole('button', { name: 'Abrir menú' }).click()
    await page.getByRole('navigation', { name: 'Secciones' }).getByRole('link', { name: 'Piloto' }).click()
    await expect(page.getByRole('navigation', { name: 'Secciones' })).toBeHidden()
    await expect(page.locator('#piloto')).toBeInViewport()
  })

  test('marks the active tab while scrolling', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/')
    const nav = page.getByRole('navigation', { name: 'Secciones' })
    await expect(nav.locator('[aria-current="true"]')).toHaveText('Inicio')
    await page.locator('#clientes h2').scrollIntoViewIfNeeded()
    await page.evaluate(() => document.getElementById('clientes')!.scrollIntoView())
    await expect(nav.locator('[aria-current="true"]')).toHaveText('Para quién es')
  })

  test('the CTA takes you to the pilot form and focuses the email field', async ({ page }) => {
    await page.goto('/')
    await page.getByRole('link', { name: 'Asegura tu lugar en el piloto' }).click()
    await expect(page.locator('#email-pilot')).toBeFocused()
    await expect(page.locator('#registro-piloto')).toBeInViewport()
  })

  test('gets a shadow once the page scrolls', async ({ page }) => {
    await page.goto('/')
    const header = page.locator('header')
    const before = await header.evaluate((el) => getComputedStyle(el).boxShadow)
    await page.mouse.wheel(0, 400)
    await expect.poll(() => header.evaluate((el) => getComputedStyle(el).boxShadow)).not.toBe(before)
  })
})

test.describe('capabilities rail', () => {
  test('fills as you scroll and follows the centered capability', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/')
    const steps = page.getByRole('list', { name: 'Progreso de capacidades' })
    const fill = page.getByTestId('rail-fill')
    const centered = (id: string) =>
      page.evaluate((id) => {
        const r = document.getElementById(id)!.getBoundingClientRect()
        window.scrollBy(0, r.top + r.height / 2 - window.innerHeight / 2)
      }, id)

    await centered('cap-1')
    await expect(steps.locator('[aria-current="step"]')).toContainText('Ecológico y reutilizable')
    expect(await fill.evaluate((el) => el.getBoundingClientRect().height)).toBeLessThan(1)

    await centered('cap-3')
    await expect(steps.locator('[aria-current="step"]')).toContainText('Sensores de temperatura')
    await expect(steps.locator('li').nth(0)).toHaveClass(/done/)
    expect(await fill.evaluate((el) => el.getBoundingClientRect().height)).toBeGreaterThan(0)

    await centered('cap-6')
    await expect(steps.locator('[aria-current="step"]')).toContainText('Trazabilidad sanitaria')
    const [filled, track] = await fill.evaluate((el) => [
      el.getBoundingClientRect().height,
      el.parentElement!.getBoundingClientRect().height,
    ])
    expect(filled).toBeCloseTo(track!, 0)
  })
})

test.describe('signup form', () => {
  test('validates like the mockup', async ({ page }) => {
    await page.goto('/')
    const form = page.locator('#form-hero')
    await form.getByRole('button').click()
    await expect(form.getByRole('status')).toHaveText('Escribe tu correo institucional.')
    await form.getByLabel('Correo institucional').fill('ana@hotmail.com')
    await form.getByRole('button').click()
    await expect(form.getByRole('status')).toHaveText(
      'Usa tu correo institucional, no uno personal (hotmail.com).',
    )
  })

  test('registers an institutional email', async ({ page }) => {
    let body: unknown
    await page.route('**/api/registros', async (route) => {
      body = route.request().postDataJSON()
      await route.fulfill({ status: 201, json: { ok: true } })
    })
    await page.goto('/')
    const form = page.locator('#form-pilot')
    await form.getByLabel('Correo institucional').fill('ana@laboratorio.mx')
    await form.getByRole('checkbox').check()
    await form.getByRole('button').click()
    await expect(form.getByRole('status')).toHaveText(
      '¡Listo! Apartamos tu lugar en el piloto. Te escribiremos a ana@laboratorio.mx.',
    )
    expect(body).toMatchObject({ email: 'ana@laboratorio.mx', source: 'piloto', consent: true, website: '' })
  })

  test('tells the visitor when the API fails', async ({ page }) => {
    await page.route('**/api/registros', (route) => route.fulfill({ status: 429, json: { ok: false } }))
    await page.goto('/')
    const form = page.locator('#form-hero')
    await form.getByLabel('Correo institucional').fill('ana@laboratorio.mx')
    await form.getByRole('checkbox').check()
    await form.getByRole('button').click()
    await expect(form.getByRole('status')).toHaveText(
      'No pudimos registrar tu correo. Intenta de nuevo en unos minutos.',
    )
  })
})

test.describe('reduced motion', () => {
  test('stops the scene and shows every block right away', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/')
    const truck = page.locator('#inicio svg[role="img"] g').filter({ hasText: 'GPS en vivo' }).first()
    await expect(truck).toHaveCSS('animation-name', 'none')
    await expect(page.locator('#clientes article').last()).toHaveCSS('opacity', '1')
  })

  test('animates otherwise', async ({ page }) => {
    await page.goto('/')
    const truck = page.locator('#inicio svg[role="img"] g').filter({ hasText: 'GPS en vivo' }).first()
    await expect(truck).not.toHaveCSS('animation-name', 'none')
  })
})
