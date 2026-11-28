import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

// The CSP (infra/site.yaml) allows the page's single inline script by hash. If index.html changes it,
// the default there must change too or browsers will block the script.
describe('Content-Security-Policy', () => {
  it('allows exactly the inline scripts in index.html', () => {
    const html = readFileSync('index.html', 'utf8')
    const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]!)
    expect(scripts).toHaveLength(1)
    const hash = `'sha256-${createHash('sha256').update(scripts[0]!).digest('base64')}'`
    expect(readFileSync('infra/site.yaml', 'utf8')).toContain(`Default: "${hash}"`)
  })
})
