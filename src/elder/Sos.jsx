import { useState } from 'react'
import { useStore, raiseEmergency, ELDER_ID } from '../lib/store'
import { useT } from '../lib/i18n'
import { canListen, listen } from '../lib/speech'
import { Close, Mic, Phone } from '../lib/icons'
import { useClosing } from './ui'

// Round SOS button: opens the emergency screen, so a pocket tap sends nothing.
export function SosButton({ onOpen }) {
  const t = useT()
  return (
    <div className="sos-dock">
      <button className="sos-btn" onClick={onOpen} aria-label={t('sos.label')}>
        SOS
      </button>
    </div>
  )
}

export function SosSheet({ onClose }) {
  const s = useStore()
  const t = useT()
  const me = s.guests.find((g) => g.id === ELDER_ID)
  const [closing, close] = useClosing(onClose, 220)
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)
  const [result, setResult] = useState(null) // 'sent' | 'failed'
  const [error, setError] = useState('')
  const [listening, setListening] = useState(false)
  const quick = ['sos.q1', 'sos.q2', 'sos.q3', 'sos.q4'].map((k) => t(k))

  const send = async () => {
    if (!msg.trim()) return setError(t('sos.empty'))
    setError('')
    setBusy(true)
    const [r] = await Promise.all([raiseEmergency(ELDER_ID, msg), new Promise((ok) => setTimeout(ok, 500))])
    setBusy(false)
    setResult(r && r.ok !== false ? 'sent' : 'failed')
  }

  const dictate = () => {
    setListening(true)
    listen((text) => setMsg((m) => (m ? m + ' ' : '') + text), () => setListening(false), t.locale)
  }

  return (
    <div className={`sos-screen ${closing ? 'is-closing' : ''}`} role="alertdialog" aria-modal="true" aria-labelledby="sos-title">
      <div className="sos-head">
        <h1 id="sos-title">{t('sos.title')}</h1>
        <button className="sos-x" onClick={close} aria-label={t('sos.close')}>
          <Close />
        </button>
      </div>

      {!result ? (
        <>
          <p className="sos-q">{t('sos.write')}</p>
          <div className="sos-chips">
            {quick.map((q) => (
              <button key={q} className={`sos-chip ${msg === q ? 'is-on' : ''}`} onClick={() => setMsg(q)} disabled={busy}>
                {q}
              </button>
            ))}
          </div>
          <div className="sos-write">
            <textarea
              value={msg}
              onChange={(e) => setMsg(e.target.value)}
              placeholder={t('sos.placeholder')}
              rows={3}
              maxLength={280}
              aria-label={t('sos.write')}
              disabled={busy}
            />
            {canListen() && (
              <button className="sos-mic" onClick={dictate} disabled={busy || listening} aria-label={t('sos.dictate')}>
                <Mic /> {listening ? '…' : t('sos.dictate')}
              </button>
            )}
          </div>
          {error && <p className="sos-err" role="alert">{error}</p>}
          <button className="sos-main" onClick={send} disabled={busy}>
            {busy && <span className="spinner spinner-red" aria-hidden="true" />}
            {busy ? t('sending') : t('sos.send')}
          </button>
          <a className="sos-112" href="tel:112">
            <Phone /> {t('sos.call')}
          </a>
          <button className="sos-cancel" onClick={close} disabled={busy}>
            {t('sos.cancel')}
          </button>
        </>
      ) : (
        <>
          <p className="sos-q" role="status">
            {result === 'sent' ? t('sos.sentTo', { angel: me.angel }) : t('sos.notSent')}
          </p>
          <p className="sos-quote">“{msg}”</p>
          <a className="sos-112" href="tel:112">
            <Phone /> {t('sos.call')}
          </a>
          <button className="sos-cancel" onClick={close}>
            {t('sos.close')}
          </button>
        </>
      )}
    </div>
  )
}
