import { useEffect, useRef, useState } from 'react'
import { makeTracker, track } from './camera.ts'
import { Counter, tips, type Hint } from './motion.ts'
import type { Workout } from './types.ts'
import { duration, message, type Preferences } from './client.ts'
import { Icon, Round, Stats, Steps, Score, Burst, Modal } from './ui.tsx'
import { Led, Light, Choices, Meter } from './kit.tsx'
import { modes, describe, xpFor, type Plan } from './training.ts'

type Stage =
  'instructions' | 'loading' | 'live' | 'paused' | 'error' | 'result' | 'rest' | 'empty' | 'reflection'
type Props = {
  today: number
  prefs: Preferences
  plan: Plan
  exit: () => void
  save: (set: Workout, mood: string, note: string) => Promise<void>
}
function beep(audio: AudioContext | null) {
  if (!audio || audio.state !== 'running') return
  const osc = audio.createOscillator(),
    gain = audio.createGain()
  osc.frequency.value = 830
  const t = audio.currentTime
  gain.gain.setValueAtTime(0.001, t)
  gain.gain.exponentialRampToValueAtTime(0.13, t + 0.012)
  gain.gain.exponentialRampToValueAtTime(0.001, t + 0.13)
  osc.connect(gain)
  gain.connect(audio.destination)
  osc.start()
  osc.stop(t + 0.14)
}
export function Session({ prefs, exit, save, today, plan }: Props) {
  const [mood, feel] = useState('')
  const [note, edit] = useState('')
  const [round, setRound] = useState(1)
  const [rest, restFor] = useState(0)
  const [lead, leadFor] = useState(0)
  const timed = plan.mode === 'timed'
  const rounds = plan.mode === 'rounds'
  const target = rounds ? plan.reps * plan.rounds : plan.reps
  const [discard, askDiscard] = useState(false)
  const [stage, setStage] = useState<Stage>('instructions')
  const [front, setFront] = useState(prefs.front)
  const [mirrored, setMirrored] = useState(front)
  const [cue, setCue] = useState<Hint>('empty')
  const [advice, setAdvice] = useState<Hint>()
  const [count, setCount] = useState(0)
  const [seconds, setSeconds] = useState(0)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const [attempt, startAttempt] = useState(0)
  const video = useRef<HTMLVideoElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const watch = useRef({ elapsed: 0, started: 0 })
  const counter = useRef(new Counter())
  const audio = useRef<AudioContext | null>(null)
  const result = useRef<Workout | null>(null)

  useEffect(() => {
    // Only fetch the pose model when a workout is opened. Camera access still requires a tap.
    if (import.meta.env.PROD && 'serviceWorker' in navigator) {
      void navigator.serviceWorker.ready
        .then((reg) => reg.active?.postMessage('prepare-camera'))
        .catch(() => {})
    }
  }, [])

  useEffect(
    () => () => {
      void audio.current?.close()
    },
    [],
  )
  function open() {
    setError('')
    setCue('empty')
    setAdvice(undefined)
    leadFor(0)
    if (prefs.sound && window.AudioContext)
      try {
        audio.current ??= new AudioContext()
        void audio.current.resume().catch(() => {})
      } catch {
        /* Sound is optional. */
      }
    setStage('loading')
    startAttempt((a) => a + 1)
  }
  const active = stage === 'loading' || stage === 'live'
  useEffect(() => {
    if (!active) return
    let disposed = false,
      stream: MediaStream | undefined,
      model: Awaited<ReturnType<typeof makeTracker>> | undefined
    let stop: undefined | (() => void), wake: WakeLockSentinel | undefined
    let startAt = 0
    const clock = watch.current
    const c = counter.current
    const v = video.current!
    const onHide = () => {
      if (document.hidden) setStage('paused')
    }
    document.addEventListener('visibilitychange', onHide)
    const problem = (msg: string) => {
      if (!disposed) {
        setStage('error')
        setError(msg)
      }
    }
    async function init() {
      if (!window.isSecureContext)
        return problem('Camera access needs HTTPS. Open the secure app link on your phone.')
      if (!navigator.mediaDevices?.getUserMedia)
        return problem('No camera API found. Open this site in Safari or Chrome.')
      try {
        // Intentionally no zoom, resolution, crop or aspect-ratio constraints.
        const s = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: front ? 'user' : 'environment' } },
          audio: false,
        })
        if (disposed) {
          s.getTracks().forEach((t) => t.stop())
          return
        }
        stream = s
        const camera = s.getVideoTracks()[0]
        const facing = camera.getSettings().facingMode
        const mirror = facing ? facing === 'user' : front
        setMirrored(mirror)
        camera.onended = () => problem('Camera disconnected. Reconnect and try again.')
        v.srcObject = s
        await v.play()
        if (disposed) return
        const m = await makeTracker()
        if (disposed) {
          m.close()
          return
        }
        model = m
        void navigator.wakeLock
          ?.request('screen')
          .then((lock) => {
            if (disposed) void lock.release()
            else wake = lock
          })
          .catch(() => {})
        setStage('live')
        startAt = performance.now() + (prefs.countdown ? 3000 : 0)
        if (prefs.countdown) leadFor(3)
        let lastCount = c.reps
        let lastCue: Hint = 'empty'
        let lastAdvice: Hint | undefined
        stop = track(
          v,
          canvas.current!,
          m,
          c,
          mirror,
          prefs.joints,
          (hint, advice) => {
            if (c.phase !== 'setup' && !clock.started) clock.started = performance.now()
            if (hint !== lastCue) {
              lastCue = hint
              setCue(hint)
            }
            if (advice !== lastAdvice) {
              lastAdvice = advice
              setAdvice(advice)
            }
            if (c.reps !== lastCount) {
              lastCount = c.reps
              setCount(lastCount)
              beep(audio.current)
            }
          },
          () => problem('Tracking stopped. Try again with the phone held still.'),
          startAt,
        )
      } catch (e) {
        const name = e instanceof Error ? e.name : ''
        problem(
          name === 'NotAllowedError'
            ? 'Camera access is blocked. Allow the camera in your browser’s site settings, then try again.'
            : name === 'NotFoundError'
              ? 'No camera was found. Check your camera connection.'
              : name === 'NotReadableError'
                ? 'Camera is busy. Close other camera apps and try again.'
                : 'Could not start tracking. Check your connection and use a browser with WebGL enabled.',
        )
      }
    }
    void init()
    const timer = setInterval(() => {
      if (startAt) leadFor(Math.max(0, Math.ceil((startAt - performance.now()) / 1000)))
      if (clock.started) setSeconds(Math.floor((clock.elapsed + performance.now() - clock.started) / 1000))
    }, 250)
    return () => {
      disposed = true
      document.removeEventListener('visibilitychange', onHide)
      clearInterval(timer)
      stop?.()
      if (clock.started) {
        clock.elapsed += performance.now() - clock.started
        clock.started = 0
      }
      c.reset()
      stream?.getTracks().forEach((t) => t.stop())
      v.srcObject = null
      model?.close()
      void wake?.release()
    }
  }, [active, attempt, front, prefs.joints, prefs.countdown])
  function finish() {
    if (!count) {
      exit()
      return
    }
    const clock = watch.current
    const elapsed = clock.elapsed + (clock.started ? performance.now() - clock.started : 0)
    const activeSeconds = Math.ceil(elapsed / 1000)
    const s = Math.max(timed ? Math.min(plan.seconds, activeSeconds) : activeSeconds, Math.ceil(count / 3))
    result.current = { id: crypto.randomUUID(), reps: count, seconds: s, at: Date.now() }
    setSeconds(s)
    setError('')
    setStage('result')
  }
  async function commit() {
    if (!result.current || saving) return
    setSaving(true)
    setError('')
    try {
      await save(result.current, mood, note)
    } catch (e) {
      setError(message(e))
      setSaving(false)
    }
  }
  useEffect(() => {
    if (stage !== 'live') return
    if (timed && seconds >= plan.seconds) {
      if (count) finish()
      else setStage('empty')
    } else if ((plan.mode === 'target' || rounds) && count >= target) finish()
    else if (rounds && count >= round * plan.reps) {
      restFor(plan.rest)
      setStage('rest')
    }
  }, [count, seconds, stage, plan, round, target, timed, rounds])
  useEffect(() => {
    if (stage !== 'rest') return
    const ends = Date.now() + plan.rest * 1000
    const id = setInterval(() => restFor(Math.max(0, Math.ceil((ends - Date.now()) / 1000))), 250)
    return () => clearInterval(id)
  }, [stage, plan.rest])
  const tracking = cue === 'down' || cue === 'up' || cue === 'counted'
  const reached = prefs.goalAlert && today < prefs.goal && today + count >= prefs.goal
  const progress = timed ? seconds / plan.seconds : plan.mode === 'free' ? 0 : count / target
  const halfway =
    prefs.halfway &&
    progress >= 0.5 &&
    progress < 0.5 + Math.max(0.055, 1 / (timed ? plan.seconds : target)) &&
    progress < 1
  if (stage === 'rest' || stage === 'empty')
    return (
      <main className="shell setup-flow" data-hue={modes[plan.mode].hue}>
        <header>
          <Round icon="xmark" label="Finish" onClick={finish} />
          <strong>{stage === 'empty' ? 'Time’s up' : 'Round ' + round + ' of ' + plan.rounds}</strong>
          <span className="spacer" />
        </header>
        <div className="feature">
          <Light name="Tile" size={156} icon="timer" />
          <Led text={duration(rest)} />
          <h1>{stage === 'empty' ? 'No reps recorded.' : rest ? 'Take a breather.' : 'Ready for more?'}</h1>
          <p>
            {stage === 'empty'
              ? 'Check your position and wait for Ready before starting.'
              : count + ' reps so far · camera paused'}
          </p>
        </div>
        <button
          className="primary"
          onClick={() => {
            if (stage === 'empty') {
              watch.current.elapsed = 0
              setSeconds(0)
            } else setRound(round + 1)
            open()
          }}
        >
          {stage === 'empty' ? 'Try again' : rest ? 'Skip rest and continue' : 'Start next round'}
        </button>
        <button className="link" onClick={finish}>
          {count ? 'Finish set' : 'Back home'}
        </button>
      </main>
    )
  if (stage === 'reflection')
    return (
      <main className="shell setup-flow">
        <header>
          <Round icon="chevron-left" label="Back to result" onClick={() => setStage('result')} />
          <span className="eyebrow">Reflection</span>
          <span className="spacer" />
        </header>
        <div className="feature">
          <Light name="Tile" icon="chat-bubble" />
          <h1>How did it feel?</h1>
          <Choices items={['Easy', 'Steady', 'Tough']} value={mood} change={feel} />
          <textarea
            className="glass"
            aria-label="Reflection"
            value={note}
            onChange={(e) => edit(e.target.value)}
            maxLength={500}
            placeholder="Add a note (optional)"
          />
          <small>Your reflection stays on this device.</small>
        </div>
        {error && <p role="alert">{error}</p>}
        <button className="primary" disabled={saving} onClick={commit}>
          Save set and reflection
        </button>
      </main>
    )
  if (stage === 'result')
    return (
      <main className="shell result" data-hue={reached ? 'Mint' : prefs.hue}>
        <div className="orb mini">
          <Icon name={reached ? 'star-fill' : 'check'} size={40} />
          <Burst large={reached} />
        </div>
        <h1>{reached ? 'Daily goal reached!' : 'Set complete.'}</h1>
        <Score value={count} />
        <div className="eyebrow">Push-ups</div>
        <div className="card group recap">
          <div className="split">
            <strong>{modes[plan.mode].name}</strong>
            <span className="chip">+{xpFor(count, 1, today ? 0 : 1)} XP</span>
          </div>
          <Meter v={today + count} max={prefs.goal} />
          <small>
            {today + count} of {prefs.goal} push-ups today · after saving
          </small>
        </div>
        <Stats
          values={[
            [duration(seconds), 'Duration'],
            [Math.round((count * 60) / seconds), 'Reps / min'],
          ]}
        />
        <button className="primary" disabled={saving} onClick={commit}>
          {saving ? 'Saving…' : 'Save set'}
        </button>
        <button className="link" disabled={saving} onClick={() => setStage('reflection')}>
          How did it feel?
        </button>
        <button
          className="link"
          disabled={saving}
          onClick={() => {
            askDiscard(true)
          }}
        >
          Discard set
        </button>
        <Modal open={discard} title="Discard this set?" close={() => askDiscard(false)}>
          <p>
            Your {count} push-up{count === 1 ? '' : 's'} won’t be saved.
          </p>
          <button className="primary" onClick={() => askDiscard(false)}>
            Keep set
          </button>
          <button className="link danger" onClick={exit}>
            Discard
          </button>
        </Modal>
        {error && <p role="alert">{error}</p>}
      </main>
    )
  return (
    <main data-stage={stage} className={'shell session ' + (active ? 'watching' : '')}>
      <header>
        <Round icon="xmark" label={count ? 'Finish set' : 'Close'} onClick={finish} />
        <div className="pill glass">
          <i className={stage === 'live' && tracking ? 'dot green' : 'dot'} />
          {stage === 'paused'
            ? 'Paused'
            : active
              ? duration(timed ? Math.max(0, plan.seconds - seconds) : seconds)
              : modes[plan.mode].name}
        </div>
        <span className="spacer" />
      </header>
      {active ? (
        <div className="feed">
          <video ref={video} muted playsInline autoPlay className={mirrored ? 'mirror' : ''} />
          <canvas ref={canvas} hidden={!prefs.joints} className={mirrored ? 'mirror' : ''} />
          {stage === 'loading' ? (
            <div className="loader">
              <i />
              Starting camera &amp; tracker…
            </div>
          ) : lead > 0 ? (
            <div className="loader countdown">
              <strong className="giant gradient" key={lead}>
                {lead}
              </strong>
              <span>Get in position</span>
            </div>
          ) : (
            <>
              <strong className="rep" key={count} aria-live="polite">
                {count}
                {count > 0 && <i className="rep-pulse" />}
              </strong>
              {(reached || halfway) && (
                <div className="goal-badge">
                  <Icon name="star-fill" size={16} />
                  {reached ? 'Daily goal reached' : 'Halfway there'}
                </div>
              )}
            </>
          )}
        </div>
      ) : stage === 'instructions' ? (
        <>
          <h1>Get in position.</h1>
          {plan.mode !== 'free' && (
            <small className="plan-info">
              {describe(plan)} · Starts at Ready{rounds ? ' · Saved as one set' : ''}
            </small>
          )}
          <Steps />
          <button className="row glass choice" onClick={() => setFront(!front)}>
            <Icon name="camera" key={front ? 'front' : 'rear'} />
            <span key={String(front)}>{front ? 'Front' : 'Rear'} camera</span>
            <small>Switch</small>
          </button>
          <p className="privacy">
            <Icon name="shield-check" size={18} />
            Video stays on this device.
          </p>
          <button className="primary" onClick={open}>
            Enable camera
          </button>
        </>
      ) : (
        <div className="interruption">
          {stage === 'paused' ? (
            <div className="paused-face">
              <Light name="Tile" size={220} hue={prefs.hue} />
              <Led text={duration(timed ? Math.max(0, plan.seconds - seconds) : seconds)} />
            </div>
          ) : (
            <div className="orb mini">
              <Icon name="camera" size={36} />
            </div>
          )}
          <h1>{stage === 'paused' ? 'Set paused' : 'Camera unavailable'}</h1>
          {error && <p role="alert">{error}</p>}
          <Stats
            values={[
              [count, 'Push-ups'],
              [duration(seconds), 'Duration'],
            ]}
          />
          <button className="primary" onClick={open}>
            {stage === 'paused' ? 'Resume' : 'Try again'}
          </button>
          <button className="link" onClick={finish}>
            {count ? 'Finish set' : 'Back home'}
          </button>
        </div>
      )}
      {stage === 'live' && (
        <>
          {plan.mode !== 'free' && (
            <div className="live-progress">
              <small>
                {rounds
                  ? 'Round ' + round + ' / ' + plan.rounds
                  : timed
                    ? duration(Math.max(0, plan.seconds - seconds)) + ' left'
                    : count + ' / ' + target + ' reps'}
              </small>
              <Meter v={progress} />
            </div>
          )}
          <div className={'cue ' + (tracking ? '' : 'warn')} role="status">
            <Icon
              key={cue}
              name={
                !tracking
                  ? 'focus-mode'
                  : cue === 'up'
                    ? 'arrow-up'
                    : cue === 'down'
                      ? 'arrow-down'
                      : 'circle-check'
              }
              size={21}
            />
            <span key={'text-' + cue}>
              {advice ? (
                <>
                  Ready. <b className="warn">{tips[advice]}</b>
                </>
              ) : lead > 0 ? (
                'Hold a high plank.'
              ) : (
                tips[cue]
              )}
            </span>
          </div>
          <div className="pair controls">
            <button className="primary glass" onClick={() => setStage('paused')}>
              <Icon name="media-pause" />
              Pause
            </button>
            <button className="primary" onClick={finish}>
              <Icon name="media-stop" />
              {count ? 'Finish' : 'End set'}
            </button>
          </div>
        </>
      )}
    </main>
  )
}
