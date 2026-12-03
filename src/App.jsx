import { useEffect, useState } from 'react'
import ElderApp from './elder/ElderApp'
import Coordinator from './coordinator/Coordinator'
import Login from './Login'
import { getSession, logout, refreshHome } from './lib/api'

// Hash routing works on GitHub Pages without server config.
// #anziano -> guest app · #coordinatore -> dashboard. Both need a login.
function useHash() {
  const [hash, setHash] = useState(window.location.hash)
  useEffect(() => {
    const on = () => setHash(window.location.hash)
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])
  return hash
}

const routeFor = (role) => (role === 'ospite' ? '#anziano' : '#coordinatore')

export default function App() {
  const hash = useHash()
  const [session, setSession] = useState(getSession)

  const signOut = () => {
    logout()
    setSession(null)
    window.location.hash = ''
  }

  if (!session) {
    return (
      <Login
        onDone={(s) => {
          setSession(s)
          refreshHome()
          window.location.hash = routeFor(s.role)
        }}
      />
    )
  }

  const want = routeFor(session.role)
  const view = /^#\/?coordinatore/.test(hash) ? '#coordinatore' : /^#\/?anziano/.test(hash) ? '#anziano' : want
  if (view === '#coordinatore' && session.role !== 'ospite') return <Coordinator onLogout={signOut} />
  return <ElderApp onLogout={signOut} />
}
