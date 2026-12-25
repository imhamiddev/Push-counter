import { useState } from 'react'
import { stored, message } from './client.ts'
import { Head, Jump, Light, Led } from './kit.tsx'
import { getLights, hues, memoKey, range, type Page, type Props } from './training.ts'
import { Icon, Round, Steps, Toggle, Modal } from './ui.tsx'

const plans = [
  ['Monthly', '$7.99', 'per month'],
  ['Yearly', '$39.99', '$3.33 / mo'],
  ['Lifetime', '$89', 'one time'],
]
export function Plus({ navigate, notice }: Props) {
  const [step, advance] = useState(0)
  const [price, pick] = useState(1)
  const go = (n: number) => {
    advance(n)
    window.scrollTo(0, 0)
  }
  return (
    <section className="plus-flow stack" data-hue="Ocean" key={step}>
      <header>
        <Round
          icon={step ? 'chevron-left' : 'xmark'}
          label={step ? 'Back' : 'Close'}
          onClick={() => (step ? go(step === 3 ? 2 : 0) : navigate('profile'))}
        />
        <span className="chip">Design preview</span>
        {!step ? (
          <button className="link" onClick={() => notice('No purchases to restore in preview.')}>
            Restore
          </button>
        ) : (
          <Round icon="xmark" label="Close" onClick={() => navigate('profile')} />
        )}
      </header>
      {!step && (
        <>
          <div className="showcase">
            <div className="aurora">
              {range(21).map((i) => (
                <i key={i} style={{ height: 42 + 58 * Math.sin((Math.PI * i) / 20) + '%' }} />
              ))}
            </div>
            {['Star', 'Drop', 'Bloom', 'Gem', 'Orbit'].map((l, i) => (
              <Light key={l} name={l} size={[56, 58, 87, 76, 156][i]} />
            ))}
          </div>
          <div className="plus-title">
            <h1 className="display">Push Plus</h1>
            <p>More ways to train, measure and share.</p>
          </div>
          <div className="perks">
            {['Pro plans', 'Team goals', 'Deep reports'].map((s) => (
              <span className="pill glass" key={s}>
                {s}
              </span>
            ))}
          </div>
          <div className="plans">
            {plans.map(([name, amount, term], i) => (
              <button className="card" key={name} onClick={() => pick(i)} aria-pressed={i === price}>
                {i === 1 && <b>−58%</b>}
                {name}
                <strong>{amount}</strong>
                <small>{term}</small>
              </button>
            ))}
          </div>
          <button className="link" onClick={() => go(1)}>
            Compare Free and Plus <Icon name="chevron-right" size={16} />
          </button>
          <button className="primary tint" onClick={() => go(2)}>
            Preview 7-day trial
          </button>
        </>
      )}
      {step === 1 && (
        <>
          <div className="feature">
            <Light name="Star" size={115} />
            <h1>See what opens up.</h1>
          </div>
          <div className="card comparison">
            {[
              ['Features', 'Free', 'Plus'],
              ['Camera counting', '✓', '✓'],
              ['Workout modes', '4', '4'],
              ['Training plans', 'Custom', 'Custom + Pro'],
              ['Lights', '24', '24 + extras'],
              ['Reports', 'Standard', 'Deep'],
              ['Team goals', '—', '✓'],
            ].map(([label, a, b]) => (
              <div key={label}>
                <span>{label}</span>
                <span>{a}</span>
                <strong>{b}</strong>
              </div>
            ))}
          </div>
          <button className="primary tint" onClick={() => go(2)}>
            Preview trial
          </button>
        </>
      )}
      {step === 2 && (
        <>
          <h1 className="display">
            How your free
            <br />
            trial works.
          </h1>
          <div className="timeline">
            {[
              ['bolt', 'Today', 'Explore all Plus features.'],
              ['bell', 'Day 5', 'Get a reminder before the trial ends.'],
              ['star', 'Day 7', plans[price][0] + ' plan · ' + plans[price][1] + ' ' + plans[price][2]],
            ].map(([icon, title, sub]) => (
              <div key={title}>
                <Light name="Tile" size={72} icon={icon} />
                <span>
                  <h2>{title}</h2>
                  <p>{sub}</p>
                </span>
              </div>
            ))}
          </div>
          <button className="primary tint" onClick={() => go(3)}>
            Preview activation
          </button>
          <button className="link" onClick={() => navigate('profile')}>
            Maybe later
          </button>
        </>
      )}
      {step === 3 && (
        <>
          <div className="feature">
            <Led text="PLUS" />
            <Light name="Orbit" size={256} />
            <h1>Welcome to Plus</h1>
            <p>This is a preview. Your plan hasn’t changed.</p>
          </div>
          <button className="primary" onClick={() => navigate('collection')}>
            Explore my lights
          </button>
        </>
      )}
      <small className="center">Sample pricing only. No charges or subscriptions.</small>
    </section>
  )
}

export function PreferencesPage({ page, data, prefs, update, navigate, erase }: Props & { page: Page }) {
  const [confirm, ask] = useState(false)
  const [busy, wait] = useState(false)
  const [error, warn] = useState('')
  const titles: Partial<Record<Page, string>> = {
    appearance: 'Appearance',
    privacy: 'Privacy',
    help: 'Help & feedback',
    notices: 'Notifications',
    widgets: 'Home card',
  }
  function download() {
    const file = new Blob(
      [JSON.stringify({ ...data, preferences: prefs, notes: stored(memoKey(data.user.id), {}) }, null, 2)],
      { type: 'application/json' },
    )
    const a = document.createElement('a')
    a.href = URL.createObjectURL(file)
    a.download = 'push-counter.json'
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 10000)
  }
  return (
    <section className="stack">
      <Head
        title={titles[page] || 'Preferences'}
        back={() => navigate(page === 'help' ? 'profile' : page === 'widgets' ? 'appearance' : 'settings')}
      />
      {page === 'appearance' && (
        <>
          <div className="feature">
            <Light name={prefs.light} hue={prefs.hue} size={146} />
            <h2>{prefs.hue}</h2>
          </div>
          <h3>Colour</h3>
          <div className="hues">
            {hues.map((hue) => (
              <button
                key={hue}
                data-hue={hue}
                aria-pressed={prefs.hue === hue}
                onClick={() => update({ ...prefs, hue })}
              >
                <i>{hue === prefs.hue && <Icon name="check" />}</i>
                {hue}
              </button>
            ))}
          </div>
          <div className="card">
            <Toggle
              label="Film grain"
              checked={prefs.grain}
              change={(grain) => update({ ...prefs, grain })}
            />
            <Jump icon="house" label="Home card" value={prefs.widget} go={() => navigate('widgets')} />
          </div>
          <h3>Home light</h3>
          <div className="collection">
            {getLights(data.workouts, prefs.challenge)
              .filter((l) => l.earned)
              .map((l) => (
                <button
                  className="glass"
                  key={l.name}
                  aria-pressed={prefs.light === l.name}
                  onClick={() => update({ ...prefs, light: l.name })}
                >
                  <Light name={l.name} hue={prefs.hue} size={84} />
                  {l.name}
                </button>
              ))}
          </div>
          <button className="link" onClick={() => navigate('collection')}>
            Explore all 24 lights
          </button>
        </>
      )}
      {page === 'widgets' && (
        <>
          <p>Choose the shortcut below your daily stats.</p>
          {[
            'Next set',
            'Streak',
            'Weekly progress',
            'Latest light',
            '7-day challenge',
            'Training plan',
          ].map((widget, i) => (
            <button
              key={widget}
              className="card callout"
              aria-pressed={prefs.widget === widget}
              onClick={() => update({ ...prefs, widget })}
            >
              <Light
                name={['Tile', 'Orb', 'Tile', 'Orbit', 'Drop', 'Tile'][i]}
                hue={prefs.hue}
                size={68}
                icon={['bolt', 'flame', 'chart-bar', '', '', 'calendar'][i]}
              />
              <span>{widget}</span>
              {prefs.widget === widget && <Icon name="circle-check" />}
            </button>
          ))}
          <button className="primary" onClick={() => navigate('home')}>
            View on Home
          </button>
        </>
      )}
      {page === 'notices' && (
        <>
          <div className="feature">
            <Light name="Tile" icon="bell" size={144} />
            <div className="card callout">
              <Icon name="bell" />
              <span>
                Workout coming up<small>Your next set starts in 10 minutes.</small>
              </span>
              <small>now</small>
            </div>
          </div>
          <div className="card">
            {(
              [
                ['reminders', 'Workout reminders', '10 minutes before planned workouts'],
                ['halfway', 'Halfway updates', 'During timed sets and rep targets'],
                ['goalAlert', 'Goal reached', 'Celebrate your daily target'],
                ['weekAlert', 'Weekly report', 'On Sundays when you open the app'],
              ] as const
            ).map(([k, label, sub]) => (
              <Toggle
                key={k}
                label={label}
                sub={sub}
                checked={prefs[k]}
                change={(v) => update({ ...prefs, [k]: v })}
              />
            ))}
          </div>
          <small>These alerts appear inside Push Counter while it’s open on this device.</small>
        </>
      )}
      {page === 'privacy' && (
        <>
          <div className="feature">
            <Light name="Tile" icon="shield-check" size={154} />
            <h1>Your camera stays private.</h1>
          </div>
          <div className="card">
            {[
              'Camera frames are processed on this device and never uploaded.',
              'Your profile and recorded reps, time and duration sync to your account.',
              'Workout plans, preferences and notes stay in this browser.',
              data.user.listed
                ? 'Your name, gym and rep total are visible on the leaderboard.'
                : 'Your profile is hidden from the leaderboard.',
            ].map((s) => (
              <div className="row" key={s}>
                <Icon name="circle-check" />
                {s}
              </div>
            ))}
          </div>
          <button className="primary glass" onClick={download}>
            Export my data
          </button>
          <button className="link danger" onClick={() => ask(true)}>
            Delete account
          </button>
          <Modal
            open={confirm}
            close={() => {
              if (!busy) ask(false)
            }}
            title="Delete your account?"
          >
            <p>
              This permanently deletes your profile and all saved workouts, including unsynced sets on this
              device. Enter your password to confirm.
            </p>
            <form
              className="form"
              onSubmit={async (e) => {
                e.preventDefault()
                wait(true)
                warn('')
                try {
                  await erase(String(new FormData(e.currentTarget).get('password')))
                } catch (err) {
                  warn(message(err))
                } finally {
                  wait(false)
                }
              }}
            >
              <label>
                Password
                <input
                  required
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  minLength={8}
                  maxLength={128}
                />
              </label>
              {error && <p role="alert">{error}</p>}
              <button type="button" className="primary glass" disabled={busy} onClick={() => ask(false)}>
                Keep account
              </button>
              <button disabled={busy} className="link danger">
                Permanently delete account
              </button>
            </form>
          </Modal>
        </>
      )}
      {page === 'help' && (
        <>
          <Steps />
          <div className="card group">
            <h2>Reading the guides</h2>
            <p>
              Amber means setup or tracking needs attention. When the lines turn green, begin. Blue means
              the descent registered. Push back up to count.
            </p>
          </div>
          <div className="card">
            <Jump icon="camera" label="Replay setup" go={() => navigate('setup')} />
            <Jump icon="shield-check" label="Privacy & data" go={() => navigate('privacy')} />
          </div>
          <p>For a missed rep, note your device, browser, actual count and what the guide said.</p>
        </>
      )}
    </section>
  )
}
