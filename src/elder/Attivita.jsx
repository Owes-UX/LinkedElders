import { useStore, toggleJoin, sendCongrats } from '../lib/store'
import { Badges, useActivityList, useGroups } from './Feed'
import { useT } from '../lib/i18n'
import { Check } from '../lib/icons'
import { ScreenHeader, Skeleton } from './ui'
import { useHome } from '../lib/api'

// Weekly board: only the top 3 are shown, nobody is ever shown last.
function WeekBoard() {
  const s = useStore()
  const t = useT()
  const mine = s.rosaWeekBase + s.joined.length
  const all = [...s.neighbours, { id: 'me', name: t('lb.you'), count: mine }]
  const top = all.sort((a, b) => b.count - a.count).slice(0, 3)
  const countLabel = (n) => t(n === 1 ? 'lb.count1' : 'lb.countN', { n })

  return (
    <section className="sect">
      <h2 className="sect-title">{t('lb.title')}</h2>
      <p className="you-line">{t(mine === 1 ? 'lb.you1' : 'lb.youN', { n: mine })}</p>
      <ul className="board">
        {top.map((p) => {
          const sent = s.congrats.includes(p.id)
          return (
            <li key={p.id} className={p.id === 'me' ? 'is-me' : ''}>
              <span className="who">
                <strong>{p.name}</strong>
                <span className="muted small">{countLabel(p.count)}</span>
              </span>
              {p.id !== 'me' && (
                <button
                  className={`btn ${sent ? 'btn-ok' : 'btn-line'}`}
                  onClick={() => sendCongrats(p.id)}
                  disabled={sent}
                >
                  {sent && <Check />}
                  {sent ? t('lb.sent') : t('lb.congrats')}
                </button>
              )}
            </li>
          )
        })}
      </ul>
      <p className="muted small">{t('lb.reset')}</p>
    </section>
  )
}

function Groups({ openPage }) {
  const t = useT()
  const groups = useGroups()
  if (!groups.length) return null
  return (
    <section className="sect">
      <h2 className="sect-title">{t('groups.title')}</h2>
      <ul className="news">
        {groups.map((g) => (
          <li key={g.id}>
            <span className="ntitle">{g.title}</span>
            {g.description && <span>{g.description}</span>}
            {g.link && (
              <button className="more" onClick={() => openPage(g.link, g.title)}>
                {t('groups.open')}
              </button>
            )}
          </li>
        ))}
      </ul>
    </section>
  )
}

export default function Attivita({ openPage }) {
  const s = useStore()
  const t = useT()
  const list = useActivityList()
  const home = useHome()
  if (!home) {
    return (
      <>
        <ScreenHeader title={t('act.title')} speakText="" />
        <div className="sect" aria-busy="true">
          <Skeleton lines={3} />
        </div>
        <div className="sect">
          <Skeleton lines={3} />
        </div>
      </>
    )
  }

  return (
    <>
      <ScreenHeader title={t('act.title')} speakText={list.map((a) => `${a.title}, ${a.when}, ${a.where}.`).join(' ')} />
      {list.map((a) => {
        const joined = s.joined.includes(a.id)
        return (
          <section key={a.id} className="sect">
            <p className="when">
              {[a.kind && a.kind !== 'attivita' ? t('kind.' + a.kind) : '', a.when].filter(Boolean).join(' · ')}
            </p>
            <p className="sect-title">{a.title}</p>
            {a.item && <Badges item={a.item} />}
            {a.where && <p>{a.where}</p>}
            {a.with && <p className="muted">{a.with}</p>}
            {a.link && (
              <button className="more" onClick={() => openPage(a.link, a.title)}>
                {t('news.open')}
              </button>
            )}
            <button
              className={`btn btn-block ${joined ? 'btn-ok' : 'btn-ink'}`}
              onClick={() => toggleJoin(a.id)}
              aria-pressed={joined}
            >
              {joined && <Check />}
              {joined ? t('joined') : t('join')}
            </button>
          </section>
        )
      })}
      <Groups openPage={openPage} />
      <WeekBoard />
    </>
  )
}
