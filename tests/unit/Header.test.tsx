import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { Header } from '../../src/components/Header'
import { MockIntersectionObserver } from './setup'

function renderWithSections() {
  const sections = ['inicio', 'capacidades', 'clientes', 'piloto'].map((id) => {
    const el = document.createElement('section')
    el.id = id
    document.body.append(el)
    return el
  })
  const view = render(<Header />)
  return { ...view, sections, cleanupSections: () => sections.forEach((s) => s.remove()) }
}

describe('Header', () => {
  it('opens and closes the mobile menu', async () => {
    const user = userEvent.setup()
    render(<Header />)
    const button = screen.getByRole('button', { name: 'Abrir menú' })
    expect(button).toHaveAttribute('aria-expanded', 'false')

    await user.click(button)
    expect(button).toHaveAttribute('aria-expanded', 'true')
    expect(button).toHaveAccessibleName('Cerrar menú')

    await user.click(button)
    expect(button).toHaveAttribute('aria-expanded', 'false')
  })

  it('closes the menu with Escape and returns focus to the button', async () => {
    const user = userEvent.setup()
    render(<Header />)
    const button = screen.getByRole('button', { name: 'Abrir menú' })
    await user.click(button)
    await user.tab()
    await user.keyboard('{Escape}')
    expect(button).toHaveAttribute('aria-expanded', 'false')
    expect(button).toHaveFocus()
  })

  it('closes the menu when a section link is chosen', async () => {
    const user = userEvent.setup()
    render(<Header />)
    const button = screen.getByRole('button', { name: 'Abrir menú' })
    await user.click(button)
    await user.click(screen.getByRole('link', { name: 'Capacidades' }))
    expect(button).toHaveAttribute('aria-expanded', 'false')
  })

  it('marks the tab of the section in view', () => {
    const { sections, cleanupSections } = renderWithSections()
    const nav = screen.getByRole('navigation', { name: 'Secciones' })
    const io = MockIntersectionObserver.instances.find((o) => o.options?.rootMargin === '-45% 0px -50% 0px')
    expect(io?.targets.size).toBe(4)

    act(() => MockIntersectionObserver.intersect(sections[2]!))
    const current = nav.querySelectorAll('[aria-current="true"]')
    expect(current).toHaveLength(1)
    expect(current[0]).toHaveTextContent('Para quién es')
    cleanupSections()
  })
})
