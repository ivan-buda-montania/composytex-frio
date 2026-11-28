import { content } from '../content/es-MX'
import { revealDelay, useRevealOnScroll } from '../hooks/useRevealOnScroll'
import { ClientGlyph } from './svg/icons'
import s from './Clients.module.css'

const t = content.clients
type Client = (typeof t.items)[number]

// Revealed blocks before this section: carry card, capabilities head and six capability cards.
const FIRST_REVEAL = 8

export function Clients() {
  const [headRef, headClass] = useRevealOnScroll<HTMLDivElement>(revealDelay(FIRST_REVEAL))
  return (
    <section className={`section ${s.clients}`} id="clientes" aria-labelledby="clients-title">
      <div className="wrap">
        <div ref={headRef} className={`section-head ${headClass}`}>
          <span className="eyebrow">{t.eyebrow}</span>
          <h2 id="clients-title">{t.title}</h2>
          <p className="lead">{t.lead}</p>
        </div>

        <div className={s.grid}>
          {t.items.map((item, i) => (
            <ClientCard key={item.icon} item={item} index={FIRST_REVEAL + 1 + i} />
          ))}
        </div>
      </div>
    </section>
  )
}

function ClientCard({ item, index }: { item: Client; index: number }) {
  const [revealRef, revealClass] = useRevealOnScroll<HTMLElement>(revealDelay(index))
  const wide = 'wide' in item && item.wide
  const icon = (
    <div className={s.ico}>
      <ClientGlyph name={item.icon} />
    </div>
  )
  return (
    <article ref={revealRef} className={`${s.card} ${wide ? s.wide : ''} ${revealClass}`}>
      {icon}
      {wide ? (
        <div>
          <h3>{item.title}</h3>
          <p>{item.text}</p>
        </div>
      ) : (
        <>
          <h3>{item.title}</h3>
          <p>{item.text}</p>
        </>
      )}
    </article>
  )
}
