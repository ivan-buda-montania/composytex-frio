import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { SignupForm } from '../../src/components/SignupForm'

function setup() {
  const user = userEvent.setup()
  render(<SignupForm id="hero" source="inicio" />)
  return {
    user,
    email: screen.getByLabelText('Correo institucional'),
    consent: screen.getByRole('checkbox', { name: /Aviso de privacidad/ }),
    submit: screen.getByRole('button', { name: 'Asegura tu lugar en el piloto' }),
    status: screen.getByRole('status'),
  }
}

const respond = (status: number) =>
  vi
    .spyOn(globalThis, 'fetch')
    .mockResolvedValue(new Response(JSON.stringify({ ok: status < 300 }), { status }))

describe('SignupForm', () => {
  it('asks for the email when it is empty', async () => {
    const { user, email, submit, status } = setup()
    await user.click(submit)
    expect(status).toHaveTextContent('Escribe tu correo institucional.')
    expect(email).toHaveAttribute('aria-invalid', 'true')
    expect(email).toHaveFocus()
  })

  it('explains the expected format', async () => {
    const { user, email, submit, status } = setup()
    await user.type(email, 'nombre@empresa')
    await user.click(submit)
    expect(status).toHaveTextContent('Revisa el formato del correo, por ejemplo: nombre@tuempresa.com.mx')
  })

  it('rejects personal email providers, naming the domain', async () => {
    const { user, email, submit, status } = setup()
    await user.type(email, 'ana@Gmail.com')
    await user.click(submit)
    expect(status).toHaveTextContent('Usa tu correo institucional, no uno personal (gmail.com).')
  })

  it('clears the error as soon as the visitor types again', async () => {
    const { user, email, submit, status } = setup()
    await user.click(submit)
    await user.type(email, 'a')
    expect(status).toBeEmptyDOMElement()
    expect(email).not.toHaveAttribute('aria-invalid')
  })

  it('requires the privacy consent before sending', async () => {
    const fetch = respond(201)
    const { user, email, consent, submit, status } = setup()
    await user.type(email, 'ana@laboratorio.mx')
    await user.click(submit)
    expect(status).toHaveTextContent('Acepta el aviso de privacidad para continuar.')
    expect(consent).toHaveFocus()
    expect(fetch).not.toHaveBeenCalled()
  })

  it('sends the registration and confirms it', async () => {
    const fetch = respond(201)
    const { user, email, consent, submit, status } = setup()
    await user.type(email, ' Ana@Laboratorio.MX ')
    await user.click(consent)
    await user.click(submit)

    await waitFor(() =>
      expect(status).toHaveTextContent(
        '¡Listo! Apartamos tu lugar en el piloto. Te escribiremos a ana@laboratorio.mx.',
      ),
    )
    const [url, init] = fetch.mock.calls[0]!
    expect(url).toBe('/api/registros')
    expect(JSON.parse(init!.body as string)).toMatchObject({
      email: 'ana@laboratorio.mx',
      source: 'inicio',
      consent: true,
      website: '',
    })
    expect(email).toHaveValue('')
    expect(consent).not.toBeChecked()
  })

  it('reports a failed request without losing what was typed', async () => {
    respond(500)
    const { user, email, consent, submit, status } = setup()
    await user.type(email, 'ana@laboratorio.mx')
    await user.click(consent)
    await user.click(submit)
    await waitFor(() =>
      expect(status).toHaveTextContent('No pudimos registrar tu correo. Intenta de nuevo en unos minutos.'),
    )
    expect(email).toHaveValue('ana@laboratorio.mx')
  })

  it('shows a loading state while sending', async () => {
    let resolve!: (r: Response) => void
    vi.spyOn(globalThis, 'fetch').mockReturnValue(new Promise((r) => (resolve = r)))
    const { user, email, consent, submit } = setup()
    await user.type(email, 'ana@laboratorio.mx')
    await user.click(consent)
    await user.click(submit)
    expect(submit).toHaveTextContent('Enviando…')
    expect(submit).toHaveAttribute('aria-disabled', 'true')
    resolve(new Response('{}', { status: 201 }))
    await waitFor(() => expect(submit).toHaveTextContent('Asegura tu lugar en el piloto'))
  })

  it('links the consent label to the privacy notice in a new tab', () => {
    render(<SignupForm id="pilot" source="piloto" />)
    const link = screen.getByRole('link', { name: 'Aviso de privacidad' })
    expect(link).toHaveAttribute('href', '/aviso-de-privacidad.html')
    expect(link).toHaveAttribute('target', '_blank')
  })

  it('hides the honeypot from people and assistive technology', () => {
    const { container } = render(<SignupForm id="pilot" source="piloto" />)
    const honeypot = container.querySelector('input[name="website"]')!
    expect(honeypot).toHaveAttribute('tabindex', '-1')
    expect(honeypot.closest('[aria-hidden="true"]')).not.toBeNull()
  })
})
