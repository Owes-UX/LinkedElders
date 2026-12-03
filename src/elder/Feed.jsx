import { useHome } from '../lib/api'
import { useT } from '../lib/i18n'
import { useStore } from '../lib/store'
import { activities as localActivities } from '../lib/content'
import { Arrow } from '../lib/icons'

export const has = (item, ...tags) => tags.some((t) => (item.tags || []).includes(t))

export function Badges({ item }) {
  const t = useT()
  const list = []
  if (has(item, 'urgente')) list.push(['urgent', t('badge.urgent')])
  if (has(item, 'al-chiuso')) list.push(['', t('badge.indoor')])
  if (has(item, 'all-aperto')) list.push(['', t('badge.outdoor')])
  if (!list.length) return null
  return (
    <span className="badges">
      {list.map(([k, label]) => (
        <span key={label} className={`badge ${k ? 'badge-' + k : ''}`}>{label}</span>
      ))}
    </span>
  )
}

export function kindOf(item) {
  return ['anti-truffe', 'parrocchia', 'gruppi', 'attivita', 'benessere', 'notizie'].find((k) => (item.tags || []).includes(k))
}

// Red banner: urgent posts from n8n/WordPress + scams the coordinator broadcast.
export function AlertBanner({ openPage }) {
  const s = useStore()
  const t = useT()
  const home = useHome()
  const alerts = (home?.news || []).filter((i) => has(i, 'urgente', 'anti-truffe')).slice(0, 2)
  const scams = s.scams.filter((x) => x.status === 'broadcast').slice(0, 1)
  if (!alerts.length && !scams.length) return null
  return (
    <>
      {scams.map((x) => (
        <div key={x.id} className="alert-banner" role="alert">
          <span className="label">{t('alert.label')}</span>
          <strong>{t('alert.scam', { kind: x.kind.toLowerCase() })}</strong>
        </div>
      ))}
      {alerts.map((i) => (
        <div key={i.id} className="alert-banner" role="alert">
          <span className="label">{t('alert.label')}</span>
          <strong>{i.title}</strong>
          {i.excerpt && <span>{i.excerpt}</span>}
          {i.link && (
            <button className="more more-light" onClick={() => openPage(i.link, i.title)}>
              {t('news.open')}
            </button>
          )}
        </div>
      ))}
    </>
  )
}

// Short list: title only, "Apri" opens the real WordPress page inside the app.
export function NewsList({ openPage }) {
  const s = useStore()
  const t = useT()
  const home = useHome()
  const news = (home?.news || [])
    .filter((i) => has(i, 'notizie', 'benessere') && !has(i, 'urgente', 'anti-truffe'))
    .slice(0, 4)
  if (news.length === 0) return null
  const place = [s.settings.block, s.settings.city].filter(Boolean).join(', ')
  return (
    <section className="sect">
      <h2 className="sect-title">{t('news.title')}</h2>
      {place && <p className="muted small">{place}</p>}
      <ul className="news">
        {news.map((i) => {
          const kind = kindOf(i)
          return (
            <li key={i.id}>
              <button className="news-row" onClick={() => i.link && openPage(i.link, i.title)} disabled={!i.link}>
                <span className="news-text">
                  {kind && <span className="kind">{t('kind.' + kind)}</span>}
                  <span className="ntitle">{i.title}</span>
                  <Badges item={i} />
                </span>
                {i.link && <Arrow />}
              </button>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

// Activities: attivita / gruppi / parrocchia posts when available, else built-in list.
export function useActivityList() {
  const t = useT()
  const home = useHome()
  const posts = (home?.news || [])
    .filter((i) => has(i, 'attivita', 'gruppi', 'parrocchia'))
    .map((i) => ({ id: i.id, kind: kindOf(i), title: i.title, when: i.when, where: i.where, with: i.excerpt, link: i.link, item: i }))
  if (posts.length) return posts
  return localActivities(t.lang).map((a) => ({ ...a, kind: 'attivita', item: null, link: '' }))
}

export function useGroups() {
  const home = useHome()
  return home?.social_groups || []
}
