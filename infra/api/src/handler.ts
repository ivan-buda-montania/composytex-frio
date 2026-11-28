// Registration endpoint logic (POST /registros). AWS calls are injected so the rules can be tested
// without AWS: validation shared with the form, bot filtering, per-client rate limit, idempotent save
// and a notification for new registrations.
import { createHash } from 'node:crypto'
import type { APIGatewayProxyEventV2, APIGatewayProxyStructuredResultV2 } from 'aws-lambda'
import { content, privacyNoticeUpdated, privacyNoticeUrl, site } from '../../../src/content/es-MX'
import { validateEmail } from '../../../src/lib/email'

export const SOURCES = ['inicio', 'piloto'] as const
export type Source = (typeof SOURCES)[number]

export interface Registration {
  email: string
  source: Source
  createdAt: string
  /** Exact consent label the visitor checked, and the notice version it pointed to: evidence of consent. */
  consentText: string
  privacyNoticeUrl: string
  privacyNoticeVersion: string
  /** Epoch seconds when DynamoDB deletes the item (the notice promises two years). */
  expiresAt: number
}

export interface Deps {
  /** Counts one attempt for this client in the current window; false once it is over the limit. */
  allowAttempt(clientKey: string, now: Date): Promise<boolean>
  /** Stores the registration; false when the email was already registered. */
  saveRegistration(registration: Registration): Promise<boolean>
  notify(registration: Registration): Promise<void>
  now(): Date
}

const MAX_BODY_BYTES = 2048
// Bots tend to submit right after load; people need time to type, tick the consent and click.
const MIN_ELAPSED_MS = 800
const CONSENT_TEXT = `${content.form.consentBefore}${content.form.consentLink}${content.form.consentAfter}`
// The privacy notice promises deletion two years after registering.
export const RETENTION_YEARS = 2

export function expiresAt(createdAt: Date): number {
  const end = new Date(createdAt)
  end.setUTCFullYear(end.getUTCFullYear() + RETENTION_YEARS)
  return Math.floor(end.getTime() / 1000)
}

type Body = Record<string, unknown>

const reply = (
  statusCode: number,
  body: { ok: boolean; error?: string },
): APIGatewayProxyStructuredResultV2 => ({
  statusCode,
  headers: { 'content-type': 'application/json', 'cache-control': 'no-store' },
  body: JSON.stringify(body),
})

/** The client's IP, hashed: enough to rate-limit, without storing the address itself. */
export const clientKey = (ip: string) => createHash('sha256').update(ip).digest('hex').slice(0, 32)

function parse(event: APIGatewayProxyEventV2): Body | null {
  const raw = event.isBase64Encoded
    ? Buffer.from(event.body ?? '', 'base64').toString('utf8')
    : (event.body ?? '')
  if (Buffer.byteLength(raw) > MAX_BODY_BYTES) return null
  try {
    const data: unknown = JSON.parse(raw)
    return data && typeof data === 'object' && !Array.isArray(data) ? (data as Body) : null
  } catch {
    return null
  }
}

const isSource = (value: unknown): value is Source => SOURCES.includes(value as Source)

export function createHandler(deps: Deps) {
  return async (event: APIGatewayProxyEventV2): Promise<APIGatewayProxyStructuredResultV2> => {
    const data = parse(event)
    if (!data) return reply(400, { ok: false, error: 'invalid' })

    // Bots get the same answer as people so they don't adapt; nothing is stored or sent.
    const honeypotFilled = typeof data.website === 'string' && data.website.trim() !== ''
    const tooFast = typeof data.elapsedMs === 'number' && data.elapsedMs < MIN_ELAPSED_MS
    if (honeypotFilled || tooFast) {
      console.log(JSON.stringify({ outcome: 'bot', honeypotFilled, tooFast }))
      return reply(201, { ok: true })
    }

    const check = validateEmail(typeof data.email === 'string' ? data.email : '')
    if (!check.ok || data.consent !== true || !isSource(data.source)) {
      return reply(400, { ok: false, error: 'invalid' })
    }

    try {
      const now = deps.now()
      if (!(await deps.allowAttempt(clientKey(event.requestContext.http.sourceIp), now))) {
        console.log(JSON.stringify({ outcome: 'rate-limited' }))
        return reply(429, { ok: false, error: 'rate-limited' })
      }

      const registration: Registration = {
        email: check.email,
        source: data.source,
        createdAt: now.toISOString(),
        consentText: CONSENT_TEXT,
        privacyNoticeUrl: `${site.url}${privacyNoticeUrl}`,
        privacyNoticeVersion: privacyNoticeUpdated,
        expiresAt: expiresAt(now),
      }
      const isNew = await deps.saveRegistration(registration)
      if (isNew) {
        // The registration is already stored: a failed email must not fail the visitor.
        try {
          await deps.notify(registration)
        } catch (err) {
          console.error(JSON.stringify({ outcome: 'notify-failed', error: String(err) }))
        }
      }
      // Same answer for repeats, so the form can't be used to find out who registered.
      console.log(
        JSON.stringify({ outcome: isNew ? 'registered' : 'duplicate', source: registration.source }),
      )
      return reply(201, { ok: true })
    } catch (err) {
      console.error(JSON.stringify({ outcome: 'error', error: String(err) }))
      return reply(500, { ok: false, error: 'internal' })
    }
  }
}

/** Plain-text notification to Composytex for a new registration. */
export function notificationEmail(r: Registration) {
  const when = new Intl.DateTimeFormat('es-MX', {
    dateStyle: 'long',
    timeStyle: 'short',
    timeZone: 'America/Mexico_City',
  }).format(new Date(r.createdAt))
  const section = r.source === 'inicio' ? 'Inicio' : 'Piloto'
  return {
    subject: `Nuevo registro al piloto de cadena fría: ${r.email}`,
    text: [
      'Se registró un correo para la prueba piloto de cadena fría (frio.composytex.com).',
      '',
      `Correo: ${r.email}`,
      `Sección: ${section}`,
      `Fecha: ${when} (Ciudad de México)`,
      '',
      'Responde a este mensaje para escribirle directamente.',
    ].join('\n'),
  }
}
