import { useEffect, useState } from 'react'
import {
  useStore,
  guestStatus,
  hhmm,
  acceptRequest,
  closeRequest,
  broadcastScam,
  nextEscalation,
  checkIn,
  clearCheckIn,
  setClock,
  setSettings,
  resetDemo,
  addGrowthDay,
  setEmergency,
  ESCALATION,
  CHECKIN_DEADLINE,
  ELDER_ID,
} from '../lib/store'
import { useT } from '../lib/i18n'
import { familyLabel } from '../elder/ui'
import { N8N_URL } from '../lib/n8n'
import { LIVE, getOpenRequests, postRequestDone } from '../lib/api'

export default function Coordinator({ onLogout }) {
  const s = useStore()
  const t = useT()
  const [, tick] = useState(0)
  useEffect(() => {
    const id = setInterval(() => tick((n) => n + 1), 30000)
    return () => clearInterval(id)
  }, [])

  // With n8n: the Guardian Angel's open requests come from GET /requests
  const [serverReq, setServerReq] = useState(null)
  useEffect(() => {
    if (!LIVE) return
    let alive = true
    const load = () => getOpenRequests().then((r) => alive && r && setServerReq(r))
    load()
    const id = setInterval(load, 10000)
    return () => {
      alive = false
      clearInterval(id)
    }
  }, [])

  const byId = Object.fromEntries(s.guests.map((g) => [g.id, g]))
  const openReqAll = s.requests.filter((r) => r.status !== 'done')
  // when n8n answers, requests it already knows are shown from the server list only
  const openReq = serverReq ? openReqAll.filter((r) => r.serverId == null) : openReqAll
  const TYPE = { help: t('nav.bell'), sos: 'SOS', scam: t('kind.anti-truffe') }
  const sosList = s.emergencies.filter((e) => e.status !== 'closed')
  const missed = s.guests.filter((g) => guestStatus(g, s) === 'missed')
  const count = (st) => s.guests.filter((g) => guestStatus(g, s) === st).length

  const stats = [
    { n: count('ok'), label: t('co.statOk'), tone: 'ok' },
    { n: count('waiting'), label: t('co.statWaiting'), tone: 'wait' },
    { n: count('missed'), label: t('co.statMissed'), tone: 'alert' },
    { n: openReq.length, label: t('co.statReq'), tone: 'plain' },
  ]

  return (
    <div className="coord screen app-enter" lang={t.lang}>
      <header className="coord-top">
        <div className="brand">
          <img src="./logo.png" alt="" width="40" height="40" />
          <div>
            <p className="brand-name">Casa Riposo Diffusa</p>
            <p className="muted small">{t('co.sub')}</p>
          </div>
        </div>
        <div className="row">
          {onLogout && (
            <button className="cbtn cbtn-quiet" onClick={onLogout}>
              {t('logout')}
            </button>
          )}
          <span className="muted small">{t('co.deadline', { time: CHECKIN_DEADLINE })}</span>
          <div className="seg seg-2 seg-mini" role="radiogroup" aria-label="Language">
            {['en', 'it'].map((c) => (
              <button
                key={c}
                role="radio"
                aria-checked={t.lang === c}
                className={`seg-btn ${t.lang === c ? 'is-on' : ''}`}
                onClick={() => setSettings({ lang: c })}
              >
                {c.toUpperCase()}
              </button>
            ))}
          </div>
        </div>
      </header>

      <details className="demo-bar">
        <summary>{t('co.demo')}</summary>
        <div className="row">
          <span className="small muted">{t('co.clock', { time: s.clockOverride || t('co.real') })}</span>
          <button className="cbtn" onClick={() => setClock(null)}>{t('co.realBtn')}</button>
          <button className="cbtn" onClick={() => setClock('10:30')}>{t('co.sim', { time: '10:30' })}</button>
          <button className="cbtn" onClick={() => setClock('13:05')}>{t('co.sim', { time: '13:05' })}</button>
          <button className="cbtn" onClick={() => clearCheckIn(ELDER_ID)}>{t('co.rosaMissed', { name: byId[ELDER_ID]?.name.split(' ')[0] })}</button>
          <button className="cbtn" onClick={addGrowthDay}>{t('co.grow')}</button>
          <button className="cbtn cbtn-quiet" onClick={resetDemo}>{t('co.reset')}</button>
          <span className="small muted">n8n: {N8N_URL ? t('co.n8nOn') : t('co.n8nOff')}</span>
        </div>
      </details>

      <dl className="stats">
        {stats.map((x) => (
          <div key={x.label} className={`stat stat-${x.tone}`}>
            <dt>{x.label}</dt>
            <dd>{x.n}</dd>
          </div>
        ))}
      </dl>

      {sosList.map((e) => {
        const g = byId[e.guestId]
        return (
          <section key={e.id} className={`sos-alert ${e.status === 'open' ? 'is-open' : ''}`} role="alert">
            <h2>{t('co.sosTitle', { name: g.name, time: hhmm(e.createdAt) })}</h2>
            {e.message && <p className="sos-msg">“{e.message}”</p>}
            <p>
              {t('co.sosWho', {
                address: [g.address, g.block, g.city].filter(Boolean).join(', '),
                family: familyLabel(t, g.family),
                angel: g.angel,
              })}
            </p>
            <div className="row">
              {e.status === 'open' ? (
                <button className="cbtn cbtn-white" onClick={() => setEmergency(e.id, 'taken')}>
                  {t('co.sosTake')}
                </button>
              ) : (
                <span className="tag tag-white">{t('co.sosTaken')}</span>
              )}
              <button className="cbtn cbtn-ghost-white" onClick={() => setEmergency(e.id, 'closed')}>
                {t('co.sosClose')}
              </button>
            </div>
          </section>
        )
      })}

      {missed.map((g) => (
        <section key={g.id} className="alert" aria-live="polite">
          <h2>{t('co.missedTitle', { name: g.name, time: CHECKIN_DEADLINE })}</h2>
          <ol className="steps">
            {ESCALATION.map((key, i) => (
              <li key={key} className={i < g.escalationStep ? 'done' : i === g.escalationStep ? 'current' : ''}>
                {t(key, { family: familyLabel(t, g.family), angel: g.angel })}
              </li>
            ))}
          </ol>
          <div className="row">
            <button
              className="cbtn cbtn-ink"
              onClick={() => nextEscalation(g.id)}
              disabled={g.escalationStep >= ESCALATION.length - 1}
            >
              {g.escalationStep < 0 ? t('co.start') : t('co.next')}
            </button>
            <button className="cbtn cbtn-ok" onClick={() => checkIn(g.id)}>
              {t('co.isFine', { name: g.name.split(' ')[0] })}
            </button>
          </div>
          <p className="muted small">{t('co.noHealth')}</p>
        </section>
      ))}

      <div className="coord-grid">
        <section className="panel">
          <h2>{t('co.guests')}</h2>
          <table className="guests">
            <tbody>
              {s.guests.map((g) => {
                const st = guestStatus(g, s)
                return (
                  <tr key={g.id}>
                    <td>
                      <p className="item-title">{g.name}</p>
                      <p className="muted small">
                        {[g.address, g.block, g.city].filter(Boolean).join(', ')} · {t('co.watch', { angel: g.angel })}
                      </p>
                    </td>
                    <td className="right">
                      <span className={`tag tag-${st}`}>
                        {t('st.' + st, { time: g.lastCheckIn ? hhmm(g.lastCheckIn) : '' })}
                      </span>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </section>

        <section className="panel">
          <h2>{t('co.bell')}</h2>
          {serverReq &&
            serverReq.map((r) => (
              <div key={'srv' + r.id} className="srv-req">
                <p className="item-title">{r.notes}</p>
                <p className="muted small">
                  {[r.user, TYPE[r.type] || r.type, r.date && hhmm(r.date)].filter(Boolean).join(' · ')}
                </p>
                <button
                  className="cbtn cbtn-ink"
                  onClick={() => postRequestDone(r.id).then(() => setServerReq((l) => l.filter((x) => x.id !== r.id)))}
                >
                  {t('co.complete')}
                </button>
              </div>
            ))}
          {openReq.length === 0 && !(serverReq && serverReq.length) && <p className="muted">{t('co.noReq')}</p>}
          <ul className="feed">
            {openReq.map((r) => (
              <li key={r.id} className={r.status === 'open' ? 'is-new' : ''}>
                <p className="item-title">{r.text}</p>
                <p className="muted small">
                  {byId[r.guestId]?.name} · {hhmm(r.createdAt)}
                </p>
                {r.status === 'open' ? (
                  <button
                    className="cbtn cbtn-ink"
                    onClick={() => acceptRequest(r.id, byId[r.guestId]?.angel || 'Luca', 'eta.15')}
                  >
                    {t('co.go', { name: byId[r.guestId]?.angel })}
                  </button>
                ) : (
                  <div className="row">
                    <span className="tag tag-ok">{t('co.coming', { name: r.volunteer, eta: t(r.eta) })}</span>
                    <button className="cbtn cbtn-quiet" onClick={() => closeRequest(r.id)}>
                      {t('co.complete')}
                    </button>
                  </div>
                )}
              </li>
            ))}
          </ul>
        </section>

        <section className="panel">
          <h2>{t('co.scams')}</h2>
          {s.scams.length === 0 && <p className="muted">{t('co.noScams')}</p>}
          <ul className="feed">
            {s.scams.map((x) => (
              <li key={x.id} className={x.status === 'new' ? 'is-alert' : ''}>
                <p className="item-title">{x.kind}</p>
                <p className="muted small">
                  {byId[x.guestId]?.name} · {hhmm(x.createdAt)}
                </p>
                {x.status === 'new' ? (
                  <button className="cbtn cbtn-ink" onClick={() => broadcastScam(x.id)}>
                    {t('co.warn')}
                  </button>
                ) : (
                  <span className="tag tag-ok">{t('co.warned')}</span>
                )}
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  )
}
