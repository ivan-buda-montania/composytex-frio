import type { APIGatewayProxyEventV2 } from 'aws-lambda'
import { describe, expect, it, vi } from 'vitest'
import {
  clientKey,
  createHandler,
  expiresAt,
  notificationEmail,
  type Deps,
} from '../../infra/api/src/handler'

const NOW = new Date('2026-11-28T01:30:00Z')

function setup(overrides: Partial<Deps> = {}) {
  const deps = {
    now: () => NOW,
    allowAttempt: vi.fn(async () => true),
    saveRegistration: vi.fn(async () => true),
    notify: vi.fn(async () => {}),
    ...overrides,
  }
  return { deps, handler: createHandler(deps) }
}

const event = (body: unknown, ip = '203.0.113.7') =>
  ({
    body: typeof body === 'string' ? body : JSON.stringify(body),
    isBase64Encoded: false,
    requestContext: { http: { method: 'POST', sourceIp: ip } },
  }) as unknown as APIGatewayProxyEventV2

const valid = { email: ' Ana@Laboratorio.MX ', source: 'piloto', consent: true, website: '', elapsedMs: 5000 }

describe('registration handler', () => {
  it('stores a valid registration with consent evidence and notifies once', async () => {
    const { deps, handler } = setup()
    const res = await handler(event(valid))
    expect(res.statusCode).toBe(201)
    expect(deps.saveRegistration).toHaveBeenCalledWith({
      email: 'ana@laboratorio.mx',
      source: 'piloto',
      createdAt: NOW.toISOString(),
      consentText: 'Acepto el Aviso de privacidad.',
      privacyNoticeUrl: 'https://frio.composytex.com/aviso-de-privacidad.html',
      privacyNoticeVersion: '2026-11-27',
      expiresAt: Date.UTC(2028, 10, 28, 1, 30) / 1000,
    })
    expect(deps.notify).toHaveBeenCalledTimes(1)
  })

  it('answers the same for an email that was already registered, without notifying again', async () => {
    const { deps, handler } = setup({ saveRegistration: vi.fn(async () => false) })
    const res = await handler(event(valid))
    expect(res.statusCode).toBe(201)
    expect(deps.notify).not.toHaveBeenCalled()
  })

  it.each([
    ['personal domain', { ...valid, email: 'ana@gmail.com' }],
    ['bad format', { ...valid, email: 'ana@laboratorio' }],
    ['no consent', { ...valid, consent: false }],
    ['unknown section', { ...valid, source: 'otra' }],
  ])('rejects %s with 400 and stores nothing', async (_, body) => {
    const { deps, handler } = setup()
    expect((await handler(event(body))).statusCode).toBe(400)
    expect(deps.saveRegistration).not.toHaveBeenCalled()
  })

  it.each([
    ['malformed JSON', '{"email":'],
    ['an array', '[]'],
    ['an oversized body', JSON.stringify({ ...valid, website: 'x'.repeat(3000) })],
  ])('rejects %s', async (_, body) => {
    const { handler } = setup()
    expect((await handler(event(body))).statusCode).toBe(400)
  })

  it.each([
    ['filled honeypot', { ...valid, website: 'https://spam.example' }],
    ['instant submit', { ...valid, elapsedMs: 120 }],
  ])('pretends to accept bots (%s) but stores nothing', async (_, body) => {
    const { deps, handler } = setup()
    expect((await handler(event(body))).statusCode).toBe(201)
    expect(deps.allowAttempt).not.toHaveBeenCalled()
    expect(deps.saveRegistration).not.toHaveBeenCalled()
  })

  it('limits attempts per client with a hashed IP and answers 429', async () => {
    const { deps, handler } = setup({ allowAttempt: vi.fn(async () => false) })
    const res = await handler(event(valid, '198.51.100.4'))
    expect(res.statusCode).toBe(429)
    expect(deps.allowAttempt).toHaveBeenCalledWith(clientKey('198.51.100.4'), NOW)
    expect(clientKey('198.51.100.4')).not.toContain('198.51')
    expect(deps.saveRegistration).not.toHaveBeenCalled()
  })

  it('keeps the registration when the notification fails', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const { handler } = setup({ notify: vi.fn(async () => Promise.reject(new Error('SES down'))) })
    expect((await handler(event(valid))).statusCode).toBe(201)
  })

  it('answers 500 when storage fails, without leaking details', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const { handler } = setup({ saveRegistration: vi.fn(async () => Promise.reject(new Error('throttled'))) })
    const res = await handler(event(valid))
    expect(res.statusCode).toBe(500)
    expect(res.body).toBe('{"ok":false,"error":"internal"}')
  })

  it('expires registrations two years after they are made, as the privacy notice says', () => {
    expect(expiresAt(new Date('2026-02-28T12:00:00Z'))).toBe(Date.UTC(2028, 1, 28, 12) / 1000)
  })

  it('writes the notification in Mexico City time', () => {
    const mail = notificationEmail({
      email: 'ana@laboratorio.mx',
      source: 'inicio',
      createdAt: NOW.toISOString(),
      consentText: '',
      privacyNoticeUrl: '',
      privacyNoticeVersion: '',
      expiresAt: 0,
    })
    expect(mail.subject).toBe('Nuevo registro al piloto de cadena fría: ana@laboratorio.mx')
    expect(mail.text).toContain('Sección: Inicio')
    expect(mail.text).toContain('27 de noviembre de 2026') // 01:30 UTC is still the 27th in CDMX
  })
})
