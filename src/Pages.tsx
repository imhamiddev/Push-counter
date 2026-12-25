import { useEffect, useState, useRef } from 'react'
import {
  ago,
  api,
  best,
  duration,
  initials,
  message,
  number,
  sameDay,
  streak,
  stored,
  store,
  total,
  type Preferences,
} from './client.ts'
import type { Account, Profile, Rank, Workout } from './types.ts'
import { ProfileForm } from './Welcome.tsx'
import { Brand, Icon, Modal, GoalOrb, Glider, Score, Round, Stats, Tabs, Toggle } from './ui.tsx'

export type Page = 'home' | 'insights' | 'leaders' | 'profile' | 'settings'
type NavProps = { navigate: (page: Page) => void; start: () => void }
export function Nav({ page, navigate, start }: NavProps & { page: Page }) {
  const items: [Page, string, string][] = [
    ['home', 'house', 'Home'],
    ['insights', 'chart-bar', 'Insights'],
    ['leaders', 'star', 'Ranks'],
    ['profile', 'user', 'Profile'],
  ]
  return (
    <nav>
      <div className="nav-glass glass">
        <Glider size={4} index={page === 'settings' ? 3 : items.findIndex(([id]) => id === page)} />
        {items.map(([id, icon, label]) => {
          const selected = id === page || (id === 'profile' && page === 'settings')
          return (
            <button key={id} onClick={() => navigate(id)} aria-current={selected ? 'page' : undefined}>
              <Icon key={String(selected)} name={icon + (selected ? '-fill' : '')} size={20} />
              {label}
            </button>
          )
        })}
      </div>
      <button className="quick" aria-label="Start a set" onClick={start}>
        <Icon name="bolt-fill" size={26} />
      </button>
    </nav>
  )
}
type Props = {
  data: Account
  prefs: Preferences
  update: (p: Preferences) => void
  saveProfile: (p: Profile) => Promise<void>
  logout: () => Promise<void>
} & NavProps
export function Home({ data: { user, workouts }, prefs, navigate, start }: Props) {
  const today = workouts.filter((w) => sameDay(w.at))
  const n = total(today)
  return (
    <section className="home">
      <header>
        <Brand />
        <div className="actions">
          <span className="pill glass" title="Day streak">
            <Icon name="flame-fill" size={17} />
            {streak(workouts)}
          </span>
          <button className="round glass" onClick={() => navigate('profile')} aria-label="Profile">
            {initials(user.name)}
          </button>
        </div>
      </header>
      <div className="goal">
        <GoalOrb count={n} goal={prefs.goal} />
        <div className="eyebrow">Push-ups today</div>
        <Score value={n} />
        <button
          className={'chip ' + (n >= prefs.goal ? 'success' : '')}
          onClick={() => navigate('settings')}
        >
          <Icon name={n >= prefs.goal ? 'circle-check' : 'target'} size={15} />
          {n >= prefs.goal ? 'Goal reached' : number(prefs.goal - n) + ' to go'} · Goal {number(prefs.goal)}
        </button>
      </div>
      <Stats
        values={[
          [today.length, 'Sets today'],
          [best(workouts), 'Best set'],
          [number(total(workouts)), 'All time'],
        ]}
      />
      <button className="primary start" onClick={start}>
        <Icon name="camera" size={22} />
        Start a set
      </button>
    </section>
  )
}

function History({ workouts }: { workouts: Workout[] }) {
  const [more, setMore] = useState(false)
  return (
    <>
      <h3>Recent sets</h3>
      <div className="card">
        {workouts.length === 0 ? (
          <p className="empty">Your saved sets will appear here.</p>
        ) : (
          workouts.slice(0, more ? undefined : 4).map((w) => (
            <div className="row" key={w.id}>
              <span className="tile">
                <Icon name="bolt-fill" size={18} />
              </span>
              <span>
                {number(w.reps)} push-ups
                <small>
                  {new Date(w.at).toLocaleString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    hour: 'numeric',
                    minute: '2-digit',
                  })}
                </small>
              </span>
              <small>{duration(w.seconds)}</small>
            </div>
          ))
        )}
        {workouts.length > 4 && (
          <button aria-expanded={more} className="row more" onClick={() => setMore(!more)}>
            {more ? 'Show less' : 'Show all sets'} <Icon name="chevron-right" size={16} />
          </button>
        )}
      </div>
    </>
  )
}
export function Insights({ data: { workouts }, prefs }: Props) {
  const [period, periodChange] = useState<'Day' | 'Week' | 'Month'>('Week')
  const [selected, select] = useState<number>()
  const finger = useRef({ x: 0, drag: false })
  const size = period === 'Day' ? 6 : period === 'Week' ? 7 : 30
  const days = Array.from({ length: size }, (_, i) => {
    const date = ago(period === 'Day' ? 0 : size - 1 - i)
    const sets = workouts.filter(
      (w) => sameDay(w.at, date) && (period !== 'Day' || Math.floor(new Date(w.at).getHours() / 4) === i),
    )
    const short = date.toLocaleDateString('en-US', { weekday: 'short' })
    const label = period === 'Day' ? i * 4 + 'h' : period === 'Week' ? short : date.getDate()
    const title =
      period === 'Day'
        ? i * 4 + ':00 – ' + (i + 1) * 4 + ':00'
        : date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
    return { title, label, sets, n: total(sets) }
  })
  const all = days.flatMap((d) => d.sets)
  const max = Math.max(period === 'Day' ? 1 : prefs.goal, ...days.map((d) => d.n))
  return (
    <section>
      <header>
        <h1>Insights</h1>
        <Tabs
          labels={{ Day: 'Day', Week: 'Week', Month: 'Month' }}
          value={period}
          change={(p) => {
            periodChange(p)
            select(undefined)
          }}
        />
      </header>
      <p className="sub" key={period}>
        {period === 'Day' ? 'Today' : period === 'Week' ? 'Last 7 days' : 'Last 30 days'}
      </p>
      <Score value={total(all)} />
      <div className="chip">
        <Icon name="chart-activity" size={16} />
        Total push-ups
      </div>
      <div className="card chart">
        <div className="chart-head">
          <span key={selected ?? 'total'}>
            {selected == null ? 'Push-ups' : days[selected].title + ' · ' + number(days[selected].n)}
          </span>
          <small>{period !== 'Day' && 'Daily goal ' + prefs.goal}</small>
        </div>
        <div
          className="bars"
          key={period}
          onPointerDown={(e) => {
            finger.current = { x: e.clientX, drag: false }
          }}
          onPointerMove={(e) => {
            if (!e.buttons || (Math.abs(e.clientX - finger.current.x) < 5 && !finger.current.drag)) return
            finger.current.drag = true
            const rect = e.currentTarget.getBoundingClientRect()
            const i = Math.floor(((e.clientX - rect.left) / rect.width) * size)
            if (i >= 0 && i < size && i !== selected) select(i)
          }}
        >
          {period !== 'Day' && (
            <div className="goal-line" style={{ bottom: (90 * prefs.goal) / max + '%' }} />
          )}
          {days.map(({ label, n, title }, i) => (
            <button
              key={i}
              aria-label={title + ', ' + n + ' reps'}
              aria-pressed={i === selected}
              onClick={(e) => {
                if (!finger.current.drag || !e.detail) select(i === selected ? undefined : i)
              }}
            >
              <span
                style={{ height: Math.max(2, (90 * n) / max) + '%' }}
                className={
                  (i === selected || (selected == null && n === Math.max(...days.map((d) => d.n)))) && n
                    ? 'lit'
                    : ''
                }
              />
              {(size <= 7 || i % 6 === 0 || i === 29) && <small>{label}</small>}
            </button>
          ))}
        </div>
      </div>
      <Stats
        values={[
          [all.length, 'Sets'],
          [number(best(all)), 'Best set'],
          [duration(all.reduce((s, w) => s + w.seconds, 0)), 'Active time'],
        ]}
      />
      <History workouts={workouts} />
    </section>
  )
}
export function Leaders({ data: { user }, navigate, start }: Props) {
  const [period, setPeriod] = useState<'week' | 'all'>('week')
  const [scope, setScope] = useState<'world' | 'gym'>('world')
  const [rows, setRows] = useState<Rank[]>()
  const [attempt, load] = useState(0)
  const [fetching, setFetching] = useState(false)
  const [error, setError] = useState('')
  useEffect(() => {
    let current = true
    setFetching(true)
    setError('')
    api<Rank[]>('leaders?period=' + period + '&scope=' + scope)
      .then((r) => {
        if (current) setRows(r)
      })
      .catch((e) => {
        if (current) setError(message(e))
      })
      .finally(() => {
        if (current) setFetching(false)
      })
    return () => {
      current = false
    }
  }, [period, scope, attempt])
  const me = rows?.find((r) => r.me)
  return (
    <section className="leaders" aria-busy={fetching}>
      <header>
        <h1>Leaderboard</h1>
        <Round icon="gear" label="Settings" onClick={() => navigate('settings')} />
      </header>
      <div className="filters">
        <Tabs labels={{ week: '7 days', all: 'All time' }} value={period} change={setPeriod} />
        <Tabs labels={{ world: 'Everyone', gym: 'My gym' }} value={scope} change={setScope} />
      </div>
      {error ? (
        <>
          <p role="alert">{error}</p>
          <button className="link" onClick={() => load(attempt + 1)}>
            Retry
          </button>
        </>
      ) : !rows ? (
        <div role="status" className="ranking-loader">
          <i />
          Loading rankings…
        </div>
      ) : (
        <>
          <div className="podium">
            <div className="orb mini" key={rows[0]?.name}>
              {rows.length ? initials(rows[0].name) : <Icon name="star" size={36} />}
            </div>
            <div className="eyebrow">{rows.length ? '#1 · ' + rows[0].name : 'No scores yet'}</div>
            {rows.length ? (
              <>
                <Score value={rows[0].reps} />
                <small>Push-ups</small>
              </>
            ) : (
              <p>Save a set to earn a place on the board.</p>
            )}
          </div>
          {!user.listed ? (
            <button className="row card" onClick={() => navigate('settings')}>
              <Icon name="lock" />
              <span>
                You’re private<small>Join the leaderboard in Settings.</small>
              </span>
              <Icon name="chevron-right" size={18} />
            </button>
          ) : !me ? (
            <button className="primary" onClick={start}>
              Start a set
            </button>
          ) : (
            <p className="chip success">Your rank · #{me.rank}</p>
          )}
          {rows.length > 0 && (
            <>
              <h3>
                {scope === 'gym' ? user.gym : 'Everyone'} · {period === 'week' ? 'Last 7 days' : 'All time'}
              </h3>
              <div className="card ranking-list">
                {rows.map((r, i) => (
                  <div className={'row ' + (r.me ? 'mine' : '')} key={i}>
                    <span className="rank">{r.rank}</span>
                    <div className="round glass">{initials(r.name)}</div>
                    <span>
                      {r.name}
                      {r.me ? ' (You)' : ''}
                      <small>{r.gym}</small>
                    </span>
                    <strong>{number(r.reps)}</strong>
                  </div>
                ))}
              </div>
            </>
          )}
        </>
      )}
    </section>
  )
}

export function ProfilePage({ data: { user, workouts }, navigate, saveProfile }: Props) {
  const [edit, setEdit] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  async function save(p: Profile) {
    setError('')
    setBusy(true)
    try {
      await saveProfile(p)
      setEdit(false)
    } catch (e) {
      setError(message(e))
    } finally {
      setBusy(false)
    }
  }
  return (
    <section>
      <header>
        <h1>Profile</h1>
        <Round icon="gear" label="Settings" onClick={() => navigate('settings')} />
      </header>
      <div className="identity">
        <div className="orb mini" key={user.name}>
          {initials(user.name)}
        </div>
        <h2>{user.name}</h2>
        <small>{user.email}</small>
      </div>
      <Stats
        values={[
          [number(total(workouts)), 'Push-ups'],
          [workouts.length, 'Sets'],
          [streak(workouts), 'Day streak'],
        ]}
      />
      <h3>About you</h3>
      <div className="card">
        {[
          ['Age', user.age + ' years'],
          ['Gym', user.gym],
          ['Sport', user.sport],
          ['Weight', user.weight + ' kg'],
        ].map(([label, v]) => (
          <div key={label} className="row">
            <small>{label}</small>
            <span>{v}</span>
          </div>
        ))}
      </div>
      <button
        className="primary glass"
        onClick={() => {
          setError('')
          setEdit(true)
        }}
      >
        Edit profile
      </button>
      <button className="row" onClick={() => navigate('settings')}>
        <Icon name="gear" />
        Settings
        <Icon name="chevron-right" />
      </button>
      <Modal open={edit} title="Edit profile" close={() => setEdit(false)}>
        <ProfileForm initial={user} busy={busy} save={save} />
        {error && <p role="alert">{error}</p>}
      </Modal>
    </section>
  )
}

type InstallEvent = Event & { prompt: () => Promise<void> }
let install: InstallEvent | undefined
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault()
  install = e as InstallEvent
})
window.addEventListener('appinstalled', () => {
  install = undefined
})
export function Settings({ data: { user }, prefs, update, navigate, saveProfile, logout }: Props) {
  const [goal, setGoal] = useState(false)
  const [listing, setListing] = useState<boolean>()
  const [lessMotion, setLessMotion] = useState(() => stored('reduceMotion', false))
  const [instructions, showInstructions] = useState(false)
  const [error, setError] = useState('')
  async function attempt(action: () => Promise<void>) {
    setError('')
    try {
      await action()
    } catch (e) {
      setError(message(e))
    }
  }
  return (
    <section>
      <header>
        <Round icon="chevron-left" label="Back to profile" onClick={() => navigate('profile')} />
        <h2>Settings</h2>
        <span className="spacer" />
      </header>
      <h3>Training on this device</h3>
      <div className="card">
        <button className="row" onClick={() => setGoal(true)}>
          <Icon name="target" />
          Daily goal<small key={prefs.goal}>{prefs.goal} reps</small>
          <Icon name="chevron-right" size={18} />
        </button>
        <Toggle
          label="Rep sound"
          sub="Play a tone after each push-up."
          checked={prefs.sound}
          change={(sound) => update({ ...prefs, sound })}
        />
        <Toggle
          label="Show arm tracking"
          checked={prefs.joints}
          change={(joints) => update({ ...prefs, joints })}
        />
        <Toggle
          label="Use front camera"
          checked={prefs.front}
          change={(front) => update({ ...prefs, front })}
        />
      </div>
      <h3>Privacy</h3>
      <div className="card">
        <Toggle
          label="Join the leaderboard"
          sub="Show your name, gym and total reps."
          checked={listing ?? user.listed}
          busy={listing !== undefined}
          change={(listed) => {
            setListing(listed)
            void attempt(() => saveProfile({ ...user, listed })).finally(() => setListing(undefined))
          }}
        />
        <div className="row">
          <Icon name="shield-check" />
          <span>
            On-device tracking
            <small>
              Only your rep count, duration and workout time are saved. Video never leaves this device.
            </small>
          </span>
        </div>
      </div>
      <h3>App</h3>
      <div className="card">
        <Toggle
          label="Reduce motion"
          sub="Use less animation on this device."
          checked={lessMotion}
          change={(v) => {
            document.documentElement.dataset.motion = v ? 'reduce' : 'full'
            setLessMotion(v)
            store('reduceMotion', v)
          }}
        />
        {!matchMedia('(display-mode: standalone)').matches && (
          <button
            className="row"
            onClick={() => {
              if (install) {
                void install.prompt()
                install = undefined
              } else showInstructions(true)
            }}
          >
            <Icon name="mobile" />
            Install Push Counter
            <Icon name="chevron-right" size={18} />
          </button>
        )}
        <button className="row danger" onClick={() => void attempt(logout)}>
          Sign out
        </button>
      </div>
      {error && <p role="alert">{error}</p>}
      <Modal open={goal} title="Daily goal" close={() => setGoal(false)}>
        <form
          className="form"
          onSubmit={(e) => {
            e.preventDefault()
            update({ ...prefs, goal: Number(new FormData(e.currentTarget).get('goal')) })
            setGoal(false)
          }}
        >
          <label>
            Push-ups per day
            <input
              type="number"
              inputMode="numeric"
              name="goal"
              defaultValue={prefs.goal}
              min="1"
              max="9999"
              required
            />
          </label>
          <button className="primary">Save goal</button>
        </form>
      </Modal>
      <Modal open={instructions} title="Install Push Counter" close={() => showInstructions(false)}>
        <p>On iPhone, open this page in Safari, tap Share, then Add to Home Screen.</p>
        <p>On Android, open the Chrome menu and choose Install app or Add to Home screen.</p>
      </Modal>
    </section>
  )
}
