import { createRoot } from 'react-dom/client'
import { useEffect, useRef, useState } from 'react'
import { Landing, Auth } from './Welcome.tsx'
import { Brand } from './ui.tsx'
import { api, ApiError, merge, snapshot, stored } from './client.ts'
import type { Account } from './types.ts'
import './styles.css'
import './interaction.css'
import './tempo.css'

document.documentElement.dataset.motion = stored('reduceMotion', false) ? 'reduce' : 'full'
const loadDashboard = () => import('./Dashboard.tsx')
const loading = (
  <div className="welcome" aria-busy="true">
    <header>
      <Brand />
    </header>
  </div>
)
const route = () => location.hash.slice(1)
// Start downloading the signed-in screens in parallel with session validation.
// The hint only controls what we load, never who gets access.
const returning = stored('session', false) || Boolean(route() && route() !== 'auth')

function App() {
  const [session, setSession] = useState<{ account: Account; offline: boolean } | null>()
  const [path, setPath] = useState(route)
  const signedIn = useRef(false)
  const [screens, setScreens] = useState<Awaited<ReturnType<typeof loadDashboard>> | null>()
  const prepare = Boolean(session || (returning && session === undefined) || path === 'auth')
  useEffect(() => {
    if (prepare && screens === undefined) {
      void loadDashboard().then(setScreens, () => setScreens(null))
    }
  }, [prepare, screens])
  function navigate(to: string) {
    location.hash = to
    setPath(to)
    window.scrollTo(0, 0)
  }
  function restore(data: Account, offline = false) {
    const account = merge(data)
    snapshot(account)
    setSession({ account, offline })
  }
  useEffect(() => {
    if (session) return
    const change = () => setPath(route())
    window.addEventListener('hashchange', change)
    return () => window.removeEventListener('hashchange', change)
  }, [session])
  useEffect(() => {
    if (session) return
    document.documentElement.dataset.hue = 'Ocean'
    document.documentElement.dataset.grain = 'true'
  }, [session])
  useEffect(() => {
    api<Account>('account')
      .then((data) => {
        if (!signedIn.current) restore(data)
      })
      .catch((e) => {
        // A slow startup request must never undo a login completed in the meantime.
        if (signedIn.current) return
        if (e instanceof ApiError && e.status === 401) snapshot()
        else {
          try {
            const cached = JSON.parse(sessionStorage.getItem('training') ?? 'null')
            if (cached) return restore(cached, true)
          } catch {
            /* No cached session */
          }
        }
        setSession(null)
      })
  }, [])
  if (session) {
    if (screens === undefined) return loading
    if (!screens)
      return (
        <div className="loading">
          <div role="alert">
            <p>Couldn’t load your dashboard. Check your connection.</p>
            <button className="primary" onClick={() => location.reload()}>
              Reload
            </button>
          </div>
        </div>
      )
    const Dashboard = screens.default
    return (
      <Dashboard
        initial={session.account}
        offlineAtStart={session.offline}
        leave={(to) => {
          setSession(null)
          navigate(to)
        }}
      />
    )
  }
  if (returning && session === undefined) return loading
  return path === 'auth' ? (
    <Auth
      back={() => navigate('')}
      done={(data, created) => {
        signedIn.current = true
        restore(data)
        navigate(created ? 'setup' : 'home')
      }}
    />
  ) : (
    <Landing start={() => navigate('auth')} />
  )
}
createRoot(document.getElementById('root')!).render(<App />)
if (import.meta.env.PROD && 'serviceWorker' in navigator)
  window.addEventListener('load', () => {
    void navigator.serviceWorker.register('/sw.js').catch(() => {})
  })
