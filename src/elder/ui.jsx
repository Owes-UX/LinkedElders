import { useRef, useState } from 'react'
import { speak, stopSpeaking, canSpeak } from '../lib/speech'
import { useT } from '../lib/i18n'
import { Speaker } from '../lib/icons'

// Page title + "Read aloud" button.
export function ScreenHeader({ title, speakText }) {
  const t = useT()
  const [on, setOn] = useState(false)
  const toggle = () => {
    if (on) {
      stopSpeaking()
      setOn(false)
      return
    }
    speak(speakText, t.locale, t.voice)
    setOn(true)
    setTimeout(() => setOn(false), Math.min(20000, speakText.length * 80))
  }
  return (
    <div className="screen-head">
      <h1>{title}</h1>
      {canSpeak() && (
        <button className="read-btn" onClick={toggle} aria-pressed={on}>
          <Speaker />
          <span>{on ? t('stop') : t('read')}</span>
        </button>
      )}
    </div>
  )
}

export function familyLabel(t, family) {
  return `${family.name} (${t('rel.' + family.rel)})`
}

// Grey placeholder shown while content is loading, then content fades in.
export function Skeleton({ lines = 3, title = true }) {
  return (
    <div className="skel" aria-hidden="true">
      {title && <span className="skel-line skel-title" />}
      {Array.from({ length: lines }, (_, i) => (
        <span key={i} className="skel-line" style={{ width: `${92 - i * 14}%` }} />
      ))}
    </div>
  )
}

// Lets a panel play its closing animation before it is removed.
export function useClosing(onClose, ms = 220) {
  const [closing, setClosing] = useState(false)
  const done = useRef(false)
  const close = () => {
    if (done.current) return
    done.current = true
    setClosing(true)
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    setTimeout(onClose, reduce ? 0 : ms)
  }
  return [closing, close]
}
