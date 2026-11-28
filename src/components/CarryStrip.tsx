import { content } from '../content/es-MX'
import { useRevealOnScroll } from '../hooks/useRevealOnScroll'
import { ProductGlyph } from './svg/icons'
import s from './CarryStrip.module.css'

const t = content.carry

/** "Qué transportamos": the card that overlaps the bottom of the hero. */
export function CarryStrip() {
  const [revealRef, revealClass] = useRevealOnScroll<HTMLDivElement>(0)
  return (
    <div className={s.carry}>
      <div className="wrap">
        <div ref={revealRef} className={`${s.card} ${revealClass}`}>
          <div className={s.intro}>
            <span className="eyebrow">{t.eyebrow}</span>
            <h2>{t.title}</h2>
          </div>
          {t.items.map((item) => (
            <div key={item.icon} className={s.item}>
              <ProductGlyph name={item.icon} />
              <div>
                <h3>{item.label}</h3>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
