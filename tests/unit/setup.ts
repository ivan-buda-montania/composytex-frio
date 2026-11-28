import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach, vi } from 'vitest'

afterEach(() => {
  cleanup()
  MockIntersectionObserver.instances = []
  vi.restoreAllMocks()
})

// jsdom has neither matchMedia nor IntersectionObserver.
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: (query: string) => ({
    matches: false,
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
  }),
})

export class MockIntersectionObserver {
  static instances: MockIntersectionObserver[] = []
  readonly targets = new Set<Element>()
  constructor(
    readonly callback: IntersectionObserverCallback,
    readonly options?: IntersectionObserverInit,
  ) {
    MockIntersectionObserver.instances.push(this)
  }
  observe = (el: Element) => void this.targets.add(el)
  unobserve = (el: Element) => void this.targets.delete(el)
  disconnect = () => this.targets.clear()
  takeRecords = () => []

  /** Tells every observer watching `el` that it entered the observed area. */
  static intersect(el: Element) {
    for (const io of MockIntersectionObserver.instances) {
      if (!io.targets.has(el)) continue
      io.callback(
        [{ target: el, isIntersecting: true } as IntersectionObserverEntry],
        io as unknown as IntersectionObserver,
      )
    }
  }
}
Object.defineProperty(window, 'IntersectionObserver', { writable: true, value: MockIntersectionObserver })
