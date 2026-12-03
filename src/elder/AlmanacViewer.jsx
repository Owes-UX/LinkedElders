import { useState } from 'react'
import { useT } from '../lib/i18n'
import { useClosing, Skeleton } from './ui'

// Shows a page of the team's WordPress site (almanac, news, activity),
// with its original design, full screen inside the app.
export default function AlmanacViewer({ url, title, onClose }) {
  const t = useT()
  const label = title || t('alm.viewerTitle')
  const [closing, close] = useClosing(onClose, 260)
  const [loaded, setLoaded] = useState(false)
  return (
    <div className={`viewer ${closing ? 'is-closing' : ''}`} role="dialog" aria-modal="true" aria-label={label}>
      <div className="viewer-top">
        <button className="btn btn-ink viewer-back" onClick={close}>
          ← {t('alm.back')}
        </button>
        <p className="viewer-title">{label}</p>
        <a className="viewer-link" href={url} target="_blank" rel="noreferrer">
          {t('alm.newTab')}
        </a>
      </div>
      <div className="viewer-body">
        {!loaded && (
          <div className="viewer-wait">
            <Skeleton lines={5} />
          </div>
        )}
        <iframe className={`viewer-frame ${loaded ? 'is-ready' : ''}`} src={url} title={label} onLoad={() => setLoaded(true)} />
      </div>
    </div>
  )
}
