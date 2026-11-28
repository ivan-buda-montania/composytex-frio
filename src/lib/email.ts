// Email rules from the mockup: required, basic format, and no personal mail providers.
// Shared by the signup form and the registration Lambda so both always agree.

export const PERSONAL_DOMAINS: readonly string[] = [
  'gmail.com',
  'hotmail.com',
  'hotmail.es',
  'outlook.com',
  'outlook.es',
  'live.com',
  'live.com.mx',
  'yahoo.com',
  'yahoo.com.mx',
  'icloud.com',
  'me.com',
  'aol.com',
  'protonmail.com',
  'proton.me',
  'prodigy.net.mx',
]

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
// RFC 5321 limit; longer values can't be delivered anyway.
const MAX_LENGTH = 254

export type EmailCheck =
  | { ok: true; email: string }
  | { ok: false; reason: 'empty' | 'format' }
  | { ok: false; reason: 'personal'; domain: string }

export function normalizeEmail(value: string): string {
  return value.trim().toLowerCase()
}

export function validateEmail(value: string): EmailCheck {
  const email = normalizeEmail(value)
  if (!email) return { ok: false, reason: 'empty' }
  if (email.length > MAX_LENGTH || !EMAIL_RE.test(email)) return { ok: false, reason: 'format' }
  const domain = email.slice(email.indexOf('@') + 1)
  if (PERSONAL_DOMAINS.includes(domain)) return { ok: false, reason: 'personal', domain }
  return { ok: true, email }
}
