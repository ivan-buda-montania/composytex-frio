// Isometric hero scene from the mockup (shapes and coordinates unchanged): the truck takes the
// insulated box from the lab (A) to the clinic (B) and the box comes back to be reused.
import { content } from '../../content/es-MX'
import s from './TruckScene.module.css'

const t = content.hero.scene

export function TruckScene() {
  return (
    <svg
      className={s.scene}
      viewBox="30 80 1044 626"
      fill="none"
      role="img"
      aria-label={t.label}
      fontFamily="'Inter','Segoe UI',Arial,sans-serif"
    >
      <defs>
        <linearGradient id="roadTop" x1="0" y1="1" x2="1" y2="0">
          <stop offset="0" stopColor="#D9E1EE" />
          <stop offset="1" stopColor="#E9EEF6" />
        </linearGradient>
        <linearGradient id="cabSide" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2A6FEA" />
          <stop offset="1" stopColor="#1650BF" />
        </linearGradient>
        <linearGradient id="glass" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#E6F0FF" />
          <stop offset="1" stopColor="#8DB6F5" />
        </linearGradient>
        <radialGradient id="pinGrad" cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#5C95F5" />
          <stop offset="0.6" stopColor="#1F63E0" />
          <stop offset="1" stopColor="#0E3E9E" />
        </radialGradient>
        <radialGradient id="pinGradDark" cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#3B5F96" />
          <stop offset="0.6" stopColor="#0A2A5E" />
          <stop offset="1" stopColor="#051A3D" />
        </radialGradient>
        <linearGradient id="thermoTube" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#FFFFFF" />
          <stop offset="0.5" stopColor="#EEF4FD" />
          <stop offset="1" stopColor="#C9D9F2" />
        </linearGradient>
        <linearGradient id="thermoLiquid" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#5C95F5" />
          <stop offset="1" stopColor="#1650BF" />
        </linearGradient>
        <filter id="soft" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="10" />
        </filter>
        <filter id="lift" x="-20%" y="-20%" width="140%" height="160%">
          <feDropShadow dx="0" dy="10" stdDeviation="12" floodColor="#0A2A5E" floodOpacity="0.14" />
        </filter>
        <marker
          id="retArrow"
          viewBox="0 0 12 12"
          refX="7"
          refY="6"
          markerWidth="9"
          markerHeight="9"
          orient="auto-start-reverse"
        >
          <path
            d="M2 2L10 6L2 10"
            fill="none"
            stroke="#1F63E0"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </marker>
      </defs>

      <ellipse
        cx="540"
        cy="430"
        rx="470"
        ry="150"
        fill="#EEF3FA"
        transform="rotate(-30 540 430)"
        filter="url(#soft)"
        opacity="0.8"
      />

      {/* Retorno de la caja */}
      <path
        d="M905 410C990 610 640 730 300 640"
        stroke="#1F63E0"
        strokeWidth="4"
        strokeLinecap="round"
        strokeDasharray="14 12"
        markerEnd="url(#retArrow)"
      />
      <g filter="url(#lift)">
        <rect
          x="536"
          y="640"
          width="444"
          height="56"
          rx="28"
          fill="#FFFFFF"
          stroke="#DCE6F5"
          strokeWidth="2"
        />
      </g>
      <g
        transform="translate(562 652)"
        stroke="#1F63E0"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      >
        <path d="M4 16a12 12 0 0 1 21-8l3 3" />
        <path d="M28 4v7h-7" />
        <path d="M28 16a12 12 0 0 1-21 8l-3-3" />
        <path d="M4 28v-7h7" />
      </g>
      <text x="608" y="676" fontSize="22" fontWeight="600" fill="#0A2A5E">
        {t.returns}
      </text>

      {/* Carretera */}
      <polygon points="290.5,582.8 856.5,255.9 856.5,264.6 290.5,591.4" fill="#BAC7DA" />
      <polygon points="223.5,544.0 290.5,582.8 290.5,591.4 223.5,552.6" fill="#CBD5E4" />
      <polygon points="223.5,544.0 290.5,582.8 856.5,255.9 789.5,217.2" fill="url(#roadTop)" />
      {/* Ruta punteada A → B */}
      <path
        className={s['route-flow']}
        d="M257 563.4L823 236.5"
        stroke="#1F63E0"
        strokeWidth="5"
        strokeDasharray="2 12"
        strokeLinecap="round"
      />

      {/* Punto A: laboratorio */}
      <ellipse
        cx="200"
        cy="470"
        rx="150"
        ry="40"
        transform="rotate(-30 200 470)"
        fill="#0A2A5E"
        opacity="0.10"
        filter="url(#soft)"
      />
      <polygon points="96.9,453.8 197.4,511.8 197.4,391.4 96.9,333.4" fill="#DCE7F7" />
      <polygon points="286.8,460.2 197.4,511.8 197.4,391.4 286.8,339.8" fill="#BED1EE" />
      <polygon points="186.2,281.8 286.8,339.8 197.4,391.4 96.9,333.4" fill="#F5F8FE" />
      <polygon points="149.0,333.4 193.7,359.2 193.7,342.0 149.0,316.1" fill="#DCE7F7" />
      <polygon points="234.6,335.5 193.7,359.2 193.7,342.0 234.6,318.3" fill="#BED1EE" />
      <polygon points="190.0,292.5 234.6,318.3 193.7,342.0 149.0,316.1" fill="#FFFFFF" />
      <g transform="matrix(0.745 -0.43 0 0.86 197.4 391.4)">
        <rect x="12" y="18" width="26" height="22" rx="2" fill="url(#glass)" />
        <rect x="47" y="18" width="26" height="22" rx="2" fill="url(#glass)" />
        <rect x="82" y="18" width="26" height="22" rx="2" fill="url(#glass)" />
        <rect x="12" y="56" width="26" height="22" rx="2" fill="url(#glass)" />
        <rect x="47" y="56" width="26" height="22" rx="2" fill="url(#glass)" />
        <rect x="82" y="56" width="26" height="22" rx="2" fill="url(#glass)" />
        <rect x="12" y="94" width="26" height="22" rx="2" fill="url(#glass)" />
        <rect x="47" y="94" width="26" height="22" rx="2" fill="url(#glass)" />
        <rect x="82" y="94" width="26" height="22" rx="2" fill="url(#glass)" />
      </g>
      <g transform="matrix(0.745 0.43 0 0.86 96.9 333.4)">
        <rect x="0" y="0" width="135" height="10" fill="#1F63E0" />
        <rect x="22" y="30" width="90" height="34" rx="4" fill="#FFFFFF" />
        <text
          x="67"
          y="54"
          textAnchor="middle"
          fontFamily="'Space Grotesk','Segoe UI',Arial,sans-serif"
          fontSize="20"
          fontWeight="700"
          fill="#1F63E0"
        >
          {t.lab}
        </text>
        <rect x="50" y="88" width="36" height="52" rx="2" fill="#0A2A5E" />
        <rect x="54" y="92" width="12" height="44" fill="url(#glass)" />
        <rect x="70" y="92" width="12" height="44" fill="url(#glass)" />
      </g>

      {/* Punto B: clínica / hospital */}
      <ellipse
        cx="895"
        cy="320"
        rx="130"
        ry="36"
        transform="rotate(-30 895 320)"
        fill="#0A2A5E"
        opacity="0.10"
        filter="url(#soft)"
      />
      <polygon points="800.7,335.5 893.8,389.2 893.8,294.6 800.7,240.9" fill="#DCE7F7" />
      <polygon points="983.1,337.6 893.8,389.2 893.8,294.6 983.1,243.0" fill="#BED1EE" />
      <polygon points="890.0,189.3 983.1,243.0 893.8,294.6 800.7,240.9" fill="#F5F8FE" />
      <g transform="matrix(0.745 -0.43 0 0.86 893.8 294.6)">
        <rect x="14" y="22" width="40" height="30" rx="2" fill="url(#glass)" />
        <rect x="66" y="22" width="40" height="30" rx="2" fill="url(#glass)" />
        <rect x="14" y="66" width="40" height="30" rx="2" fill="url(#glass)" />
        <rect x="66" y="66" width="40" height="30" rx="2" fill="url(#glass)" />
      </g>
      <g transform="matrix(0.745 0.43 0 0.86 800.7 240.9)">
        <rect x="0" y="0" width="125" height="10" fill="#1F63E0" />
        <rect x="14" y="22" width="40" height="40" rx="6" fill="#1F63E0" />
        <path d="M34 30V54M22 42H46" stroke="#FFFFFF" strokeWidth="7" strokeLinecap="round" />
        <text
          x="62"
          y="49"
          fontFamily="'Space Grotesk','Segoe UI',Arial,sans-serif"
          fontSize="15"
          fontWeight="700"
          fill="#0A2A5E"
        >
          {t.clinic}
        </text>
        <rect x="44" y="72" width="38" height="38" rx="2" fill="#0A2A5E" />
        <rect x="48" y="76" width="13" height="34" fill="url(#glass)" />
        <rect x="65" y="76" width="13" height="34" fill="url(#glass)" />
      </g>

      {/* Camión de reparto (animado) */}
      <g className={s['truck-move']}>
        <ellipse
          cx="545"
          cy="410"
          rx="110"
          ry="30"
          transform="rotate(-30 545 410)"
          fill="#0A2A5E"
          opacity="0.16"
          filter="url(#soft)"
        />
        <polygon points="581.0,336.8 625.6,362.6 506.5,431.4 461.8,405.6" fill="#0A2A5E" />
        <polygon points="625.6,369.5 506.5,438.3 506.5,431.4 625.6,362.6" fill="#071E45" />
        <polygon points="461.8,412.5 506.5,438.3 506.5,431.4 461.8,405.6" fill="#0A2A5E" />
        <polygon points="625.6,364.3 589.9,384.9 589.9,340.2 625.6,319.6" fill="url(#cabSide)" />
        <polygon points="581.0,293.8 625.6,319.6 589.9,340.2 545.2,314.4" fill="#5C95F5" />
        <g transform="matrix(0.745 -0.43 0 0.86 589.9 340.2)">
          <path d="M20 6H40L46 26H20Z" fill="url(#glass)" />
          <rect x="24" y="34" width="10" height="3" rx="1.5" fill="#0A2A5E" />
        </g>
        <polygon points="461.8,407.3 506.5,433.1 506.5,366.0 461.8,340.2" fill="#E6EEFA" />
        <polygon points="588.4,385.8 506.5,433.1 506.5,366.0 588.4,318.7" fill="#CFDDF3" />
        <polygon points="543.7,292.9 588.4,318.7 506.5,366.0 461.8,340.2" fill="#FFFFFF" />
        <path d="M543.7 292.9L588.4 318.7L506.5 366.0L461.8 340.2Z" stroke="#DCE6F5" strokeWidth="1.5" />
        <g transform="matrix(0.745 -0.43 0 0.86 506.5 366.0)">
          <rect x="0" y="60" width="110" height="8" fill="#1F63E0" />
          <text
            x="10"
            y="40"
            fontFamily="'Space Grotesk','Segoe UI',Arial,sans-serif"
            fontSize="15"
            fontWeight="700"
            fill="#0A2A5E"
          >
            {t.truck}
          </text>
          <g transform="translate(94 34)" stroke="#1F63E0" strokeWidth="2.4" strokeLinecap="round">
            <path d="M0 -10V10M-8.7 -5L8.7 5M-8.7 5L8.7 -5" />
          </g>
        </g>
        <g transform="matrix(0.745 0.43 0 0.86 461.8 340.2)">
          <path d="M30 4V74" stroke="#BCCDE8" strokeWidth="2" />
          <rect x="24" y="34" width="4" height="12" rx="2" fill="#8FA6C9" />
          <rect x="32" y="34" width="4" height="12" rx="2" fill="#8FA6C9" />
          <rect x="0" y="60" width="60" height="8" fill="#1F63E0" />
        </g>
        <ellipse cx="525.1" cy="422.4" rx="13.5" ry="8" transform="rotate(-60 525.1 422.4)" fill="#0A2A5E" />
        <ellipse cx="525.1" cy="422.4" rx="6" ry="3.6" transform="rotate(-60 525.1 422.4)" fill="#8FA6C9" />
        <ellipse cx="573.5" cy="394.4" rx="13.5" ry="8" transform="rotate(-60 573.5 394.4)" fill="#0A2A5E" />
        <ellipse cx="573.5" cy="394.4" rx="6" ry="3.6" transform="rotate(-60 573.5 394.4)" fill="#8FA6C9" />
        <ellipse cx="610.8" cy="372.9" rx="13.5" ry="8" transform="rotate(-60 610.8 372.9)" fill="#0A2A5E" />
        <ellipse cx="610.8" cy="372.9" rx="6" ry="3.6" transform="rotate(-60 610.8 372.9)" fill="#8FA6C9" />
        {/* Antena y señal GPS */}
        <path d="M585 312V286" stroke="#1F63E0" strokeWidth="3" strokeLinecap="round" />
        <circle cx="585" cy="281" r="6" fill="#1F63E0" />
        <path
          d="M572.3 268.3A18 18 0 0 1 597.7 268.3M562.4 258.4A32 32 0 0 1 607.6 258.4M552.5 248.5A46 46 0 0 1 617.5 248.5"
          stroke="#1F63E0"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <g filter="url(#lift)">
          <rect
            x="500"
            y="178"
            width="172"
            height="44"
            rx="22"
            fill="#FFFFFF"
            stroke="#DCE6F5"
            strokeWidth="2"
          />
        </g>
        <circle className={s['ping']} cx="524" cy="200" r="12" stroke="#1F63E0" strokeWidth="2" />
        <circle cx="524" cy="200" r="6.5" fill="#1F63E0" />
        <text x="544" y="207" fontSize="19" fontWeight="600" fill="#0A2A5E">
          {t.gps}
        </text>
      </g>

      {/* Temperatura monitoreada */}
      <g transform="translate(-260 -14)">
        <g filter="url(#lift)">
          <rect
            x="300"
            y="110"
            width="236"
            height="140"
            rx="22"
            fill="#FFFFFF"
            stroke="#DCE6F5"
            strokeWidth="2"
          />
        </g>
        <rect
          x="326"
          y="128"
          width="22"
          height="78"
          rx="11"
          fill="url(#thermoTube)"
          stroke="#BCCDE8"
          strokeWidth="2"
        />
        <circle cx="337" cy="214" r="17" fill="url(#thermoLiquid)" />
        <rect
          className={s['thermo-level']}
          x="332"
          y="158"
          width="10"
          height="52"
          rx="5"
          fill="url(#thermoLiquid)"
        />
        <circle cx="331" cy="208" r="5" fill="#FFFFFF" opacity="0.5" />
        <path
          d="M352 146H360M352 166H360M352 186H360"
          stroke="#8FA6C9"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <text x="374" y="164" fontSize="21" fontWeight="700" fill="#0A2A5E">
          {t.tempLine1}
        </text>
        <text x="374" y="192" fontSize="21" fontWeight="700" fill="#0A2A5E">
          {t.tempLine2}
        </text>
        <text x="374" y="222" fontSize="17" fontWeight="500" fill="#3C5A8A">
          {t.tempLine3}
        </text>
      </g>

      {/* Marcador A */}
      <g className={s['pin-bob']}>
        <ellipse cx="230.9" cy="578.5" rx="22" ry="8" fill="#0A2A5E" opacity="0.22" filter="url(#lift)" />
        <path
          d="M230.9 578.5C230.9 578.5 204 546 204 526A26.9 26.9 0 0 1 257.8 526C257.8 546 230.9 578.5 230.9 578.5Z"
          fill="url(#pinGradDark)"
        />
        <circle cx="230.9" cy="526" r="13" fill="#FFFFFF" />
        <text
          x="230.9"
          y="533"
          textAnchor="middle"
          fontFamily="'Space Grotesk','Segoe UI',Arial,sans-serif"
          fontSize="19"
          fontWeight="700"
          fill="#0A2A5E"
        >
          {t.pointA}
        </text>
      </g>
      <g filter="url(#lift)">
        <rect
          x="40"
          y="604"
          width="200"
          height="50"
          rx="25"
          fill="#FFFFFF"
          stroke="#DCE6F5"
          strokeWidth="2"
        />
      </g>
      <text x="140" y="636" textAnchor="middle" fontSize="21" fontWeight="600" fill="#0A2A5E">
        {t.origin}
      </text>

      {/* Marcador B */}
      <g className={[s['pin-bob'], s['b']].join(' ')}>
        <ellipse cx="849.1" cy="221.6" rx="22" ry="8" fill="#0A2A5E" opacity="0.22" filter="url(#lift)" />
        <path
          d="M849.1 221.6C849.1 221.6 822 189 822 169A26.9 26.9 0 0 1 875.9 169C875.9 189 849.1 221.6 849.1 221.6Z"
          fill="url(#pinGrad)"
        />
        <circle cx="849.1" cy="169" r="13" fill="#FFFFFF" />
        <text
          x="849.1"
          y="176"
          textAnchor="middle"
          fontFamily="'Space Grotesk','Segoe UI',Arial,sans-serif"
          fontSize="19"
          fontWeight="700"
          fill="#1F63E0"
        >
          {t.pointB}
        </text>
      </g>
      <g filter="url(#lift)">
        <rect
          x="852"
          y="88"
          width="212"
          height="48"
          rx="24"
          fill="#FFFFFF"
          stroke="#DCE6F5"
          strokeWidth="2"
        />
      </g>
      <text x="958" y="119" textAnchor="middle" fontSize="20" fontWeight="600" fill="#0A2A5E">
        {t.destination}
      </text>
    </svg>
  )
}
