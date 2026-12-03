import { useState } from 'react'
import { useStore, sendRequest, closeRequest, ELDER_ID, hhmm } from '../lib/store'
import { helpOptions } from '../lib/content'
import { useT } from '../lib/i18n'
import { canListen, listen } from '../lib/speech'
import { Mic, Check, Arrow } from '../lib/icons'
import { ScreenHeader } from './ui'
import Sentinelle from './Sentinelle'

// The Call Bell: one tap to ask the neighbourhood for a hand.
export default function Campanello() {
  const s = useStore()
  const t = useT()
  const open = s.requests.find((r) => r.guestId === ELDER_ID && r.status !== 'done')
  const [listening, setListening] = useState(false)
  const [heard, setHeard] = useState('')
  const [sending, setSending] = useState(null)
  const send = async (text) => {
    setSending(text)
    await new Promise((r) => setTimeout(r, 700))
    sendRequest(ELDER_ID, text)
    setSending(null)
  }
  const options = helpOptions(t.lang)

  const startVoice = () => {
    setHeard('')
    setListening(true)
    listen(setHeard, () => setListening(false), t.locale)
  }

  if (open) {
    const accepted = open.status === 'accepted'
    const angel = s.guests.find((g) => g.id === ELDER_ID)?.angel || ''
    const status = accepted ? t('bell.accepted', { name: open.volunteer, eta: t(open.eta) }) : t('bell.waiting', { angel })
    return (
      <>
        <ScreenHeader title={t('bell.title')} speakText={`${open.text}. ${status}`} />
        <section className={`status ${accepted ? 'status-ok' : 'status-wait'}`} role="status" aria-live="polite">
          <p className="label">{t('bell.yourRequest', { time: hhmm(open.createdAt) })}</p>
          <p className="sect-title">{open.text}</p>
          <p className="status-line">
            {accepted ? <Check /> : <span className="pulse" aria-hidden="true" />}
            {status}
          </p>
        </section>
        <button className="btn btn-line btn-block" onClick={() => closeRequest(open.id)}>
          {accepted ? t('bell.done') : t('bell.cancel')}
        </button>
      </>
    )
  }

  return (
    <>
      <ScreenHeader title={t('bell.title')} speakText={`${t('bell.lead')} ${options.join(', ')}.`} />
      <Sentinelle />
      <p className="lead">{t('bell.lead')}</p>

      <ul className="choices">
        {options.map((o) => (
          <li key={o}>
            <button className="choice" onClick={() => send(o)} disabled={!!sending}>
              <span>{o}</span>
              {sending === o ? <span className="spinner spinner-dark" aria-label={t('sending')} /> : <Arrow />}
            </button>
          </li>
        ))}
      </ul>

      {canListen() && (
        <div className="voice">
          <button className="btn btn-ink btn-block btn-tall" onClick={startVoice} disabled={listening}>
            <Mic /> {listening ? t('bell.listening') : t('bell.voice')}
          </button>
          {heard && (
            <>
              <p className="heard">“{heard}”</p>
              <button className="btn btn-ok btn-block" onClick={() => send(heard)} disabled={!!sending}>
                {sending === heard && <span className="spinner" aria-hidden="true" />}
                {sending === heard ? t('sending') : t('bell.sendThis')}
              </button>
            </>
          )}
        </div>
      )}
    </>
  )
}
