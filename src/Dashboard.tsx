import { useEffect, useState } from 'react'
import { Home, Insights, Leaders, Nav, ProfilePage, Settings } from './Pages.tsx'
import { Session } from './Session.tsx'
import { Icon } from './ui.tsx'
import {
  api,
  ApiError,
  defaults,
  onDay,
  total,
  snapshot,
  flush,
  merge,
  queue,
  store,
  stored,
  type Preferences,
} from './client.ts'
import type { Account, Profile, Workout } from './types.ts'
import { Modes, Routines, Setup } from './Coach.tsx'
import { PreferencesPage, Plus } from './Extras.tsx'
import { Reports } from './Reports.tsx'
import { Rewards } from './Rewards.tsx'
import { getLights, memoKey, nextRoutine, openSet, type Memo, type Plan, type Page } from './training.ts'

const pages = {
  home: Home,
  insights: Insights,
  leaders: Leaders,
  profile: ProfilePage,
  settings: Settings,
  modes: Modes,
  routines: Routines,
  setup: Setup,
  plus: Plus,
  appearance: PreferencesPage,
  notices: PreferencesPage,
  privacy: PreferencesPage,
  help: PreferencesPage,
  widgets: PreferencesPage,
  streak: Rewards,
  calendar: Rewards,
  achievements: Rewards,
  level: Rewards,
  challenge: Rewards,
  collection: Rewards,
  light: Rewards,
  rarity: Rewards,
  unlock: Rewards,
  reports: Reports,
  goal: Reports,
  weekly: Reports,
  year: Reports,
  trend: Reports,
  history: Reports,
  compare: Reports,
  activity: Reports,
  performance: Reports,
  breakdown: Reports,
  reflection: Reports,
} satisfies Record<Page, unknown>
const route = () => location.hash.slice(1)
const pageOrder = ['', 'auth', ...Object.keys(pages)]
export default function Dashboard({
  initial,
  offlineAtStart,
  leave,
}: {
  initial: Account
  offlineAtStart: boolean
  leave: (to: 'auth' | '') => void
}) {
  const [account, setAccount] = useState(initial)
  const id = account.user.id
  const [path, setPath] = useState(route)
  const [notice, notify] = useState('')
  const [backward, setBackward] = useState(false)
  function switchPage(to: string) {
    if (to === path) return
    setBackward(pageOrder.indexOf(to) < pageOrder.indexOf(path))
    setPath(to)
  }
  useEffect(() => {
    if (!notice) return
    const id = window.setTimeout(() => notify(''), 3050)
    return () => window.clearTimeout(id)
  }, [notice])
  const [prefs, setPrefs] = useState<Preferences>(() => ({
    ...defaults,
    ...stored('prefs/' + id, defaults),
  }))
  const [working, setWorking] = useState(false)
  const [training, setTraining] = useState<Plan>(openSet)
  const [offline, setOffline] = useState(offlineAtStart)
  const [pending, setPending] = useState(() => queue(id).length)
  function navigate(to: Page) {
    location.hash = to
    switchPage(to)
    window.scrollTo(0, 0)
  }
  function restore(data: Account) {
    const value = merge(data)
    snapshot(value)
    setAccount(value)
    setPrefs({ ...defaults, ...stored('prefs/' + data.user.id, defaults) })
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
    let canceled = false
    async function sync() {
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
            leave('auth')
          } else setOffline(true)
        }
      }
    }
    const disconnected = () => setOffline(true)
    if (pending) void sync()
    const timer = setInterval(() => {
      if (queue(id).length) void sync()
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
  useEffect(() => {
    document.documentElement.dataset.hue = prefs.hue
    document.documentElement.dataset.grain = String(prefs.grain)
  }, [id, prefs.hue, prefs.grain])
  useEffect(() => {
    if (working) return
    const check = () => {
      if (document.hidden) return
      const now = new Date()
      const next = prefs.reminders ? nextRoutine(prefs.routines, now) : undefined
      const scheduled = next && +next.date - +now <= 600000
      const weekly = prefs.weekAlert && now.getDay() === 0
      if (!scheduled && !weekly) return
      const key = 'reminder/' + id + '/' + (scheduled ? 'plan' : 'weekly')
      const when = scheduled ? String(+next.date) : now.toDateString()
      if (stored(key, '') === when) return
      notify(
        scheduled
          ? next.routine.name + ' · ' + next.routine.time
          : 'Your weekly report is ready in Insights.',
      )
      store(key, when)
    }
    check()
    const timer = setInterval(check, 30000)
    return () => clearInterval(timer)
  }, [id, prefs, working])
  const page = Object.hasOwn(pages, path) ? (path as Page) : 'home'
  const View = pages[page]
  const start = () => train(prefs.plan)
  const train = (plan: Plan) => {
    setTraining(plan)
    setWorking(true)
    window.scrollTo(0, 0)
  }
  const exit = () => {
    setWorking(false)
    navigate('home')
  }
  async function save(set: Workout, mood: string, note: string) {
    const saved = store('queue/' + id, [...queue(id), set])
    if (!saved) await api('workouts', { ...set, owner: id })
    const data = { user: account.user, workouts: [set, ...account.workouts] }
    const key = memoKey(id)
    const notes = stored<Record<string, Memo>>(key, {})
    const savedMemo = store(key, { ...notes, [set.id]: { mood, note, mode: training.mode } })
    snapshot(data)
    setAccount(data)
    setPending(queue(id).length)
    notify(
      savedMemo
        ? set.reps + ' push-up' + (set.reps === 1 ? '' : 's') + ' saved'
        : 'Set saved. Could not store notes locally.',
    )
    const before = getLights(account.workouts, prefs.challenge)
    const earned = getLights(data.workouts, prefs.challenge).some((l, i) => l.earned && !before[i].earned)
    setWorking(false)
    navigate(earned ? 'unlock' : 'home')
  }
  async function saveProfile(profile: Profile) {
    restore(await api<Account>('profile', profile, 'PUT'))
    notify('Profile updated')
  }
  function update(p: Preferences) {
    store('prefs/' + id, p)
    setPrefs(p)
    if (p.goal !== prefs.goal) notify('Daily goal updated')
  }
  async function logout() {
    await api('logout', {})
    snapshot()
    leave('')
  }
  async function erase(password: string) {
    await api('account', { password, owner: id }, 'DELETE')
    for (const key of [
      memoKey(id),
      'prefs/' + id,
      'queue/' + id,
      'reminder/' + id + '/plan',
      'reminder/' + id + '/weekly',
    ]) {
      try {
        localStorage.removeItem('pc:' + key)
      } catch {
        /* Storage is disabled. */
      }
    }
    snapshot()
    leave('')
  }
  if (working)
    return (
      <Session
        today={total(onDay(account.workouts))}
        prefs={prefs}
        plan={training}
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
      <View
        {...{
          page,
          navigate,
          start,
          train,
          data: account,
          prefs,
          update,
          saveProfile,
          logout,
          notice: notify,
          erase,
        }}
      />
      {['home', 'leaders', 'insights', 'profile', 'settings'].includes(page) && (
        <Nav page={page} navigate={navigate} train={train} prefs={prefs} />
      )}
    </main>
  )
}
