import { useEffect, useState, useRef } from 'react'
import {
  ago,
  api,
  best,
  duration,
  initials,
  message,
  number,
  onDay,
  streak,
  stored,
  store,
  total,
} from './client.ts'
import type { Profile, Rank, Workout } from './types.ts'
import { ProfileForm } from './Welcome.tsx'
import { Brand, Icon, Modal, Glider, Score, Round, Stats, Tabs, Toggle } from './ui.tsx'

import { GoalEditor, GoalOrb, Jump, Light, Share, ModePicker, Choices } from './kit.tsx'
import { Calendar } from './Rewards.tsx'
import {
  dateLabel,
  describe,
  getLights,
  modes,
  nextRoutine,
  daily,
  type Props,
  type Page,
} from './training.ts'
export function Nav({
  page,
  navigate,
  train,
  prefs,
}: Pick<Props, 'navigate' | 'train' | 'prefs'> & { page: Page }) {
  const [quick, setQuick] = useState(false)
  const [plan, choose] = useState(prefs.plan)
  const timed = plan.mode === 'timed'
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
      <button
        className="quick"
        aria-label="Quick start"
        onClick={() => {
          choose(prefs.plan)
          setQuick(true)
        }}
      >
        <Icon name="bolt-fill" size={26} />
      </button>
      <Modal title="Quick start" open={quick} close={() => setQuick(false)}>
        <div className="fast-plan">
          <ModePicker mode={plan.mode} change={(mode) => choose({ ...plan, mode })} />
          {plan.mode !== 'free' && (
            <Choices
              items={timed ? [30, 60, 90, 120] : [5, 10, 15, 20]}
              value={timed ? plan.seconds : plan.reps}
              change={(n) => choose({ ...plan, [timed ? 'seconds' : 'reps']: +n })}
            />
          )}
          <p>{describe(plan)}</p>
          <button
            className="primary tint"
            onClick={() => {
              setQuick(false)
              train(plan)
            }}
          >
            Start {modes[plan.mode].name.toLowerCase()}
          </button>
          <button
            className="link"
            onClick={() => {
              setQuick(false)
              navigate('modes')
            }}
          >
            Customize workout
          </button>
        </div>
      </Modal>
    </nav>
  )
}
export function Home({ data: { user, workouts }, prefs, navigate, train }: Props) {
  const [now, tick] = useState(() => new Date())
  useEffect(() => {
    const timer = setInterval(() => tick(new Date()), 30_000)
    return () => clearInterval(timer)
  }, [])
  const planned = nextRoutine(prefs.routines, now)
  const current = prefs.plan
  const mode = modes[current.mode]
  const widget = prefs.widget
  const lastLight = getLights(workouts, prefs.challenge)
    .filter((l) => l.earned)
    .sort((a, b) => a.xp - b.xp)
    .at(-1)!
  const cards: Record<string, [string, string, string, Page]> = {
    'Next set': [mode.icon, mode.name, describe(current), 'modes'],
    'Weekly progress': [
      'chart-bar',
      number(daily(workouts).reduce((a, d) => a + d.reps, 0)) + ' reps',
      'Last 7 days',
      'weekly',
    ],
    Streak: ['flame', streak(workouts) + ' days', 'Your current streak', 'streak'],
    'Latest light': ['', lastLight.name, lastLight.tier, 'collection'],
    '7-day challenge': ['target', '7-day challenge', 'Earn the Drop light', 'challenge'],
    'Training plan': [
      'calendar',
      planned?.routine.name ?? 'Plan a workout',
      planned ? dateLabel(planned.date) + ' · ' + planned.routine.time : 'Choose days and time',
      'routines',
    ],
  }
  const [icon, title, sub, go] = cards[widget] ?? cards['Next set']
  const today = onDay(workouts)
  const n = total(today)
  return (
    <section className="home" data-hue={n >= prefs.goal ? 'Mint' : prefs.hue}>
      <header>
        <Brand />
        <div className="actions">
          <button className="pill glass" title="Day streak" onClick={() => navigate('streak')}>
            <Icon name="flame-fill" size={17} />
            {streak(workouts)}
          </button>
          <button className="round glass" onClick={() => navigate('profile')} aria-label="Profile">
            {initials(user.name)}
          </button>
        </div>
      </header>
      <div className="goal">
        <GoalOrb
          count={n}
          goal={prefs.goal}
          light={prefs.light}
          hue={n >= prefs.goal ? 'Mint' : prefs.hue}
        />
        <div className="eyebrow">Push-ups today</div>
        <Score value={n} />
        <button className={'chip ' + (n >= prefs.goal ? 'success' : '')} onClick={() => navigate('goal')}>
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
      <div className="card home-card">
        <button className="home-link" onClick={() => navigate(go)}>
          <Light
            name={widget === 'Latest light' ? title : 'Tile'}
            size={64}
            hue={widget === 'Latest light' ? undefined : widget === 'Next set' ? mode.hue : prefs.hue}
            icon={icon}
          />
          <span>
            <span className="eyebrow">
              {widget} <Icon name="chevron-right" size={11} />
            </span>
            <strong>{title}</strong>
            <small>{sub}</small>
          </span>
        </button>
        <button
          className="primary start"
          aria-label="Start a set"
          onClick={() => train(widget === 'Training plan' && planned ? planned.routine.plan : current)}
        >
          Start
        </button>
      </div>
      <button className="home-modes" onClick={() => navigate('modes')}>
        Workout modes <Icon name="chevron-right" size={13} />
      </button>
    </section>
  )
}

function History({ workouts }: { workouts: Workout[] }) {
  const [limit, setLimit] = useState(4)
  const more = limit > 4
  return (
    <>
      <h3>Recent sets</h3>
      <div className="card">
        {workouts.length === 0 ? (
          <p className="empty">Your saved sets will appear here.</p>
        ) : (
          workouts.slice(0, limit).map((w) => (
            <div className="row" key={w.id}>
              <span className="tile">
                <Icon name="bolt-fill" size={18} />
              </span>
              <span>
                {number(w.reps)} push-ups
                <small>
                  {dateLabel(w.at, {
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
          <button
            aria-expanded={more}
            className="row more"
            onClick={() => setLimit(limit >= workouts.length ? 4 : limit + 20)}
          >
            {limit >= workouts.length
              ? 'Show less'
              : workouts.length > limit + 20
                ? 'Show more sets'
                : 'Show all sets'}{' '}
            <Icon name="chevron-right" size={16} />
          </button>
        )}
      </div>
    </>
  )
}
export function Insights({ data: { workouts }, prefs, navigate }: Props) {
  const [period, periodChange] = useState<'Day' | 'Week' | 'Month'>('Week')
  const [selected, select] = useState<number>()
  const [offset, setOffset] = useState(0)
  const now = new Date()
  const month = new Date(now.getFullYear(), now.getMonth() + offset, 1)
  const finger = useRef({ x: 0, drag: false })
  const size =
    period === 'Day'
      ? 6
      : period === 'Week'
        ? 7
        : new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate()
  const days = Array.from({ length: size }, (_, i) => {
    const date =
      period === 'Month'
        ? new Date(month.getFullYear(), month.getMonth(), i + 1)
        : ago(period === 'Day' ? 0 : size - 1 - i)
    const day = onDay(workouts, date)
    const sets = period === 'Day' ? day.filter((w) => Math.floor(new Date(w.at).getHours() / 4) === i) : day
    const short = dateLabel(date, { weekday: 'short' })
    const label = period === 'Day' ? i * 4 + 'h' : period === 'Week' ? short : date.getDate()
    const title =
      period === 'Day'
        ? i * 4 + ':00 – ' + (i + 1) * 4 + ':00'
        : dateLabel(date, { month: 'short', day: 'numeric' })
    return { title, label, sets, n: total(sets) }
  })
  const all = days.flatMap((d) => d.sets)
  const peak = Math.max(...days.map((d) => d.n))
  const max = Math.max(period === 'Day' ? 1 : prefs.goal, peak)
  return (
    <section>
      <header>
        <h1>Insights</h1>
        <Tabs
          labels={{ Day: 'Day', Week: 'Week', Month: 'Month' }}
          value={period}
          change={(p) => {
            periodChange(p)
            if (p !== 'Month') setOffset(0)
            select(undefined)
          }}
        />
      </header>
      <p className="sub" key={period}>
        {period === 'Day'
          ? 'Today'
          : period === 'Week'
            ? 'Last 7 days'
            : dateLabel(month, { month: 'long', year: 'numeric' })}
      </p>
      <Score value={total(all)} />
      <div className="chip">
        <Icon name="chart-activity" size={16} />
        Total push-ups
      </div>
      {period === 'Month' ? (
        <Calendar goal={prefs.goal} sets={workouts} compact onMonth={setOffset} />
      ) : (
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
                  className={(i === selected || (selected == null && n === peak)) && n ? 'lit' : ''}
                />
                {(size <= 7 || i % 6 === 0 || i === 29) && <small>{label}</small>}
              </button>
            ))}
          </div>
        </div>
      )}
      <Stats
        values={[
          [all.length, 'Sets'],
          [number(best(all)), 'Best set'],
          [duration(all.reduce((s, w) => s + w.seconds, 0)), 'Active time'],
        ]}
      />
      <div className="card">
        <Jump
          icon="chart-bar"
          label="Reports"
          sub="Trends, comparisons and highlights"
          go={() => navigate('reports')}
        />
        <Jump
          icon="calendar"
          label="Set history"
          sub="Review sets and add notes"
          go={() => navigate('history')}
        />
      </div>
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
          {rows.length >= 3 ? (
            <div className="trio">
              {[1, 0, 2].map((i) => (
                <div key={i} data-hue={['Solar', 'Ocean', 'Ember'][i]}>
                  <div className="orb mini">{initials(rows[i].name)}</div>
                  <strong>
                    #{rows[i].rank} {rows[i].me ? 'You' : rows[i].name}
                  </strong>
                  <small>{number(rows[i].reps)} reps</small>
                </div>
              ))}
            </div>
          ) : (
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
          )}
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
      <div className="invite">
        <Share label="Invite a friend" text="Join me on Push Counter and compare our weekly push-ups." />
      </div>
    </section>
  )
}

export function ProfilePage({ data: { user, workouts }, navigate, saveProfile, prefs }: Props) {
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
      <button className="card callout plus-entry" onClick={() => navigate('plus')}>
        <Light name="Orbit" size={76} />
        <span>
          Push Plus<small>Preview plans and benefits</small>
        </span>
        <Icon name="chevron-right" />
      </button>
      <h3>Training</h3>
      <div className="card">
        <Jump
          icon="bolt"
          label="Workout modes"
          value={modes[prefs.plan.mode].name}
          go={() => navigate('modes')}
        />
        <Jump icon="calendar" label="Training plan" go={() => navigate('routines')} />
        <Jump icon="target" label="7-day challenge" go={() => navigate('challenge')} />
        <Jump
          icon="sparkle"
          label="Light collection"
          value={getLights(workouts, prefs.challenge).filter((l) => l.earned).length + ' of 24'}
          go={() => navigate('collection')}
        />
        <Jump icon="star" label="Achievements" go={() => navigate('achievements')} />
      </div>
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
      <Jump icon="chat-bubble" label="Help & feedback" go={() => navigate('help')} />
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
      <h3>General</h3>
      <div className="card">
        <Jump icon="bell" label="Notifications" go={() => navigate('notices')} />
        <Jump icon="sun" label="Appearance" value={prefs.hue} go={() => navigate('appearance')} />
        <Jump icon="calendar" label="Training plan" go={() => navigate('routines')} />
      </div>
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
        <Jump
          icon="shield-check"
          label="Privacy & data"
          sub="Export or delete your account"
          go={() => navigate('privacy')}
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
      <GoalEditor
        open={goal}
        value={prefs.goal}
        change={(goal) => update({ ...prefs, goal })}
        close={() => setGoal(false)}
      />
      <Modal open={instructions} title="Install Push Counter" close={() => showInstructions(false)}>
        <p>On iPhone, open this page in Safari, tap Share, then Add to Home Screen.</p>
        <p>On Android, open the Chrome menu and choose Install app or Add to Home screen.</p>
      </Modal>
    </section>
  )
}
