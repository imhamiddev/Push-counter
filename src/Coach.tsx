import { useState } from 'react'
import { duration } from './client.ts'
import { Choices, Gauge, Head, Led, Light, ModePicker, Jump } from './kit.tsx'
import {
  dayIndex,
  daysText,
  describe,
  modes,
  openSet,
  range,
  weekday,
  type Plan,
  type Props,
  type Routine,
} from './training.ts'
import { Icon, Round, Toggle, Modal } from './ui.tsx'

function Quantity({
  label,
  value,
  min = 1,
  max = 999,
  change,
}: {
  label: string
  value: number
  min?: number
  max?: number
  change: (n: number) => void
}) {
  return (
    <label className="quantity">
      {label}
      <input
        type="number"
        inputMode="numeric"
        min={min}
        max={max}
        value={value || ''}
        onChange={(e) => change(Math.max(0, Math.min(max, Math.floor(+e.target.value))))}
        onBlur={() => {
          if (value < min) change(min)
        }}
      />
    </label>
  )
}
export function validPlan(p: Plan) {
  return (
    p.mode === 'free' ||
    (p.mode === 'timed'
      ? p.seconds >= 5
      : p.reps >= 1 && (p.mode !== 'rounds' || (p.rounds >= 2 && p.rest >= 5)))
  )
}
function PlanEditor({ plan: p, set }: { plan: Plan; set: (p: Plan) => void }) {
  const timed = p.mode === 'timed',
    rounds = p.mode === 'rounds'
  const change = (value: number) => set({ ...p, [timed ? 'seconds' : 'reps']: value })
  return (
    <>
      <ModePicker mode={p.mode} change={(mode) => set({ ...p, mode })} />
      <div key={p.mode} className="plan-preview" data-hue={modes[p.mode].hue}>
        {p.mode === 'free' ? (
          <Light name="Tile" size={182} icon="bolt" />
        ) : (
          <Gauge progress={timed ? p.seconds / 300 : p.reps / 50}>
            {timed ? (
              <Led text={duration(p.seconds)} />
            ) : (
              <strong className="gradient">
                {rounds ? p.rounds + '×' : ''}
                {p.reps}
              </strong>
            )}
            <small>{timed ? 'Time limit' : rounds ? 'Rounds × reps' : 'Push-ups'}</small>
          </Gauge>
        )}
        <h2>{modes[p.mode].name}</h2>
        <p>{modes[p.mode].description}</p>
      </div>
      {p.mode !== 'free' && (
        <>
          <Choices
            items={timed ? [30, 60, 90, 120] : [5, 10, 15, 20]}
            value={timed ? p.seconds : p.reps}
            change={(v) => change(+v)}
          />
          <div className="card">
            <Quantity
              label={timed ? 'Seconds' : 'Target reps'}
              value={timed ? p.seconds : p.reps}
              min={timed ? 5 : 1}
              max={timed ? 3600 : 999}
              change={change}
            />
            {rounds && (
              <>
                <Quantity
                  label="Rounds"
                  min={2}
                  max={20}
                  value={p.rounds}
                  change={(rounds) => set({ ...p, rounds })}
                />
                <Quantity
                  label="Rest between rounds (s)"
                  value={p.rest}
                  min={5}
                  max={600}
                  change={(rest) => set({ ...p, rest })}
                />
              </>
            )}
          </div>
        </>
      )}
    </>
  )
}

export function Modes({ prefs, update, train, navigate }: Props) {
  const [p, set] = useState(prefs.plan)
  return (
    <section className="stack">
      <Head
        title="Workout modes"
        back={() => navigate('home')}
        end={<Round icon="calendar" label="Training plan" onClick={() => navigate('routines')} />}
      />
      <PlanEditor plan={p} set={set} />
      <div className="card">
        <Toggle
          label="3-second countdown"
          checked={prefs.countdown}
          change={(countdown) => update({ ...prefs, countdown })}
        />
        <Jump
          icon="calendar"
          label="Training plan"
          go={() => navigate('routines')}
          value={prefs.routines.length || 'Set up'}
        />
      </div>
      <button
        className="primary tint"
        disabled={!validPlan(p)}
        onClick={() => {
          update({ ...prefs, plan: p })
          train(p)
        }}
      >
        <Icon name="bolt-fill" />
        Start {modes[p.mode].name.toLowerCase()}
      </button>
      <button
        className="link"
        disabled={!validPlan(p)}
        onClick={() => {
          update({ ...prefs, plan: p })
          navigate('home')
        }}
      >
        Set as default
      </button>
    </section>
  )
}

const presets = [
  { name: 'Morning ten', days: [0, 2, 4], time: '07:30', plan: { ...openSet, mode: 'target' as const } },
  {
    name: 'Lunch minute',
    days: [0, 1, 2, 3, 4],
    time: '12:00',
    plan: { ...openSet, mode: 'timed' as const },
  },
  { name: 'Weekend rounds', days: [5, 6], time: '10:00', plan: { ...openSet, mode: 'rounds' as const } },
  { name: 'My workout', days: [dayIndex(new Date())], time: '18:00', plan: openSet },
]
export function Routines({ prefs, update, navigate, train }: Props) {
  const [stage, set] = useState<'list' | 'templates' | 'edit' | 'schedule' | 'review' | 'done' | 'detail'>(
    'list',
  )
  const [draft, edit] = useState<Routine>({ ...presets[0], id: '', active: true })
  const [remove, ask] = useState(false)
  const all = prefs.routines
  const save = (value: Routine) =>
    update({
      ...prefs,
      widget: !all.length && prefs.widget === 'Next set' ? 'Training plan' : prefs.widget,
      routines: [...all.filter((r) => r.id !== value.id), value],
    })
  const existing = all.some((r) => r.id === draft.id)
  const to = (s: typeof stage) => {
    set(s)
    window.scrollTo(0, 0)
  }
  const detail = (r: Routine) => (
    <div className="card">
      <div className="row">
        <Icon name="clock" />
        <span>
          {r.time}
          <small>{daysText(r)}</small>
        </span>
      </div>
      <div className="row">
        <Icon name={modes[r.plan.mode].icon} />
        <span>
          {modes[r.plan.mode].name}
          <small>{describe(r.plan)}</small>
        </span>
      </div>
    </div>
  )
  return (
    <section className="stack" key={stage}>
      <Head
        title={
          {
            list: 'Training plan',
            templates: 'Choose a template',
            edit: 'Workout',
            schedule: 'Schedule',
            review: 'Review plan',
            done: 'Plan saved',
            detail: 'Workout details',
          }[stage]
        }
        back={() =>
          stage === 'list'
            ? navigate('modes')
            : to(stage === 'schedule' ? 'edit' : stage === 'review' ? 'schedule' : 'list')
        }
        end={
          stage === 'list' ? (
            <Round label="Add workout" icon="plus" onClick={() => to('templates')} />
          ) : undefined
        }
      />
      {stage === 'list' && (
        <>
          {!all.length ? (
            <div className="feature">
              <Light name="Tile" icon="calendar" />
              <h1>Plan your next set.</h1>
              <p>Choose your workout and the days it appears on Home.</p>
            </div>
          ) : (
            <div className="card">
              {all.map((r) => (
                <Jump
                  key={r.id}
                  icon={modes[r.plan.mode].icon}
                  label={r.name}
                  sub={daysText(r) + ' · ' + r.time}
                  value={r.active ? 'On' : 'Off'}
                  go={() => {
                    edit(r)
                    to('detail')
                  }}
                />
              ))}
            </div>
          )}
          <button className="primary" onClick={() => to('templates')}>
            New workout
          </button>
          <small className="center">
            Plans are saved on this device. Reminders appear while the app is open.
          </small>
        </>
      )}
      {stage === 'templates' && (
        <>
          {presets.map((r, i) => (
            <button
              className="card callout"
              key={i}
              onClick={() => {
                edit({ ...r, id: crypto.randomUUID(), active: true })
                to('edit')
              }}
            >
              <Light name="Tile" size={68} icon={modes[r.plan.mode].icon} hue={modes[r.plan.mode].hue} />
              <span>
                {i === 3 ? 'Build your own' : r.name}
                <small>{describe(r.plan)}</small>
              </span>
              <Icon name="chevron-right" />
            </button>
          ))}
        </>
      )}
      {stage === 'edit' && (
        <>
          <PlanEditor plan={draft.plan} set={(plan) => edit({ ...draft, plan })} />
          <button className="primary" disabled={!validPlan(draft.plan)} onClick={() => to('schedule')}>
            Choose days
          </button>
        </>
      )}
      {stage === 'schedule' && (
        <>
          <div className="feature">
            <Light
              name="Tile"
              icon={modes[draft.plan.mode].icon}
              hue={modes[draft.plan.mode].hue}
              size={135}
            />
            <Led text={draft.time || '00:00'} />
          </div>
          <div className="form">
            <label>
              Workout name
              <input
                value={draft.name}
                maxLength={40}
                onChange={(e) => edit({ ...draft, name: e.target.value })}
              />
            </label>
            <label>
              Start time
              <input
                type="time"
                value={draft.time}
                onChange={(e) => edit({ ...draft, time: e.target.value })}
              />
            </label>
          </div>
          <h3>Repeat</h3>
          <div className="week-keys">
            {weekday.map((day, i) => (
              <button
                className="glass"
                key={i}
                aria-label={day}
                aria-pressed={draft.days.includes(i)}
                onClick={() =>
                  edit({
                    ...draft,
                    days: draft.days.includes(i) ? draft.days.filter((d) => d !== i) : [...draft.days, i],
                  })
                }
              >
                {day[0]}
              </button>
            ))}
          </div>
          <button
            className="primary"
            disabled={!draft.name.trim() || !draft.days.length || !draft.time}
            onClick={() => to('review')}
          >
            Review workout
          </button>
        </>
      )}
      {(stage === 'review' || stage === 'detail') && (
        <>
          <div className="feature">
            <Light name="Tile" icon={modes[draft.plan.mode].icon} hue={modes[draft.plan.mode].hue} />
            <h1>{draft.name}</h1>
          </div>
          {detail(draft)}
          {stage === 'review' ? (
            <button
              className="primary tint"
              onClick={() => {
                save(draft)
                to('done')
              }}
            >
              Save workout
            </button>
          ) : (
            <>
              <div className="card">
                <Toggle
                  label="Active"
                  checked={draft.active}
                  change={(active) => {
                    const r = { ...draft, active }
                    edit(r)
                    save(r)
                  }}
                />
              </div>
              <button className="primary" onClick={() => train(draft.plan)}>
                Start now
              </button>
              <button className="primary glass" onClick={() => to('edit')}>
                Edit workout
              </button>
              {existing && (
                <button className="link danger" onClick={() => ask(true)}>
                  Delete workout
                </button>
              )}
            </>
          )}
        </>
      )}
      {stage === 'done' && (
        <>
          <div className="feature">
            <Light name="Orb" hue="Mint" icon="circle-check" />
            <h1>You're all set.</h1>
            <p>
              {draft.name} · {draft.time}
            </p>
          </div>
          <button className="primary" onClick={() => to('list')}>
            See my plan
          </button>
          <button className="link" onClick={() => navigate('home')}>
            Back to Today
          </button>
        </>
      )}
      <Modal title="Delete planned workout?" open={remove} close={() => ask(false)}>
        <p>Your recorded sets will stay in Insights.</p>
        <button
          className="primary"
          onClick={() => {
            update({ ...prefs, routines: all.filter((r) => r.id !== draft.id) })
            ask(false)
            to('list')
          }}
        >
          Delete workout
        </button>
      </Modal>
    </section>
  )
}

export function Setup({ data, prefs, update, navigate, train }: Props) {
  const [step, advance] = useState(0)
  const [goal, choose] = useState(prefs.goal)
  const [mode, pick] = useState(prefs.plan.mode)
  const [intent, select] = useState(prefs.intent)
  const [reminders, enable] = useState(prefs.reminders)
  const [rate, set] = useState(10)
  const plan = { ...prefs.plan, mode, reps: rate }
  const next = () => {
    if (step === 6) update({ ...prefs, goal, plan, intent, reminders })
    advance(step + 1)
    window.scrollTo(0, 0)
  }
  return (
    <section className="setup-flow" key={step}>
      <header>
        {step > 0 && step < 7 ? (
          <Round icon="chevron-left" label="Previous" onClick={() => advance(step - 1)} />
        ) : (
          <span className="spacer" />
        )}
        <div className="dots">
          {range(8).map((i) => (
            <i key={i} className={i === step ? 'on' : ''} />
          ))}
        </div>
        <button className="link" onClick={() => navigate('home')}>
          {step === 7 ? 'Home' : 'Skip'}
        </button>
      </header>
      {step === 0 && (
        <div className="feature">
          <Light name="Tile" icon="camera" size={220} />
          <h1>
            Hands free.
            <br />
            Eyes on form.
          </h1>
          <p>Your camera counts each push-up on this device. No video is saved.</p>
        </div>
      )}
      {step === 1 && (
        <div className="feature">
          <h1>How many reps in a typical set?</h1>
          <p>An estimate is fine.</p>
          <div className="card">
            {[5, 10, 15, 20, 30].map((n) => (
              <button
                key={n}
                className="row"
                onClick={() => {
                  set(n)
                  choose(n * 3)
                }}
              >
                {n === 5 ? 'Up to 5' : n === 30 ? '30 or more' : n + ' reps'}
                {rate === n && <Icon name="circle-check" />}
              </button>
            ))}
          </div>
        </div>
      )}
      {step === 2 && (
        <div className="feature">
          <h1>What brings you here?</h1>
          <p>Choose a starting point for your workouts.</p>
          <div className="mode-options">
            {['Consistency', 'Strength', 'Speed', 'Endurance'].map((s, i) => (
              <button
                key={s}
                className="glass"
                aria-pressed={intent === s}
                onClick={() => {
                  select(s)
                  pick((Object.keys(modes) as Plan['mode'][])[i])
                }}
              >
                <Light
                  name="Tile"
                  size={88}
                  hue={['Ocean', 'Mint', 'Solar', 'Violet'][i]}
                  icon={['calendar', 'target', 'timer', 'bolt'][i]}
                />
                {s}
              </button>
            ))}
          </div>
        </div>
      )}
      {step === 3 && (
        <div className="feature">
          <p>With three sets of {rate}, that’s</p>
          <strong className="giant gradient">{3 * rate}</strong>
          <h1>push-ups.</h1>
          <p>Set a daily target you can adjust anytime.</p>
        </div>
      )}
      {step === 4 && (
        <div className="feature">
          <h1>Set a daily goal</h1>
          <Gauge progress={goal / Math.max(100, goal)}>
            <strong className="gradient">{goal}</strong>
            <small>push-ups a day</small>
          </Gauge>
          <div className="card">
            <Quantity label="Daily reps" value={goal} change={choose} max={9999} />
          </div>
        </div>
      )}
      {step === 5 && (
        <div className="feature">
          <Light name="Tile" icon={modes[mode].icon} hue={modes[mode].hue} />
          <h1>Pick your first mode.</h1>
          <p>{modes[mode].description}</p>
          <ModePicker mode={mode} change={pick} />
        </div>
      )}
      {step === 6 && (
        <div className="feature">
          <Light name="Tile" icon="bell" />
          <h1>Stay on track.</h1>
          <p>Get a nudge for planned workouts while Push Counter is open.</p>
          <div className="card">
            <Toggle label="In-app reminders" checked={reminders} change={enable} />
          </div>
        </div>
      )}
      {step === 7 && (
        <div className="feature">
          <Light name="Orb" icon="circle-check" hue="Mint" />
          <h1>You’re all set, {data.user.name.split(' ')[0]}.</h1>
          <p>
            {modes[mode].name} · {describe(plan)}
          </p>
        </div>
      )}
      <button
        className="primary"
        disabled={step === 4 && !goal}
        onClick={step === 7 ? () => train(plan) : next}
      >
        {step === 7
          ? 'Start my first set'
          : step === 4
            ? 'Set goal'
            : step === 6
              ? 'Save preferences'
              : 'Continue'}
      </button>
    </section>
  )
}
