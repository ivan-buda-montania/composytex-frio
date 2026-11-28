import { describe, expect, it } from 'vitest'
import { computeRail } from '../../src/hooks/useScrollProgress'

// Six 300 px cards, 28 px apart, starting `offset` px from the top of a 1000 px viewport (middle at 500).
const cards = (offset: number) =>
  Array.from({ length: 6 }, (_, i) => ({ top: offset + i * 328, height: 300 }))

describe('computeRail', () => {
  it('is empty and on the first node while the cards are still below the middle', () => {
    expect(computeRail(cards(600), 1000)).toEqual({ progress: 0, active: 0 })
  })

  it('has no active node while the section is out of view', () => {
    expect(computeRail(cards(1200), 1000)).toEqual({ progress: 0, active: -1 })
  })

  it('advances with the card that crossed the middle', () => {
    // card 3 (index 2) centered at 500
    const state = computeRail(cards(500 - 150 - 2 * 328), 1000)
    expect(state.active).toBe(2)
    expect(state.progress).toBeCloseTo(2 / 5)
  })

  it('is full on the last card and stays full after it', () => {
    expect(computeRail(cards(500 - 150 - 5 * 328), 1000)).toEqual({ progress: 1, active: 5 })
    expect(computeRail(cards(-4000), 1000)).toEqual({ progress: 1, active: 5 })
  })

  it('handles an empty list', () => {
    expect(computeRail([], 1000)).toEqual({ progress: 0, active: -1 })
  })
})
