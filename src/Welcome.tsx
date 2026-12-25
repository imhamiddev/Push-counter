import { useState, type FormEvent } from 'react'
import { api, message } from './client.ts'
import type { Account, Profile } from './types.ts'
import { Brand, Icon, Round, Toggle, Modal, DemoOrb, Steps } from './ui.tsx'

export function Landing({ start }: { start: () => void }) {
  const [help, setHelp] = useState(false)
  return (
    <main className="welcome">
      <header>
        <Brand />
        <div className="actions">
          <button className="link" onClick={() => setHelp(true)}>
            How it works
          </button>
          <button className="pill glass" onClick={start}>
            Sign in
          </button>
        </div>
      </header>
      <section className="hero">
        <div className="visual">
          <DemoOrb />
        </div>
        <div className="intro">
          <h1>
            Every rep.
            <br />
            <span className="gradient">Counted.</span>
          </h1>
          <p>Count push-ups with your phone’s camera. Track your progress and compete with friends.</p>
          <button className="primary" onClick={start}>
            <Icon name="bolt-fill" size={20} />
            Get started
          </button>
          <small className="privacy">
            <Icon name="shield-check" size={17} />
            Your video stays on your device.
          </small>
        </div>
      </section>
      <footer>
        {[
          ['camera', 'Live counting', 'Hands-free with your camera'],
          ['chart-bar', 'Insights', 'Your progress, set by set'],
          ['star', 'Leaderboard', 'See where you rank'],
        ].map(([icon, title, sub]) => (
          <div key={title}>
            <span className="tile">
              <Icon name={icon} size={24} />
            </span>
            <span>
              {title}
              <small>{sub}</small>
            </span>
          </div>
        ))}
      </footer>
      <Modal open={help} title="How it works" close={() => setHelp(false)}>
        <Steps />
        <button className="primary" onClick={start}>
          Get started
        </button>
      </Modal>
    </main>
  )
}

type FormProps = { initial?: Profile; save: (p: Profile) => Promise<void>; busy: boolean }
export function ProfileForm({ initial, save, busy }: FormProps) {
  const [listed, setListed] = useState(initial?.listed ?? false)
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const value = (key: string) => String(f.get(key)).trim()
    void save({
      name: value('name'),
      age: +value('age'),
      gym: value('gym'),
      sport: value('sport'),
      weight: +value('weight'),
      listed,
    })
  }
  return (
    <form className="form" onSubmit={submit}>
      <label>
        Name
        <input
          name="name"
          autoComplete="name"
          defaultValue={initial?.name}
          required
          pattern=".*\S.*"
          maxLength={60}
          placeholder="Your name"
        />
      </label>
      <div className="pair">
        <label>
          Age
          <input
            name="age"
            type="number"
            inputMode="numeric"
            min="1"
            max="120"
            defaultValue={initial?.age}
            required
            placeholder="Years"
          />
        </label>
        <label>
          Weight (kg)
          <input
            name="weight"
            type="number"
            inputMode="decimal"
            min="1"
            max="600"
            step="0.1"
            defaultValue={initial?.weight}
            required
            placeholder="Kilograms"
          />
        </label>
      </div>
      <label>
        Gym
        <input
          name="gym"
          defaultValue={initial?.gym}
          required
          pattern=".*\S.*"
          maxLength={60}
          placeholder="Gym name or Home"
        />
      </label>
      <label>
        Sport
        <input
          name="sport"
          defaultValue={initial?.sport}
          required
          pattern=".*\S.*"
          maxLength={60}
          placeholder="Your main sport"
        />
      </label>
      <Toggle
        label="Join the leaderboard"
        sub="Share your name, gym and rep total with other members."
        checked={listed}
        change={setListed}
      />
      <button className="primary" disabled={busy}>
        {busy ? 'Saving…' : initial ? 'Save changes' : 'Create account'}
      </button>
    </form>
  )
}

export function Auth({
  done,
  back,
}: {
  done: (account: Account, created: boolean) => void
  back: () => void
}) {
  const [profile, setProfile] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [show, setShow] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  async function submit(data?: Profile) {
    setError('')
    setBusy(true)
    try {
      const answer = await api<Account | { needsProfile: true }>('auth', { email, password, profile: data })
      if ('needsProfile' in answer) setProfile(true)
      else done(answer, !!data)
    } catch (e) {
      setError(message(e))
    } finally {
      setBusy(false)
    }
  }
  return (
    <main className="shell auth">
      <header>
        <Round
          icon="chevron-left"
          label="Back"
          onClick={() => {
            setError('')
            if (profile) setProfile(false)
            else back()
          }}
        />
        <Brand />
        <span className="spacer" />
      </header>
      <section key={profile ? 'profile' : 'login'} data-step={profile ? 'next' : 'back'}>
        {!profile && (
          <div className="orb mini">
            <Icon name="mark" size={38} />
          </div>
        )}
        <h1>{profile ? 'Your profile' : 'Let’s get started.'}</h1>
        <p>
          {profile
            ? 'Complete all five fields to join with ' + email + '.'
            : 'Use your email and password to sign in or create a new account.'}
        </p>
        {profile ? (
          <ProfileForm busy={busy} save={submit} />
        ) : (
          <form
            className="form"
            onSubmit={(e) => {
              e.preventDefault()
              void submit()
            }}
          >
            <label>
              Email
              <input
                type="email"
                autoComplete="email"
                maxLength={254}
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
              />
            </label>
            <label>
              Password
              <div className="password">
                <input
                  type={show ? 'text' : 'password'}
                  required
                  minLength={8}
                  maxLength={128}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 8 characters"
                />
                <button
                  type="button"
                  className="eye"
                  aria-label={show ? 'Hide password' : 'Show password'}
                  onClick={() => setShow(!show)}
                >
                  <Icon key={String(show)} name={show ? 'eye-closed' : 'eye-open'} />
                </button>
              </div>
            </label>
            <button className="primary" disabled={busy}>
              {busy ? 'Checking…' : 'Continue'}
            </button>
          </form>
        )}
        {error && <p role="alert">{error}</p>}
      </section>
    </main>
  )
}
