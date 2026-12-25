import { useEffect, useRef, useState } from 'react'
import { makeTracker, track } from './camera.ts'
import { Counter, tips, type Hint } from './motion.ts'
import type { Workout } from './types.ts'
import { duration, message, type Preferences } from './client.ts'
import { Icon, Round, Stats, Steps, Score, Burst, Modal } from './ui.tsx'

type Stage = 'instructions' | 'loading' | 'live' | 'paused' | 'error' | 'result'
type Props = { today: number; prefs: Preferences; exit: () => void; save: (set: Workout) => Promise<void> }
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
export function Session({ prefs, exit, save, today }: Props) {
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
        let lastCount = c.reps
        stop = track(
          v,
          canvas.current!,
          m,
          c,
          mirror,
          prefs.joints,
          (hint, advice) => {
            if (c.phase !== 'setup' && !clock.started) clock.started = performance.now()
            setCue(hint)
            setAdvice(advice)
            if (c.reps !== lastCount) {
              lastCount = c.reps
              setCount(lastCount)
              beep(audio.current)
            }
          },
          () => problem('Tracking stopped. Try again with the phone held still.'),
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
  }, [active, attempt, front, prefs.joints])
  function finish() {
    if (!count) {
      exit()
      return
    }
    const clock = watch.current
    const elapsed = clock.elapsed + (clock.started ? performance.now() - clock.started : 0)
    const s = Math.max(Math.ceil(elapsed / 1000), Math.ceil(count / 3))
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
      await save(result.current)
    } catch (e) {
      setError(message(e))
      setSaving(false)
    }
  }
  const tracking = cue === 'down' || cue === 'up' || cue === 'counted'
  const reached = today < prefs.goal && today + count >= prefs.goal
  if (stage === 'result')
    return (
      <main className="shell result">
        <div className="orb mini">
          <Icon name={reached ? 'star-fill' : 'check'} size={40} />
          <Burst large={reached} />
        </div>
        <h1>{reached ? 'Daily goal reached!' : 'Set complete.'}</h1>
        <Score value={count} />
        <div className="eyebrow">Push-ups</div>
        <Stats
          values={[
            [duration(seconds), 'Duration'],
            [Math.round((count * 60) / seconds), 'Reps / min'],
          ]}
        />
        <button className="primary" disabled={saving} onClick={commit}>
          {saving ? 'Saving…' : 'Save set'}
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
          {stage === 'paused' ? 'Paused' : active ? duration(seconds) : 'Push-ups'}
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
          ) : (
            <>
              <strong className="rep" key={count} aria-live="polite">
                {count}
                {count > 0 && <i className="rep-pulse" />}
              </strong>
              {reached && (
                <div className="goal-badge">
                  <Icon name="star-fill" size={16} />
                  Daily goal reached
                </div>
              )}
            </>
          )}
        </div>
      ) : stage === 'instructions' ? (
        <>
          <h1>Get in position.</h1>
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
          <div className="orb mini">
            <Icon name={stage === 'paused' ? 'media-pause' : 'camera'} size={36} />
          </div>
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
