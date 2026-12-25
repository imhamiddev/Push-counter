import { createRoot } from 'react-dom/client'
import { useEffect, useState } from 'react'
import { Landing, Auth } from './Welcome.tsx'
import { Home, Insights, Leaders, Nav, ProfilePage, Settings, type Page } from './Pages.tsx'
import { Session } from './Session.tsx'
import { Brand, Icon } from './ui.tsx'
import {
  api,
  ApiError,
  defaults,
  sameDay,
  flush,
  merge,
  queue,
  store,
  stored,
  type Preferences,
} from './client.ts'
import type { Account, Profile, Workout } from './types.ts'
import './styles.css'
import './interaction.css'

document.documentElement.dataset.motion = stored('reduceMotion', false) ? 'reduce' : 'full'

const pages = { home: Home, insights: Insights, leaders: Leaders, profile: ProfilePage, settings: Settings }
const route = () => location.hash.slice(1)
function snapshot(account?: Account) {
  try {
    if (account) sessionStorage.setItem('training', JSON.stringify(account))
    else sessionStorage.removeItem('training')
  } catch {
    /* Browsing without storage still supports online workouts. */
  }
}
function App() {
  const [account, setAccount] = useState<Account | null>()
  const [path, setPath] = useState(route)
  const [notice, notify] = useState('')
  const [backward, setBackward] = useState(false)
  const pageOrder = ['', 'auth', ...Object.keys(pages)]
  function switchPage(to: string) {
    if (to === path) return
    setBackward(pageOrder.indexOf(to) < pageOrder.indexOf(path))
    setPath(to)
  }
  useEffect(() => {
    if (!notice) return
    const id = window.setTimeout(() => notify(''), 2200)
    return () => window.clearTimeout(id)
  }, [notice])
  const [prefs, setPrefs] = useState<Preferences>(defaults)
  const [working, setWorking] = useState(false)
  const [offline, setOffline] = useState(false)
  const [pending, setPending] = useState(0)
  const id = account?.user.id
  function navigate(to: Page | 'auth' | '') {
    location.hash = to
    switchPage(to)
    window.scrollTo(0, 0)
  }
  function restore(data: Account) {
    const value = merge(data)
    snapshot(value)
    setAccount(value)
    setPrefs(stored('prefs/' + data.user.id, defaults))
    setPending(queue(data.user.id).length)
  }
  useEffect(() => {
    const change = () => {
      switchPage(route())
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', change)
    return () => window.removeEventListener('hashchange', change)
  }, [path])
  useEffect(() => {
    api<Account>('account')
      .then(restore)
      .catch((e) => {
        if (e instanceof ApiError && e.status === 401) snapshot()
        else {
          setOffline(true)
          try {
            const cached = JSON.parse(sessionStorage.getItem('training') ?? 'null')
            if (cached) {
              restore(cached)
              return
            }
          } catch {
            /* No cached session */
          }
        }
        setAccount(null)
      })
  }, [])
  useEffect(() => {
    let canceled = false
    async function sync() {
      if (!id) {
        setOffline(!navigator.onLine)
        return
      }
      try {
        await flush(id)
        if (!canceled) {
          setPending(queue(id).length)
          setOffline(false)
        }
      } catch (e) {
        if (!canceled) {
          if (e instanceof ApiError && e.status === 401 && !working) {
            snapshot()
            setAccount(null)
            navigate('auth')
          } else setOffline(true)
        }
      }
    }
    const disconnected = () => setOffline(true)
    if (id && pending) void sync()
    const timer = setInterval(() => {
      if (id && queue(id).length) void sync()
    }, 30000)
    window.addEventListener('online', sync)
    window.addEventListener('offline', disconnected)
    return () => {
      canceled = true
      clearInterval(timer)
      window.removeEventListener('online', sync)
      window.removeEventListener('offline', disconnected)
    }
  }, [id, pending, working])
  if (account === undefined)
    return (
      <div className="loading">
        <Brand />
      </div>
    )
  if (!account)
    return path === 'auth' ? (
      <Auth
        back={() => navigate('')}
        done={(data) => {
          restore(data)
          setOffline(false)
          navigate('home')
        }}
      />
    ) : (
      <Landing start={() => navigate('auth')} />
    )
  const uid = account.user.id
  const page = Object.hasOwn(pages, path) ? (path as Page) : 'home'
  const View = pages[page]
  const start = () => {
    setWorking(true)
    window.scrollTo(0, 0)
  }
  const exit = () => {
    setWorking(false)
    navigate('home')
  }
  async function save(set: Workout) {
    const saved = store('queue/' + uid, [...queue(uid), set])
    if (!saved) await api('workouts', { ...set, owner: uid })
    const data = { user: account!.user, workouts: [set, ...account!.workouts] }
    snapshot(data)
    setAccount(data)
    setPending(queue(uid).length)
    notify(set.reps + ' push-up' + (set.reps === 1 ? '' : 's') + ' saved')
    exit()
  }
  async function saveProfile(profile: Profile) {
    restore(await api<Account>('profile', profile, 'PUT'))
    notify('Profile updated')
  }
  function update(p: Preferences) {
    store('prefs/' + uid, p)
    setPrefs(p)
    if (p.goal !== prefs.goal) notify('Daily goal updated')
  }
  async function logout() {
    await api('logout', {})
    snapshot()
    setAccount(null)
    navigate('')
  }
  if (working)
    return (
      <Session
        today={account.workouts.filter((w) => sameDay(w.at)).reduce((n, w) => n + w.reps, 0)}
        prefs={prefs}
        exit={exit}
        save={save}
      />
    )
  return (
    <main className="shell app" data-direction={backward ? 'back' : 'forward'} data-page={page}>
      {(offline || pending > 0) && (
        <div className="notice" role="status">
          {offline ? 'Offline · ' : ''}
          {pending
            ? pending + (pending === 1 ? ' set' : ' sets') + ' waiting to sync'
            : 'Training available'}
        </div>
      )}
      {notice && (
        <div className="toast" role="status" key={notice}>
          <Icon name="circle-check" size={18} />
          {notice}
        </div>
      )}
      <View {...{ navigate, start, data: account, prefs, update, saveProfile, logout }} />
      <Nav page={page} navigate={navigate} start={start} />
    </main>
  )
}
createRoot(document.getElementById('root')!).render(<App />)
if (import.meta.env.PROD && 'serviceWorker' in navigator)
  window.addEventListener('load', () => {
    void navigator.serviceWorker.register('/sw.js').catch(() => {})
  })
