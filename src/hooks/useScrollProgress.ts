import { useEffect, useState, type RefObject } from 'react'

export interface RailState {
  /** 0..1, how far the viewport middle has travelled from the first item's center to the last one's. */
  progress: number
  /** Index of the current item, or -1 before the first one. */
  active: number
}

type Box = Pick<DOMRect, 'top' | 'height'>

/** The mockup's rail math, kept pure so it can be tested without a browser. */
export function computeRail(boxes: readonly Box[], viewportHeight: number): RailState {
  const first = boxes[0]
  const last = boxes[boxes.length - 1]
  if (!first || !last) return { progress: 0, active: -1 }

  const mid = viewportHeight * 0.5
  const start = first.top + first.height / 2
  const end = last.top + last.height / 2
  const raw = end === start ? (mid >= start ? 1 : 0) : (mid - start) / (end - start)
  const progress = Math.max(0, Math.min(1, raw))

  let active = -1
  boxes.forEach((box, i) => {
    if (box.top + box.height / 2 <= mid + 1) active = i
  })
  if (progress <= 0 && first.top < viewportHeight) active = 0
  return { progress, active }
}

/**
 * Tracks scroll through the children of `container` (the six capabilities): the rail fill and the
 * active node. Reads layout once per animation frame.
 */
export function useScrollProgress(container: RefObject<HTMLElement | null>): RailState {
  const [state, setState] = useState<RailState>({ progress: 0, active: -1 })

  useEffect(() => {
    let frame = 0
    const update = () => {
      frame = 0
      const items = Array.from(container.current?.children ?? [])
      const next = computeRail(
        items.map((el) => el.getBoundingClientRect()),
        window.innerHeight,
      )
      setState((prev) => (prev.progress === next.progress && prev.active === next.active ? prev : next))
    }
    const request = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    window.addEventListener('scroll', request, { passive: true })
    window.addEventListener('resize', request)
    update()
    return () => {
      window.removeEventListener('scroll', request)
      window.removeEventListener('resize', request)
      if (frame) cancelAnimationFrame(frame)
    }
  }, [container])

  return state
}
