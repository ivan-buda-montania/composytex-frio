import { describe, expect, it } from 'vitest'
import { PERSONAL_DOMAINS, validateEmail } from '../../src/lib/email'

describe('validateEmail', () => {
  it('rejects an empty value', () => {
    expect(validateEmail('   ')).toEqual({ ok: false, reason: 'empty' })
  })

  it.each(['nombre', 'nombre@', 'nombre@empresa', 'nombre@empresa.c', 'a b@empresa.com', 'a@b@empresa.com'])(
    'rejects the malformed address %s',
    (value) => {
      expect(validateEmail(value)).toEqual({ ok: false, reason: 'format' })
    },
  )

  it('rejects addresses longer than 254 characters', () => {
    expect(validateEmail(`${'a'.repeat(250)}@empresa.com`)).toEqual({ ok: false, reason: 'format' })
  })

  it.each(PERSONAL_DOMAINS)('rejects the personal domain %s', (domain) => {
    expect(validateEmail(`nombre@${domain}`)).toEqual({ ok: false, reason: 'personal', domain })
  })

  it('keeps the 15 personal domains of the mockup', () => {
    expect(PERSONAL_DOMAINS).toHaveLength(15)
  })

  it('accepts an institutional address, trimmed and lowercased', () => {
    expect(validateEmail('  Ana.Perez@Laboratorio.com.MX ')).toEqual({
      ok: true,
      email: 'ana.perez@laboratorio.com.mx',
    })
  })

  it('does not treat subdomains of personal providers as personal', () => {
    expect(validateEmail('ana@mail.gmail.com.mx')).toEqual({ ok: true, email: 'ana@mail.gmail.com.mx' })
  })
})
