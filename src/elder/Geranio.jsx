import { useStore, geraniumGrowth, GERANIUM_FULL } from '../lib/store'
import { useT } from '../lib/i18n'

// A geranium that grows with each day Rosa opens the app and each activity
// she joins. It never wilts: if she misses days it simply waits.
function Plant({ step }) {
  const top = 104 - step * 10 // stem tip y
  const leaves = [
    { y: 96, side: -1 },
    { y: 90, side: 1 },
    { y: 80, side: -1 },
    { y: 70, side: 1 },
    { y: 60, side: -1 },
    { y: 50, side: 1 },
  ].slice(0, Math.max(0, step - (step >= GERANIUM_FULL ? 1 : 0)))
  const bloom = step >= GERANIUM_FULL
  const bud = step === GERANIUM_FULL - 1
  const petals = [
    [0, 0], [-9, 3], [9, 3], [-5, -7], [5, -7], [-11, -5], [11, -5], [0, -12], [-4, 8], [4, 8],
  ]

  return (
    <svg viewBox="0 0 120 150" className="plant" aria-hidden="true">
      {step > 0 && <path d={`M60 108 C 58 ${top + 20}, 62 ${top + 10}, 60 ${top}`} stroke="#3f7d3a" strokeWidth="4" fill="none" strokeLinecap="round" />}
      {leaves.map((l, i) => (
        <g key={i} transform={`translate(60 ${l.y}) scale(${l.side} 1)`}>
          <path d="M0 0 C 8 -10, 24 -10, 28 -2 C 22 6, 8 6, 0 0 Z" fill={i % 2 ? '#4c9a44' : '#3f8a39'} />
          <path d="M2 -1 L 22 -3" stroke="#2f6b2b" strokeWidth="1.2" />
        </g>
      ))}
      {bud && <circle cx="60" cy={top - 3} r="5" fill="#d23a4a" />}
      {bloom &&
        petals.map(([x, y], i) => (
          <circle key={i} cx={60 + x} cy={top - 6 + y} r="7" fill={i % 3 === 0 ? '#e0485a' : '#cf2f43'} />
        ))}
      {bloom && <circle cx="60" cy={top - 6} r="3" fill="#ffd166" />}
      {step === 0 && <ellipse cx="60" cy="106" rx="4" ry="3" fill="#6b4a2e" />}
      <path d="M34 108 H86 L80 144 H40 Z" fill="#c4623a" />
      <rect x="31" y="104" width="58" height="9" rx="2" fill="#a94f2d" />
    </svg>
  )
}

export default function Geranio() {
  const s = useStore()
  const t = useT()
  const step = geraniumGrowth(s)
  const left = GERANIUM_FULL - step
  const msg = left <= 0 ? t('ger.bloom') : t(left === 1 ? 'ger.left1' : 'ger.leftN', { n: left })

  return (
    <section className="geranium" aria-label={t('ger.title')}>
      <Plant step={step} />
      <div className="ger-text">
        <h2 className="sect-title">{t('ger.title')}</h2>
        <p className="ger-msg">{msg}</p>
        <div className="ger-bar" role="progressbar" aria-valuemin={0} aria-valuemax={GERANIUM_FULL} aria-valuenow={step}>
          {Array.from({ length: GERANIUM_FULL }, (_, i) => (
            <span key={i} className={i < step ? 'on' : ''} />
          ))}
        </div>
        <p className="muted small">{t('ger.grow')}</p>
      </div>
    </section>
  )
}
