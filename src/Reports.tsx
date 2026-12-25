import { useState } from 'react'
import { ago, best, duration, number, byDay, onDay, stored, store, total } from './client.ts'
import {
  activity,
  daily,
  dateLabel,
  getLights,
  measures,
  memoKey,
  modes,
  range,
  timeLabel,
  type Memo,
  type Page,
  type Props,
} from './training.ts'
import { GoalEditor, Head, Jump, Led, Light, Meter, Share, Choices } from './kit.tsx'
import { Icon, Stats, Score } from './ui.tsx'

const reports: [Page, string, string, string][] = [
  ['activity', 'Sets today', 'bolt', 'Time of day and pace'],
  ['breakdown', 'By workout', 'chart-bar', 'Reps by training mode'],
  ['performance', 'Training time', 'timer', 'Active minutes and best hours'],
  ['compare', 'Compare weeks', 'chart-activity', 'Last seven days vs previous seven'],
  ['trend', 'Trend', 'arrow-up', 'Monthly volume and personal bests'],
  ['history', 'Set history', 'calendar', 'All recorded sets and reflections'],
  ['weekly', 'Weekly report', 'star', 'Save or share a summary'],
  ['year', 'Year in review', 'sparkle', 'Your year in push-ups'],
]
export function MiniChart({ values, labels }: { values: number[]; labels: string[] }) {
  const [selected, pick] = useState<number>()
  const max = Math.max(1, ...values)
  return (
    <div className="mini-chart">
      <small>
        {selected != null
          ? labels[selected] + ' · ' + number(values[selected])
          : 'Peak · ' + number(Math.max(...values))}
      </small>
      <div>
        {values.map((n, i) => (
          <button
            key={i}
            aria-label={labels[i] + ', ' + n}
            aria-pressed={i === selected}
            onClick={() => pick(i === selected ? undefined : i)}
          >
            <i
              className={i === selected || n === max ? 'high' : ''}
              style={{ height: Math.max(3, (120 * n) / max) }}
            />
            <small>{labels[i].slice(0, values.length > 8 ? 1 : 3)}</small>
          </button>
        ))}
      </div>
    </div>
  )
}
function reportImage(title: string, heading: string, values: [number | string, string][], hue: string) {
  const canvas = document.createElement('canvas')
  canvas.width = 1080
  canvas.height = 1350
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = '#050506'
  ctx.fillRect(0, 0, 1080, 1350)
  const glow = ctx.createRadialGradient(540, 530, 20, 540, 530, 750)
  glow.addColorStop(0, hue + '99')
  glow.addColorStop(1, hue + '00')
  ctx.fillStyle = glow
  ctx.fillRect(0, 0, 1080, 1350)
  ctx.textAlign = 'center'
  const text = (s: string, y: number, size: number, color = 'white') => {
    ctx.fillStyle = color
    ctx.font = '650 ' + size + 'px Mona, sans-serif'
    ctx.fillText(s, 540, y, 960)
  }
  text('Push Counter', 135, 48)
  text(title, 330, 44, '#D6DCEC')
  text(heading, 655, 170)
  text('PUSH-UPS', 752, 35, '#E7EAFF')
  values.forEach(([v, k], i) => {
    text(v + '  ·  ' + k, 960 + i * 82, 46)
  })
  const a = document.createElement('a')
  a.download = 'push-counter-report.png'
  a.href = canvas.toDataURL()
  a.click()
}
export function Reports({
  page,
  data: { workouts, user },
  prefs,
  navigate,
  start,
  notice,
  update,
}: Props & { page: Page }) {
  const [goal, adjust] = useState(false)
  const [memos, write] = useState(() => stored<Record<string, Memo>>(memoKey(user.id), {}))
  const [selected, pick] = useState(workouts[0]?.id)
  const [filter, show] = useState('All')
  const [limit, more] = useState(25)
  const current = workouts.find((w) => w.id === selected)
  const entry = memos[selected]
  const [mood, feel] = useState(entry?.mood || '')
  const [note, edit] = useState(entry?.note || '')
  const day = onDay(workouts)
  const days = daily(workouts)
  const week = days.flatMap((d) => d.items)
  const prior = daily(workouts, 7, 7).flatMap((d) => d.items)
  const left = total(prior),
    right = total(week)
  const now = new Date()
  const yearly = page === 'year'
  const annual = yearly ? workouts.filter((w) => new Date(w.at).getFullYear() === now.getFullYear()) : []
  const months =
    yearly || page === 'trend'
      ? range(12).map((i) => {
          const month = new Date(now.getFullYear(), yearly ? i : now.getMonth() + i - 11, 1)
          return { n: 0, label: dateLabel(month, { month: 'short' }) }
        })
      : []
  if (months.length) {
    for (const w of yearly ? annual : workouts) {
      const d = new Date(w.at)
      const i = yearly
        ? d.getMonth()
        : 11 + (d.getFullYear() - now.getFullYear()) * 12 + d.getMonth() - now.getMonth()
      if (months[i]) months[i].n += w.reps
    }
  }
  const report = yearly ? annual : week
  const dates = yearly ? String(now.getFullYear()) : dateLabel(ago(6)) + ' – ' + dateLabel(now)
  const title =
    reports.find((r) => r[0] === page)?.[1] ??
    (page === 'goal' ? 'Daily goal' : page === 'reflection' ? 'Reflection' : 'Reports')
  const nums: [number | string, string][] = [
    [report.length, 'Sets'],
    [number(best(report)), 'Best set'],
    [byDay(report).size, 'Active days'],
  ]
  const weekday = days.map((d) => dateLabel(d.date, { weekday: 'short' }))
  const buckets = range(6).map((i) => day.filter((w) => Math.floor(new Date(w.at).getHours() / 4) === i))
  const hours = range(24).map((i) => total(week.filter((w) => new Date(w.at).getHours() === i)))
  const peak = hours.indexOf(Math.max(...hours))
  const byMode =
    page !== 'breakdown'
      ? []
      : Object.entries(modes).map(([k, m]) => ({
          ...m,
          sets: workouts.filter((w) => (memos[w.id]?.mode ?? 'free') === k),
        }))
  const previous =
    page === 'reports'
      ? 'insights'
      : page === 'reflection'
        ? 'history'
        : page === 'goal'
          ? 'home'
          : 'reports'
  function choose(id: string) {
    pick(id)
    feel(memos[id]?.mood || '')
    edit(memos[id]?.note || '')
    navigate('reflection')
  }
  return (
    <section className="stack" key={page}>
      <Head title={title} back={() => navigate(previous)} />
      {page === 'reports' && (
        <>
          <div className="card">
            {reports.map(([p, label, icon, sub]) => (
              <Jump key={p} label={label} icon={icon} sub={sub} go={() => navigate(p)} />
            ))}
          </div>
          <div className="card">
            <Jump icon="flame" label="Streak calendar" go={() => navigate('calendar')} />
            <Jump icon="target" label="Daily goal" go={() => navigate('goal')} />
          </div>
        </>
      )}
      {page === 'goal' && (
        <>
          <div className="feature">
            <Light name={prefs.light} hue={prefs.hue} size={160} />
            <Score value={total(day)} />
            <p>of {prefs.goal} push-ups today</p>
          </div>
          <Meter v={total(day)} max={prefs.goal} />
          <Stats
            values={[
              [number(Math.max(0, prefs.goal - total(day))), 'Remaining'],
              [day.length, 'Sets'],
              [number(best(day)), 'Best today'],
            ]}
          />
          <div className="card">
            <Jump label="Adjust daily target" value={prefs.goal} icon="target" go={() => adjust(true)} />
            <GoalEditor
              open={goal}
              value={prefs.goal}
              change={(goal) => update({ ...prefs, goal })}
              close={() => adjust(false)}
            />
            <Jump label="Training calendar" icon="calendar" go={() => navigate('calendar')} />
          </div>
          <button className="primary" onClick={start}>
            Start a set
          </button>
        </>
      )}
      {page === 'history' && (
        <>
          <Choices items={['All', 'With notes', 'This week']} value={filter} change={show} />
          <div className="card">
            {workouts
              .filter(
                (w) =>
                  filter === 'All' ||
                  (filter === 'This week' ? week.includes(w) : memos[w.id]?.note || memos[w.id]?.mood),
              )
              .slice(0, limit)
              .map((w) => (
                <Jump
                  key={w.id}
                  label={number(w.reps) + ' reps · ' + duration(w.seconds)}
                  sub={
                    dateLabel(w.at, { month: 'short', day: 'numeric', year: 'numeric' }) +
                    ' · ' +
                    timeLabel(w.at) +
                    ' · ' +
                    modes[memos[w.id]?.mode ?? 'free'].name
                  }
                  icon={memos[w.id]?.note ? 'chat-bubble' : 'bolt'}
                  go={() => choose(w.id)}
                />
              ))}
          </div>
          {workouts.length > limit && (
            <button className="link" onClick={() => more(limit + 25)}>
              Show more
            </button>
          )}
          <small>Choose a set to add or edit a reflection.</small>
        </>
      )}
      {page === 'reflection' && !current && (
        <p>No set selected. Choose a recorded set from your history.</p>
      )}
      {page === 'reflection' && current && (
        <>
          <div className="feature">
            <Led text={duration(current.seconds)} />
            <h1>{current.reps} push-ups</h1>
            <p>
              {dateLabel(current.at)} · {timeLabel(current.at)} ·{' '}
              {Math.round((current.reps * 60) / current.seconds)} reps/min
            </p>
          </div>
          <h2>How did it feel?</h2>
          <Choices items={['Easy', 'Steady', 'Tough']} value={mood} change={feel} />
          <textarea
            className="glass"
            maxLength={500}
            placeholder="Add a note (optional)"
            aria-label="Reflection"
            value={note}
            onChange={(e) => edit(e.target.value)}
          />
          <small>Notes stay on this device.</small>
          <button
            className="primary"
            onClick={() => {
              const next = { ...memos, [current.id]: { mood, note, mode: entry?.mode ?? 'free' } }
              if (!store(memoKey(user.id), next)) return notice('Could not save your note.')
              write(next)
              notice('Reflection saved')
              navigate('history')
            }}
          >
            Save reflection
          </button>
        </>
      )}
      {page === 'activity' && (
        <>
          <div className="feature">
            <Light name="Tile" icon="bolt" size={140} />
            <Score value={day.length} />
            <p>sets today</p>
          </div>
          <div className="card group">
            <h2>When you train</h2>
            <MiniChart labels={range(6).map((i) => i * 4 + 'h')} values={buckets.map((b) => b.length)} />
          </div>
          <Stats
            values={[
              [day.length ? timeLabel(day[day.length - 1].at) : '—', 'First set'],
              [day.length ? timeLabel(day[0].at) : '—', 'Latest'],
              [day.length ? Math.round((total(day) * 60) / activity(day)) : '—', 'Reps/min'],
            ]}
          />
        </>
      )}
      {page === 'breakdown' && (
        <>
          <div className="feature">
            <Score value={total(workouts)} />
            <p>all-time push-ups</p>
          </div>
          {byMode.map((m) => (
            <div className="card group" key={m.name}>
              <div className="split">
                <strong>{m.name}</strong>
                <span>{number(total(m.sets))} reps</span>
              </div>
              <Meter v={total(m.sets)} max={total(workouts)} />
              <small>
                {m.sets.length} sets · {duration(activity(m.sets))}
              </small>
            </div>
          ))}
          <small>Modes are stored on this device. Sets without a saved mode appear under Open set.</small>
        </>
      )}
      {page === 'performance' && (
        <>
          <div className="feature">
            <strong className="big-num gradient">
              {Math.floor(activity(week) / 60)}m {activity(week) % 60}s
            </strong>
            <p>Active time · last seven days</p>
          </div>
          <div className="card group">
            <h2>Seconds by day</h2>
            <MiniChart values={days.map((d) => activity(d.items))} labels={weekday} />
          </div>
          <div className="card group">
            <h2>Peak training hour</h2>
            <div className="heat">
              {hours.map((n, i) => (
                <i
                  key={i}
                  title={i + ':00 · ' + n}
                  style={{ opacity: 0.12 + (0.88 * n) / Math.max(1, ...hours) }}
                />
              ))}
            </div>
            <p>{week.length ? peak + ':00 – ' + (peak + 1) + ':00' : 'No sets this week'}</p>
          </div>
        </>
      )}
      {page === 'compare' && (
        <>
          <div className="feature">
            <strong className="big-num gradient">
              {right - left >= 0 ? '+' : ''}
              {number(right - left)}
            </strong>
            <p>push-ups vs the previous seven days</p>
          </div>
          <div className="card group">
            {[prior, week].map((s, i) => (
              <div key={i}>
                <div className="split">
                  <p>{i ? 'Last 7 days' : 'Previous 7 days'}</p>
                  <strong>{number(total(s))}</strong>
                </div>
                <Meter v={total(s)} max={Math.max(left, right)} />
              </div>
            ))}
          </div>
          <Stats
            values={[
              [week.length - prior.length, 'Set change'],
              [best(week) - best(prior), 'Best set Δ'],
              [Math.round((activity(week) - activity(prior)) / 60), 'Minutes Δ'],
            ]}
          />
        </>
      )}
      {page === 'trend' && (
        <>
          <div className="feature">
            <Score value={months.reduce((a, m) => a + m.n, 0)} />
            <p>push-ups in the last 12 months</p>
          </div>
          <div className="card group">
            <h2>Monthly volume</h2>
            <MiniChart values={months.map((m) => m.n)} labels={months.map((m) => m.label)} />
          </div>
          <Stats
            values={[
              [number(best(workouts)), 'Best set'],
              [number(Math.max(...months.map((m) => m.n))), 'Best month'],
              [measures(workouts).record, 'Best streak'],
            ]}
          />
          <button className="primary glass" onClick={() => navigate('year')}>
            Year in review
          </button>
        </>
      )}
      {(page === 'weekly' || yearly) && (
        <>
          <div className="card poster">
            <span className="eyebrow">Push Counter · {dates}</span>
            <Light name={prefs.light} hue={prefs.hue} size={142} />
            <Score value={total(report)} />
            <p>push-ups</p>
            <MiniChart
              values={yearly ? months.map((m) => m.n) : days.map((d) => d.reps)}
              labels={yearly ? months.map((m) => m.label) : weekday}
            />
            <Stats values={nums} />
          </div>
          {yearly && (
            <small>
              You've unlocked {getLights(workouts, prefs.challenge).filter((l) => l.earned).length} lights
              since joining.
            </small>
          )}
          <Share
            label={yearly ? 'Share my year' : 'Share report'}
            text={dates + ' · ' + number(total(report)) + ' push-ups in ' + report.length + ' sets.'}
          />
          <button
            className="link"
            onClick={() =>
              reportImage(
                dates,
                number(total(report)),
                nums,
                getComputedStyle(document.documentElement).getPropertyValue('--blue').trim(),
              )
            }
          >
            Save image
          </button>
        </>
      )}
      {!workouts.length && page !== 'goal' && (
        <button className="primary" onClick={start}>
          <Icon name="bolt" />
          Record your first set
        </button>
      )}
    </section>
  )
}
