import { content } from '../content/es-MX'
import { revealDelay, useRevealOnScroll } from '../hooks/useRevealOnScroll'
import { PILOT_FORM_ID } from './ids'
import { SignupForm } from './SignupForm'
import { PinIcon } from './svg/icons'
import s from './Pilot.module.css'

const t = content.pilot

// Revealed blocks before this one: 8 above the clients section, its head and seven cards.
const FIRST_REVEAL = 16

export function Pilot() {
  const [copyRef, copyClass] = useRevealOnScroll<HTMLDivElement>(revealDelay(FIRST_REVEAL))
  const [cardRef, cardClass] = useRevealOnScroll<HTMLDivElement>(revealDelay(FIRST_REVEAL + 1))
  return (
    <section className={`section on-dark ${s.pilot}`} id="piloto" aria-labelledby="pilot-title">
      <svg className={s.motifs} viewBox="0 0 420 420" aria-hidden="true">
        <g stroke="#1A3F7A" strokeWidth="4" fill="none">
          <path d="M260 80L330 120L330 200L260 240L190 200L190 120Z" />
          <path d="M330 120L395 82M260 240L260 320M190 120L125 82" />
          <circle cx="395" cy="82" r="16" fill="#123569" />
          <circle cx="260" cy="320" r="16" fill="#123569" />
          <circle cx="125" cy="82" r="13" fill="#123569" />
        </g>
      </svg>
      <div className="wrap">
        <div className={s.grid}>
          <div ref={copyRef} className={copyClass}>
            <span className="eyebrow">{t.eyebrow}</span>
            <h2 className={s.title} id="pilot-title">
              {t.title}
            </h2>
            <p className={`lead ${s.lead}`}>{t.lead}</p>
            <div className={s.zone}>
              <PinIcon />
              <div>
                <strong>{t.zoneTitle}</strong>
                <p>{t.zoneText}</p>
              </div>
            </div>
          </div>

          <div ref={cardRef} className={`${s.form} ${cardClass}`} id={PILOT_FORM_ID}>
            <h3>{t.formTitle}</h3>
            <p>{t.formText}</p>
            <SignupForm id="pilot" source="piloto" stacked />
          </div>
        </div>
      </div>
    </section>
  )
}
