import { useState } from 'react'
import { ago, number, sameDay, total } from './client.ts'
import { Head, Light, Jump, Gauge, Choices, Share, Meter } from './kit.tsx'
import {
  challengeDays,
  dateLabel,
  dayIndex,
  getLights,
  measures,
  range,
  weekday,
  type Page,
  type Props,
} from './training.ts'
import { Icon, Round, Stats } from './ui.tsx'
import type { Workout } from './types.ts'

export function Calendar({
  sets,
  goal,
  compact = false,
  onMonth,
}: {
  sets: Workout[]
  goal: number
  compact?: boolean
  onMonth?: (offset: number) => void
}) {
  const [offset, move] = useState(0)
  const [selected, select] = useState<number>()
  const now = new Date()
  const month = new Date(now.getFullYear(), now.getMonth() + offset, 1)
  const count = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate()
  const days = range(count).map((i) => {
    const date = new Date(month.getFullYear(), month.getMonth(), i + 1)
    const items = sets.filter((w) => sameDay(w.at, date))
    return { date, n: total(items), items }
  })
  const active = selected == null ? undefined : days[selected]
  return (
    <div className="calendar">
      <header>
        <Round
          icon="chevron-left"
          label="Previous month"
          onClick={() => {
            move(offset - 1)
            onMonth?.(offset - 1)
            select(undefined)
          }}
        />
        <strong>{dateLabel(month, { month: 'long', year: 'numeric' })}</strong>
        {offset < 0 ? (
          <Round
            icon="chevron-right"
            label="Next month"
            onClick={() => {
              move(offset + 1)
              onMonth?.(offset + 1)
              select(undefined)
            }}
          />
        ) : (
          <span className="spacer" />
        )}
      </header>
      <div className="month" key={offset}>
        {weekday.map((s) => (
          <small key={s}>{s[0]}</small>
        ))}
        {range(dayIndex(month)).map((i) => (
          <i key={'e' + i} />
        ))}
        {days.map(({ date, n }, i) => (
          <button
            key={i}
            style={{ '--alpha': Math.min(1, 0.15 + (0.85 * n) / goal) } as React.CSSProperties}
            aria-label={dateLabel(date) + ', ' + n + ' reps'}
            aria-pressed={i === selected}
            disabled={+date > +now}
            className={n ? 'has-set' : ''}
            onClick={() => select(i === selected ? undefined : i)}
          >
            {(!compact || !n) && i + 1}
            {n >= goal && <i />}
          </button>
        ))}
      </div>
      <div className="legend">
        {active ? (
          <span>
            {dateLabel(active.date)} · {active.n} reps · {active.items.length} sets
          </span>
        ) : (
          <>
            <span>Less</span>
            {[0.12, 0.3, 0.56, 0.78, 1].map((a) => (
              <i style={{ opacity: a }} key={a} />
            ))}
            <span>More</span>
            <small>{number(days.reduce((n, d) => n + d.n, 0))} reps</small>
          </>
        )}
      </div>
    </div>
  )
}

export function Rewards({
  page,
  data: { workouts },
  prefs,
  update,
  navigate,
  notice,
  start,
}: Props & { page: Page }) {
  const stats = measures(workouts)
  const { xp, level, streak, record, badges } = stats
  const items = getLights(workouts, prefs.challenge)
  const owned = items.filter((l) => l.earned)
  const [filter, show] = useState('All')
  const [light, pick] = useState(prefs.light)
  const current = items.find((l) => l.name === light) ?? items[0]
  const complete = badges.filter(([, , v, n]) => v >= n)
  const done = challengeDays(workouts, prefs.challenge)
  const passed = done.filter(Boolean).length
  const last = new Date(prefs.challenge)
  last.setDate(last.getDate() + 7)
  last.setHours(0, 0, 0, 0)
  const ended = !!prefs.challenge && Date.now() >= +last
  const previous = page === 'unlock' ? getLights(workouts.slice(1), prefs.challenge) : []
  const recent =
    owned
      .filter((l) => !previous.some((p) => p.name === l.name && p.earned))
      .sort((a, b) => b.xp - a.xp)[0] ?? owned[0]
  const titles: Partial<Record<Page, string>> = {
    collection: 'Light collection',
    streak: 'Day streak',
    calendar: 'Training calendar',
    achievements: 'Achievements',
    level: 'Your level',
    challenge: '7-day challenge',
    rarity: 'Rarity',
    light: 'Light details',
    unlock: 'Light unlocked',
  }
  const back: Partial<Record<Page, Page>> = {
    calendar: 'streak',
    streak: 'home',
    collection: 'profile',
    achievements: 'profile',
    challenge: 'profile',
    level: 'achievements',
  }
  const view = (name: string) => {
    pick(name)
    navigate('light')
  }
  return (
    <section className="stack" key={page}>
      <Head
        title={titles[page] || 'Rewards'}
        back={() => navigate(back[page] ?? 'collection')}
        end={
          page === 'collection' ? (
            <Round icon="sparkle" label="Rarity" onClick={() => navigate('rarity')} />
          ) : undefined
        }
      />
      {page === 'collection' && (
        <>
          <button className="feature" onClick={() => view(current.name)}>
            <Light name={current.name} size={150} />
            <h1>{current.name}</h1>
            <small>
              {current.tier} · {owned.length} of 24 lights
            </small>
          </button>
          <Choices items={['All', 'Rare', 'Epic', 'Legendary', 'Locked']} value={filter} change={show} />
          <div className="collection">
            {items
              .filter((l) => filter === 'All' || l.tier === filter || (filter === 'Locked' && !l.earned))
              .map((l) => (
                <button
                  key={l.name}
                  onClick={() => view(l.name)}
                  className={'glass ' + (l.earned ? '' : 'locked')}
                >
                  <Light name={l.name} size={90} />
                  {l.name}
                  {l.earned ? (
                    l.name === prefs.light && <Icon name="circle-check" size={16} />
                  ) : (
                    <Icon name="lock" size={16} />
                  )}
                </button>
              ))}
          </div>
          {filter === 'Locked' && owned.length === 24 && <p>You’ve unlocked every light.</p>}
          <div className="card">
            <Jump icon="star" label="Your level" value={'Level ' + level} go={() => navigate('level')} />
            <Jump icon="target" label="7-day challenge" go={() => navigate('challenge')} />
          </div>
        </>
      )}
      {page === 'light' && (
        <>
          <div className="feature" data-hue={current.hue}>
            <div className="chip">{current.tier}</div>
            <h1 className="display">{current.name}</h1>
            <p>
              {current.earned
                ? 'In your collection'
                : number(Math.max(0, current.xp - xp)) + ' XP to unlock'}
              {current.name === 'Drop' && !current.earned ? ' or finish the 7-day challenge.' : ''}
            </p>
            <Light name={current.name} size={240} />
          </div>
          <Stats
            values={[
              [number(xp), 'Your XP'],
              [number(current.xp), 'Unlock XP'],
              [owned.length + '/24', 'Lights'],
            ]}
          />
          {current.earned ? (
            <>
              <button
                className="primary tint"
                onClick={() => {
                  update({ ...prefs, light: current.name })
                  notice(current.name + ' set as your home light')
                  navigate('home')
                }}
              >
                Use as home light
              </button>
              <Share text={'I unlocked ' + current.name + ' in Push Counter!'} />
            </>
          ) : (
            <button className="primary" onClick={start}>
              Start a set
            </button>
          )}
        </>
      )}
      {page === 'unlock' && (
        <>
          <div className="feature">
            <div className="eyebrow">New light unlocked</div>
            <Light name={recent.name} size={250} />
            <h1 className="display">{recent.name}</h1>
            <p>
              {recent.tier} · {owned.length} of 24
            </p>
          </div>
          <button className="primary" onClick={() => view(recent.name)}>
            See my light
          </button>
          <button className="link" onClick={() => navigate('home')}>
            Back to Today
          </button>
        </>
      )}
      {page === 'rarity' && (
        <>
          {['Legendary', 'Epic', 'Rare', 'Common'].map((t) => (
            <div key={t} className="card group">
              <h2>{t}</h2>
              <small>
                {items.filter((l) => l.tier === t && l.earned).length} of{' '}
                {items.filter((l) => l.tier === t).length} earned
              </small>
              <div className="strip">
                {items
                  .filter((l) => l.tier === t)
                  .map((l) => (
                    <button aria-label={l.name} key={l.name} onClick={() => view(l.name)}>
                      <Light name={l.name} size={62} />
                    </button>
                  ))}
              </div>
            </div>
          ))}
        </>
      )}
      {page === 'streak' && (
        <>
          <div className="feature" data-hue="Ember">
            <Light name="Orb" icon="flame" size={174} />
            <strong className="big-num gradient">{streak}</strong>
            <h2>{streak === 1 ? 'day' : 'days'} in a row</h2>
            <p>
              {streak
                ? 'Save a set each day to keep it going.'
                : 'Save your first set today to start a streak.'}
            </p>
          </div>
          <div className="week-keys" data-hue="Ember">
            {range(7).map((i) => {
              const d = ago(6 - i)
              return (
                <span key={i} className={workouts.some((w) => sameDay(w.at, d)) ? 'lit' : ''}>
                  <Icon name={workouts.some((w) => sameDay(w.at, d)) ? 'flame-fill' : 'dots'} />
                  {weekday[dayIndex(d)]}
                </span>
              )
            })}
          </div>
          <div className="card">
            <Jump
              icon="calendar"
              label="Training calendar"
              sub={'Best streak · ' + record + ' days'}
              go={() => navigate('calendar')}
            />
            <Jump icon="target" label="7-day challenge" go={() => navigate('challenge')} />
          </div>
          <Share label="Share my streak" text={'My Push Counter streak is ' + streak + ' days.'} />
        </>
      )}
      {page === 'calendar' && (
        <>
          <div data-hue="Ember">
            <h1>{streak} days</h1>
            <p>Best streak · {record} days</p>
            <Calendar goal={prefs.goal} sets={workouts} />
          </div>
          <small>Dots mark days at or above your current goal.</small>
        </>
      )}
      {page === 'achievements' && (
        <>
          <div className="card">
            <Jump
              icon="star"
              label={'Level ' + level}
              sub={number(xp) + ' XP'}
              value="View level"
              go={() => navigate('level')}
            />
          </div>
          <h2>
            {complete.length} of {badges.length} earned
          </h2>
          <Meter v={complete.length} max={badges.length} />
          <div className="badges">
            {badges.map(([title, unit, current, max], i) => (
              <div className={'card ' + (current >= max ? '' : 'locked')} key={title}>
                <Light name={items[i % 24].name} size={80} />
                <strong>{title}</strong>
                <small>
                  {current >= max ? 'Earned · ' + max + ' ' + unit : current + ' of ' + max + ' ' + unit}
                </small>
                <Meter v={current} max={max} />
              </div>
            ))}
          </div>
        </>
      )}
      {page === 'level' && (
        <>
          <div className="feature">
            <Gauge progress={(xp % 300) / 300} dots>
              <strong className="gradient">{String(level).padStart(2, '0')}</strong>
              <small>Level</small>
            </Gauge>
            <h2>
              {number(xp)} / {number(level * 300)} XP
            </h2>
            <p>Earn 1 XP per rep, 10 per set and 25 for each day you train.</p>
          </div>
          <div className="card">
            <Jump
              icon="sparkle"
              label="Light collection"
              value={owned.length + ' / 24'}
              go={() => navigate('collection')}
            />
            <Jump
              icon="star"
              label="Achievements"
              value={complete.length + ' / 30'}
              go={() => navigate('achievements')}
            />
          </div>
          <button className="primary" onClick={start}>
            Start a set
          </button>
        </>
      )}
      {page === 'challenge' && (
        <>
          <div className="feature" data-hue="Mint">
            <div className="eyebrow">Challenge</div>
            <h1 className="display">
              {passed === 7
                ? 'Challenge complete'
                : !prefs.challenge
                  ? 'Seven days.'
                  : passed + ' of 7 days'}
            </h1>
            <p>
              {ended && passed < 7
                ? 'This challenge has ended. Start a new week whenever you like.'
                : 'Save a set on each of seven consecutive days to earn the Drop light.'}
            </p>
            <Light name="Drop" size={190} />
            <span className="chip">Reward · Drop</span>
          </div>
          <div className="week-keys" data-hue="Mint">
            {range(7).map((i) => (
              <span key={i} className={done[i] ? 'lit' : ''}>
                {done[i] ? <Icon name="check" /> : i + 1}
              </span>
            ))}
          </div>
          {prefs.challenge > 0 && (
            <small className="center">
              Started {dateLabel(prefs.challenge)} · {passed} days recorded
            </small>
          )}
          {passed === 7 ? (
            <button className="primary" onClick={() => view('Drop')}>
              View reward
            </button>
          ) : !prefs.challenge || ended ? (
            <button className="primary" onClick={() => update({ ...prefs, challenge: Date.now() })}>
              Start challenge
            </button>
          ) : (
            <button className="primary" onClick={start}>
              Start a set
            </button>
          )}
        </>
      )}
    </section>
  )
}
