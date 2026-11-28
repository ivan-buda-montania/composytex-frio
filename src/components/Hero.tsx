import { content } from '../content/es-MX'
import { SignupForm } from './SignupForm'
import { PinIcon } from './svg/icons'
import { TruckScene } from './svg/TruckScene'
import s from './Hero.module.css'

const t = content.hero

export function Hero() {
  return (
    <section className={s.hero} id="inicio" aria-labelledby="hero-title">
      <svg
        className={s.motifs}
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        <use href="#bgflake" x="70" y="200" />
        <use href="#bgmol" x="1360" y="150" />
        <use href="#bgbox" x="90" y="760" />
        <use href="#bgpin" x="700" y="820" />
        <use href="#bgmol" x="620" y="120" />
        <path
          d="M90 810C90 860 150 880 210 870"
          stroke="#E3ECF9"
          strokeWidth="3"
          strokeDasharray="2 12"
          strokeLinecap="round"
          fill="none"
        />
      </svg>
      <div className="wrap">
        <div className={s.grid}>
          <div className={s.copy}>
            <span className={`pill ${s.pill}`}>{t.pill}</span>
            <h1 className={s.title} id="hero-title">
              {t.titleStart}
              <span>{t.titleAccent}</span>
            </h1>
            <p className={`lead ${s.lead}`}>{t.lead}</p>

            <SignupForm id="hero" source="inicio" />

            <p className={s.zone}>
              <PinIcon strokeWidth="3.5" />
              {t.zone}
            </p>
          </div>

          <div className={s.scene}>
            <TruckScene />
          </div>
        </div>
      </div>
    </section>
  )
}
