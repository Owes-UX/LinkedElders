import { useState } from 'react'
import { login } from './lib/api'
import { setSettings, useStore } from './lib/store'
import { useT } from './lib/i18n'

export default function Login({ onDone }) {
  const t = useT()
  const s = useStore()
  const [user, setUser] = useState('')
  const [pass, setPass] = useState('')
  const [show, setShow] = useState(false)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')

  const submit = async (e) => {
    e.preventDefault()
    if (!user.trim() || !pass) return setErr(t('login.empty'))
    setBusy(true)
    setErr('')
    const r = await login(user, pass)
    setBusy(false)
    if (r.ok) onDone(r)
    else setErr(r.error === 'network' ? t('login.network') : t('login.wrong'))
  }

  return (
    <main className="login" lang={t.lang}>
      <div className="login-lang" role="radiogroup" aria-label="Lingua">
        {['it', 'en'].map((c) => (
          <button
            key={c}
            role="radio"
            aria-checked={s.settings.lang === c}
            className={s.settings.lang === c ? 'is-on' : ''}
            onClick={() => setSettings({ lang: c })}
          >
            {c.toUpperCase()}
          </button>
        ))}
      </div>

      <form className="login-card" onSubmit={submit} noValidate>
        <img src="./logo.png" alt="" className="login-logo" width="72" height="72" />
        <p className="login-brand">Casa Riposo Diffusa</p>
        <h1>{t('login.title')}</h1>
        <p className="muted">{t('login.sub')}</p>

        <div className="field">
          <label htmlFor="user">{t('login.user')}</label>
          <input
            id="user"
            type="email"
            inputMode="email"
            value={user}
            onChange={(e) => setUser(e.target.value)}
            autoComplete="email"
            autoCapitalize="none"
            spellCheck="false"
          />
        </div>

        <div className="field">
          <label htmlFor="pass">{t('login.pass')}</label>
          <div className="pass-row">
            <input
              id="pass"
              type={show ? 'text' : 'password'}
              value={pass}
              onChange={(e) => setPass(e.target.value)}
              autoComplete="current-password"
            />
            <button type="button" className="pass-toggle" onClick={() => setShow(!show)} aria-pressed={show}>
              {show ? t('login.hide') : t('login.show')}
            </button>
          </div>
        </div>

        <p className="login-error" role="alert" aria-live="assertive">
          {err}
        </p>

        <button className="btn btn-ink btn-block btn-tall" type="submit" disabled={busy}>
          {busy && <span className="spinner" aria-hidden="true" />}
          {busy ? t('login.going') : t('login.go')}
        </button>


      </form>
    </main>
  )
}
