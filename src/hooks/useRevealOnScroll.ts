import { useEffect, useRef, useState, type RefObject } from 'react'

type Callback = () => void

// One observer for every revealed element, as in the mockup.
let observer: IntersectionObserver | null = null
const callbacks = new Map<Element, Callback>()

function observe(el: Element, onVisible: Callback) {
  observer ??= new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        callbacks.get(entry.target)?.()
        callbacks.delete(entry.target)
        observer?.unobserve(entry.target)
      }
    },
    { threshold: 0.15, rootMargin: '0px 0px -40px 0px' },
  )
  callbacks.set(el, onVisible)
  observer.observe(el)
  return () => {
    callbacks.delete(el)
    observer?.unobserve(el)
  }
}

/** 0, 1 or 2: the mockup staggers consecutive blocks by 0, 80 and 160 ms. */
export type RevealDelay = 0 | 1 | 2

/**
 * Fades an element in the first time it scrolls into view.
 * Returns the ref to attach and the class names to add (`reveal` plus the visible/delay modifiers).
 * With reduced motion, CSS shows every block right away (global.css).
 */
export function useRevealOnScroll<T extends Element>(delay: RevealDelay = 0): [RefObject<T | null>, string] {
  const ref = useRef<T>(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (typeof IntersectionObserver === 'undefined') {
      const id = setTimeout(() => setVisible(true))
      return () => clearTimeout(id)
    }
    return observe(el, () => setVisible(true))
  }, [])

  const className = ['reveal', delay ? `reveal-d${delay}` : '', visible ? 'is-visible' : '']
    .filter(Boolean)
    .join(' ')
  return [ref, className]
}

/** Delay for the n-th revealed block of the page, matching the mockup's `(i % 3) * 80ms`. */
export const revealDelay = (index: number) => (index % 3) as RevealDelay
