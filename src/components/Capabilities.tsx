import { useLayoutEffect, useRef } from 'react'
import { content } from '../content/es-MX'
import { revealDelay, useRevealOnScroll } from '../hooks/useRevealOnScroll'
import { useScrollProgress } from '../hooks/useScrollProgress'
import { CapabilityGlyph } from './svg/icons'
import s from './Capabilities.module.css'

const t = content.capabilities
type Capability = (typeof t.items)[number]

// Server-side rendering has no layout; this hook only runs in the browser.
const useBrowserLayoutEffect = typeof window === 'undefined' ? () => {} : useLayoutEffect

/** Six capabilities with a sticky rail that fills as you scroll and marks the current one. */
export function Capabilities() {
  const [headRef, headClass] = useRevealOnScroll<HTMLDivElement>(revealDelay(1))
  const caps = useRef<HTMLDivElement>(null)
  const fill = useRef<HTMLDivElement>(null)
  const { progress, active } = useScrollProgress(caps)

  // Written to the DOM directly: a style attribute in the prerendered HTML would break the CSP.
  useBrowserLayoutEffect(() => {
    if (fill.current) fill.current.style.height = `${progress * 100}%`
  }, [progress])

  return (
    <section className="section" id="capacidades" aria-labelledby="caps-title">
      <div className="wrap">
        <div ref={headRef} className={`section-head ${headClass}`}>
          <span className="eyebrow">{t.eyebrow}</span>
          <h2 id="caps-title">{t.title}</h2>
          <p className="lead">{t.lead}</p>
        </div>

        <div className={s.grid}>
          <div className={s.rail}>
            <div className={s.track}>
              <div ref={fill} className={s.fill} data-testid="rail-fill" />
              <ol className={s.steps} aria-label={t.railLabel}>
                {t.items.map((item, i) => (
                  <li key={item.icon} className={i === active ? s.active : i < active ? s.done : undefined}>
                    <a href={`#cap-${i + 1}`} aria-current={i === active ? 'step' : undefined}>
                      <span className={s.node}>{i + 1}</span>
                      <span className={s.stepLabel}>{item.step}</span>
                    </a>
                  </li>
                ))}
              </ol>
            </div>
          </div>

          <div ref={caps} className={s.caps}>
            {t.items.map((item, i) => (
              <CapabilityCard key={item.icon} item={item} index={i} active={i === active} />
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

function CapabilityCard({ item, index, active }: { item: Capability; index: number; active: boolean }) {
  // The section head is the 2nd revealed block of the page; cards follow it.
  const [revealRef, revealClass] = useRevealOnScroll<HTMLDivElement>(revealDelay(index + 2))
  return (
    <article className={`${s.cap} ${active ? s.active : ''}`} id={`cap-${index + 1}`}>
      <div ref={revealRef} className={`${s.card} ${revealClass}`}>
        <div className={s.art}>
          <CapabilityGlyph name={item.icon} />
        </div>
        <div>
          <span className={s.num}>{item.number}</span>
          <h3>{item.title}</h3>
          <p>{item.text}</p>
          <div className={s.tags}>
            {item.tags.map((tag) => (
              <span key={tag} className={s.tag}>
                {tag}
              </span>
            ))}
          </div>
        </div>
      </div>
    </article>
  )
}
