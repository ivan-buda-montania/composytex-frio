import { act, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { Capabilities } from '../../src/components/Capabilities'

describe('Capabilities', () => {
  it('fills the rail and marks the current capability as you scroll', async () => {
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation((cb) => {
      cb(0)
      return 1
    })
    Object.defineProperty(window, 'innerHeight', { configurable: true, value: 1000 })
    let scroll = 0
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (this: HTMLElement) {
      const i = Number(this.id.replace('cap-', '')) - 1
      return { top: 600 + i * 328 - scroll, height: 300 } as DOMRect
    })

    render(<Capabilities />)
    const fill = screen.getByTestId('rail-fill')
    const steps = screen.getByRole('list', { name: 'Progreso de capacidades' })
    expect(fill.style.height).toBe('0%')
    expect(steps.querySelector('[aria-current="step"]')).toHaveTextContent('Ecológico y reutilizable')

    // Scroll until card 4 (index 3) is centered in the viewport
    scroll = 600 + 150 + 3 * 328 - 500
    await act(async () => void window.dispatchEvent(new Event('scroll')))
    expect(fill.style.height).toBe('60%')
    expect(steps.querySelector('[aria-current="step"]')).toHaveTextContent('GPS y rastreo')
    expect(document.getElementById('cap-4')?.className).toContain('active')
  })
})
