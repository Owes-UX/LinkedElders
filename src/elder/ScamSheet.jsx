import { useState } from 'react'
import { reportScam, ELDER_ID } from '../lib/store'
import { scamKinds } from '../lib/content'
import { useT } from '../lib/i18n'
import { Close, Shield, Arrow } from '../lib/icons'
import { useClosing } from './ui'

// Anti-scam shield: always one tap away, from every screen.
export default function ScamSheet({ onClose }) {
  const t = useT()
  const [closing, close] = useClosing(onClose, 240)
  const [sent, setSent] = useState(false)
  const [busy, setBusy] = useState(null)

  return (
    <div className={`sheet-backdrop ${closing ? 'is-closing' : ''}`} onClick={(e) => e.target === e.currentTarget && close()} role="dialog" aria-modal="true" aria-labelledby="scam-title">
      <div className="sheet">
        <div className="sheet-head">
          <h1 id="scam-title">
            <Shield /> {t('scam.title')}
          </h1>
          <button className="icon-btn" onClick={close} aria-label={t('close')}>
            <Close />
          </button>
        </div>

        {!sent ? (
          <>
            <p className="lead">{t('scam.what')}</p>
            <ul className="choices">
              {scamKinds(t.lang).map((k) => (
                <li key={k}>
                  <button
                    className="choice"
                    disabled={!!busy}
                    onClick={async () => {
                      setBusy(k)
                      reportScam(ELDER_ID, k)
                      await new Promise((r) => setTimeout(r, 600))
                      setBusy(null)
                      setSent(true)
                    }}
                  >
                    <span>{k}</span>
                    {busy === k ? <span className="spinner spinner-dark" aria-hidden="true" /> : <Arrow />}
                  </button>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <div className="sheet-body" role="status">
            <p className="sect-title">{t('scam.thanks')}</p>
            <p>{t('scam.told')}</p>
            <p className="rule">{t('scam.rule')}</p>
            <button className="btn btn-line btn-block" onClick={close}>
              {t('scam.back')}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
