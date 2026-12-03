import { useState } from 'react'
import { useStore, setSettings, setPaused, setLocation, ELDER_ID } from '../lib/store'
import { speak, canSpeak } from '../lib/speech'
import { useT } from '../lib/i18n'
import { useCities } from '../lib/api'
import { Speaker } from '../lib/icons'
import { ScreenHeader, familyLabel } from './ui'

function WhereILive() {
  const s = useStore()
  const t = useT()
  const cities = useCities()
  const [city, setCity] = useState(s.settings.city || '')
  const [block, setBlock] = useState(s.settings.block || '')
  const [msg, setMsg] = useState('')
  const save = (e) => {
    e.preventDefault()
    if (!city.trim()) return setMsg('error')
    setLocation({ city: city.trim(), block: block.trim() })
    setMsg('saved')
  }
  return (
    <form className="sect" onSubmit={save} noValidate>
      <h2 className="sect-title">{t('geo.title')}</h2>
      <div className="field">
        <label htmlFor="city">{t('geo.city')}</label>
        <select id="city" value={city} onChange={(e) => { setCity(e.target.value); setMsg('') }} aria-required="true">
          <option value="">{t('geo.city')}…</option>
          {cities.map((c) => (
            <option key={c.id} value={c.name}>{c.name}</option>
          ))}
        </select>
      </div>
      <div className="field">
        <label htmlFor="block">{t('geo.block')}</label>
        <input id="block" value={block} onChange={(e) => { setBlock(e.target.value); setMsg('') }} />
        <span className="hint">{t('geo.blockHint')}</span>
      </div>
      {msg === 'error' && <p className="field-error" role="alert">{t('geo.cityNeeded')}</p>}
      <button className={`btn btn-block ${msg === 'saved' ? 'btn-ok' : 'btn-ink'}`} type="submit">
        {msg === 'saved' ? t('geo.saved') : t('geo.save')}
      </button>
    </form>
  )
}

function Toggle({ on, onChange, labelOn, labelOff }) {
  return (
    <button className={`toggle ${on ? 'is-on' : ''}`} role="switch" aria-checked={on} onClick={() => onChange(!on)}>
      <span className="toggle-track" aria-hidden="true">
        <span className="toggle-knob" />
      </span>
      <span>{on ? labelOn : labelOff}</span>
    </button>
  )
}

export default function Impostazioni({ onLogout }) {
  const s = useStore()
  const t = useT()
  const me = s.guests.find((g) => g.id === ELDER_ID)
  const { textSize, contrast, lang } = s.settings
  const sizes = [0, 1, 2]

  return (
    <>
      <ScreenHeader title={t('set.title')} speakText={`${t('set.size')}. ${t('set.contrast')}. ${t('set.holiday')}.`} />

      <section className="sect">
        <h2 className="sect-title">{t('set.size')}</h2>
        <div className="seg" role="radiogroup" aria-label={t('set.size')}>
          {sizes.map((v) => (
            <button
              key={v}
              role="radio"
              aria-checked={textSize === v}
              className={`seg-btn ${textSize === v ? 'is-on' : ''}`}
              onClick={() => setSettings({ textSize: v })}
            >
              <span className={`seg-a seg-a-${v}`}>Aa</span>
              <span className="small">{t('set.size' + v)}</span>
            </button>
          ))}
        </div>
      </section>

      <section className="sect">
        <h2 className="sect-title">{t('set.contrast')}</h2>
        <p className="muted">{t('set.contrastSub')}</p>
        <Toggle on={contrast} onChange={(v) => setSettings({ contrast: v })} labelOn={t('set.on')} labelOff={t('set.off')} />
      </section>

      {canSpeak() && (
        <section className="sect">
          <h2 className="sect-title">{t('set.voice')}</h2>
          <p className="muted">{t('set.voiceSub')}</p>
          <p className="label">{t('set.voiceKind')}</p>
          <div className="seg seg-2" role="radiogroup" aria-label={t('set.voiceKind')}>
            {['female', 'male'].map((v) => (
              <button
                key={v}
                role="radio"
                aria-checked={s.settings.voice === v}
                className={`seg-btn ${s.settings.voice === v ? 'is-on' : ''}`}
                onClick={() => {
                  setSettings({ voice: v })
                  speak(t('set.voiceSample'), t.locale, v)
                }}
              >
                {t(v === 'female' ? 'set.female' : 'set.male')}
              </button>
            ))}
          </div>
          <button className="btn btn-line btn-block" onClick={() => speak(t('set.voiceSample'), t.locale, t.voice)}>
            <Speaker /> {t('set.voiceTry')}
          </button>
        </section>
      )}

      <section className="sect">
        <h2 className="sect-title">{t('set.holiday')}</h2>
        <p className="muted">{t('set.holidaySub')}</p>
        <Toggle on={me.paused} onChange={(v) => setPaused(ELDER_ID, v)} labelOn={t('set.paused')} labelOff={t('set.active')} />
      </section>

      <section className="sect">
        <h2 className="sect-title">{t('set.lang')}</h2>
        <div className="seg seg-2" role="radiogroup" aria-label={t('set.lang')}>
          {[
            ['en', 'English'],
            ['it', 'Italiano'],
          ].map(([code, name]) => (
            <button
              key={code}
              role="radio"
              aria-checked={lang === code}
              className={`seg-btn ${lang === code ? 'is-on' : ''}`}
              onClick={() => setSettings({ lang: code })}
            >
              {name}
            </button>
          ))}
        </div>
      </section>

      <WhereILive />

      <section className="sect">
        <h2 className="sect-title">{t('set.network')}</h2>
        <dl className="people">
          {me.family.name && (
          <div>
              <dt>{familyLabel(t, me.family)}</dt>
              <dd>{t('set.family')}</dd>
            </div>
          )}
          <div>
            <dt>{me.angel}</dt>
            <dd>{t('set.angel')}</dd>
          </div>
          <div>
            <dt>{s.coordinator}</dt>
            <dd>{t('set.coord')}</dd>
          </div>
        </dl>
      </section>
      {onLogout && (
        <button className="btn btn-line btn-block" onClick={onLogout}>
          {t('logout')}
        </button>
      )}
    </>
  )
}
