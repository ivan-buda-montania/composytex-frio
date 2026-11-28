import { useEffect, useRef, useState, type FormEvent } from 'react'
import { content, privacyNoticeUrl } from '../content/es-MX'
import { submitRegistration, type SignupSource } from '../lib/api'
import { validateEmail } from '../lib/email'
import s from './SignupForm.module.css'

const t = content.form

type Status = 'idle' | 'submitting' | 'ok' | 'error'
type Field = 'email' | 'consent' | null

interface Props {
  /** Suffix for element ids ("hero" → email-hero, hint-hero, msg-hero). */
  id: 'hero' | 'pilot'
  /** Section the visitor signed up from, stored with the registration. */
  source: SignupSource
  /** Input above the button (pilot card) instead of side by side. */
  stacked?: boolean
}

/** Email signup used by the hero and the pilot section. Validation and messages follow the mockup. */
export function SignupForm({ id, source, stacked = false }: Props) {
  const [status, setStatus] = useState<Status>('idle')
  const [message, setMessage] = useState('')
  const [invalid, setInvalid] = useState<Field>(null)
  const email = useRef<HTMLInputElement>(null)
  const consent = useRef<HTMLInputElement>(null)
  const honeypot = useRef<HTMLInputElement>(null)
  const startedAt = useRef(0)

  useEffect(() => {
    startedAt.current = performance.now()
  }, [])

  const fail = (field: Field, text: string) => {
    setStatus('error')
    setMessage(text)
    setInvalid(field)
    if (field === 'email') email.current?.focus()
    if (field === 'consent') consent.current?.focus()
  }

  const clearError = () => {
    if (status !== 'error') return
    setStatus('idle')
    setMessage('')
    setInvalid(null)
  }

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (status === 'submitting') return
    const check = validateEmail(email.current?.value ?? '')
    if (!check.ok) {
      if (check.reason === 'personal') return fail('email', t.errors.personal(check.domain))
      return fail('email', check.reason === 'empty' ? t.errors.empty : t.errors.format)
    }
    if (!consent.current?.checked) return fail('consent', t.errors.consent)

    setStatus('submitting')
    setMessage('')
    setInvalid(null)
    try {
      await submitRegistration({
        email: check.email,
        source,
        consent: true,
        website: honeypot.current?.value ?? '',
        elapsedMs: Math.round(performance.now() - startedAt.current),
      })
      setStatus('ok')
      setMessage(t.success(check.email))
      if (email.current) email.current.value = ''
      if (consent.current) consent.current.checked = false
    } catch {
      fail(null, t.errors.failed)
    }
  }

  const submitting = status === 'submitting'

  return (
    <form
      className={`${s.signup} ${stacked ? s.stacked : ''}`}
      id={`form-${id}`}
      noValidate
      onSubmit={onSubmit}
      data-state={invalid === 'email' ? 'error' : undefined}
      aria-busy={submitting || undefined}
    >
      <label htmlFor={`email-${id}`}>{t.label}</label>
      <div className={s.row}>
        <input
          ref={email}
          id={`email-${id}`}
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          placeholder={t.placeholder}
          aria-describedby={`hint-${id} msg-${id}`}
          aria-invalid={invalid === 'email' ? true : status === 'ok' ? false : undefined}
          required
          onInput={clearError}
        />
        <button className="btn btn-primary" type="submit" aria-disabled={submitting || undefined}>
          {submitting ? t.submitting : t.submit}
        </button>
      </div>
      <p className={s.hint} id={`hint-${id}`}>
        {t.hint}
      </p>
      <div className={s.consent}>
        <input
          ref={consent}
          id={`consent-${id}`}
          name="consent"
          type="checkbox"
          required
          aria-invalid={invalid === 'consent' || undefined}
          aria-describedby={`msg-${id}`}
          onChange={clearError}
        />
        <label htmlFor={`consent-${id}`}>
          {t.consentBefore}
          {privacyNoticeUrl ? (
            <a href={privacyNoticeUrl} target="_blank" rel="noopener">
              {t.consentLink}
            </a>
          ) : (
            t.consentLink
          )}
          {t.consentAfter}
        </label>
      </div>
      <div className={s.honeypot} aria-hidden="true">
        <label htmlFor={`website-${id}`}>{t.honeypotLabel}</label>
        <input
          ref={honeypot}
          id={`website-${id}`}
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
        />
      </div>
      <p
        className={`${s.msg} ${status === 'error' ? s.error : ''} ${status === 'ok' ? s.ok : ''}`}
        id={`msg-${id}`}
        role="status"
        aria-live="polite"
      >
        {message}
      </p>
    </form>
  )
}
