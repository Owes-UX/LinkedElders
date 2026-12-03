import { useEffect } from 'react'
import { useSentinelle } from '../lib/api'
import { useT } from '../lib/i18n'
import { setAngelName } from '../lib/store'
import { Phone } from '../lib/icons'
import { Skeleton } from './ui'

const isPhone = (c) => /^[+\d][\d\s-]{5,}$/.test(c || '')

export default function Sentinelle() {
  const t = useT()
  const list = useSentinelle()

  // keep "Richiesta inviata a Giulia" etc. in sync with the real angioletto
  useEffect(() => {
    if (list && list[0]?.name) setAngelName(list[0].name)
  }, [list])

  return (
    <section className="sect sentinels" aria-busy={!list}>
      <h2 className="sect-title">{t('sent.title')}</h2>
      <p className="muted small">{t('sent.sub')}</p>
      {!list && <Skeleton lines={2} />}
      {list && list.length === 0 && <p className="muted">{t('sent.none')}</p>}
      {list && list.length > 0 && (
        <ul className="sent-list">
          {list.map((p) => (
            <li key={p.id}>
              <span className="sent-avatar" aria-hidden="true">
                {(p.name[0] || '') + (p.surname[0] || '')}
              </span>
              <span className="sent-text">
                <strong>
                  {p.name} {p.surname}
                </strong>
                {p.note && <span className="muted small">{p.note}</span>}
              </span>
              {p.contact && (
                <a
                  className="btn btn-line sent-btn"
                  href={isPhone(p.contact) ? `tel:${p.contact.replace(/\s/g, '')}` : `mailto:${p.contact}`}
                >
                  {isPhone(p.contact) && <Phone />}
                  {isPhone(p.contact) ? t('sent.call') : t('sent.write')}
                </a>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
