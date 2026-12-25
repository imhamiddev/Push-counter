import { Light, Led } from './kit.tsx'
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode, type PointerEvent } from 'react'

export function Icon({ name, size = 22 }: { name: string; size?: number }) {
  return (
    <svg width={size} height={size} fill="currentColor" aria-hidden="true">
      <use href={'/tempo.svg#' + name} />
    </svg>
  )
}
export function Brand() {
  return (
    <div className="brand">
      <Icon name="mark" size={23} />
      Push Counter
    </div>
  )
}
export function Round({ icon, label, onClick }: { icon: string; label: string; onClick: () => void }) {
  return (
    <button className="round glass" onClick={onClick} aria-label={label}>
      <Icon name={icon} size={20} />
    </button>
  )
}
export function Modal({
  title,
  children,
  close,
  open,
}: {
  title: string
  children: ReactNode
  close: () => void
  open: boolean
}) {
  const ref = useRef<HTMLDialogElement>(null)
  // Keep the focus trap active through the short exit, even on Escape.
  const [present, setPresent] = useState(open)
  useLayoutEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (open) {
      setPresent(true)
      if (!dialog.open) dialog.showModal()
      return
    }
    const finish = () => {
      dialog.close()
      setPresent(false)
    }
    if (reduced()) {
      finish()
      return
    }
    const timer = window.setTimeout(finish, 155)
    return () => window.clearTimeout(timer)
  }, [open])
  if (!open && !present) return null
  return (
    <dialog
      ref={ref}
      aria-label={title}
      data-closing={!open || undefined}
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
      onClick={(e) => {
        if (e.target === ref.current) close()
      }}
    >
      <div className="sheet">
        <header>
          <h2>{title}</h2>
          <Round label="Close" icon="xmark" onClick={close} />
        </header>
        {children}
      </div>
    </dialog>
  )
}
export function Toggle({
  label,
  checked,
  change,
  sub,
  busy = false,
}: {
  label: string
  checked: boolean
  change: (v: boolean) => void
  sub?: string
  busy?: boolean
}) {
  return (
    <label className="row toggle" aria-busy={busy}>
      <span>
        {label}
        {sub && <small>{sub}</small>}
      </span>
      <input
        disabled={busy}
        type="checkbox"
        role="switch"
        checked={checked}
        onChange={(e) => change(e.target.checked)}
      />
    </label>
  )
}
export function Tabs<T extends string>({
  labels,
  value,
  change,
}: {
  labels: Record<T, string>
  value: T
  change: (v: T) => void
}) {
  return (
    <div className="tabs glass">
      <Glider size={Object.keys(labels).length} index={Object.keys(labels).indexOf(value)} />
      {(Object.keys(labels) as T[]).map((k) => (
        <button key={k} aria-pressed={k === value} onClick={() => change(k)}>
          {labels[k]}
        </button>
      ))}
    </div>
  )
}
export function Stats({ values }: { values: [string | number, string][] }) {
  return (
    <div className="stats">
      {values.map(([value, label]) => (
        <div key={label}>
          <strong key={value}>{value}</strong>
          <small>{label}</small>
        </div>
      ))}
    </div>
  )
}
export function Glider({ index, size }: { index: number; size: number }) {
  return (
    <div className="track" aria-hidden="true">
      <i style={{ width: 100 / size + '%', transform: 'translateX(' + index * 100 + '%)' }} />
    </div>
  )
}

export function reduced() {
  return (
    document.documentElement.dataset.motion === 'reduce' ||
    matchMedia('(prefers-reduced-motion: reduce)').matches
  )
}

export function Score({ value }: { value: number }) {
  const text = value.toLocaleString('en-US')
  return (
    <div
      className="score"
      role="img"
      aria-label={text}
      style={
        text.length > 5
          ? {
              fontSize:
                'min(' + Math.floor(130 / text.length) + 'vw, ' + Math.floor(520 / text.length) + 'px)',
            }
          : undefined
      }
    >
      {Array.from(text, (char, i) => (
        <span className="digit-window" aria-hidden="true" key={text.length - i}>
          <span className="gradient" key={char}>
            {char}
          </span>
        </span>
      ))}
    </div>
  )
}

export function Burst({ large = false }: { large?: boolean }) {
  return (
    <span className={'burst' + (large ? ' large' : '')} aria-hidden="true">
      {Array.from({ length: large ? 16 : 9 }, (_, i) => (
        <i key={i} style={{ transform: 'rotate(' + i * (large ? 22.5 : 40) + 'deg)' }} />
      ))}
    </span>
  )
}

export function Orb({
  progress,
  children,
  label,
  action,
  pulse = 0,
  light = 'Orb',
  hue = 'Ocean',
}: {
  progress: number
  children: ReactNode
  label: string
  action: () => void
  pulse?: number
  light?: string
  hue?: string
}) {
  const ticks = Math.round(Math.min(1, progress) * 72)
  const glint = useRef<HTMLElement>(null)
  function moveLight(event: PointerEvent<HTMLButtonElement>) {
    if (reduced() || !glint.current) return
    const box = event.currentTarget.getBoundingClientRect()
    const x = (event.clientX - box.left) / box.width - 0.5
    const y = (event.clientY - box.top) / box.height - 0.5
    glint.current.style.transform = 'translate3d(' + x * 120 + '%,' + y * 120 + '%,0)'
  }
  return (
    <button
      className="orb-wrap"
      aria-label={label}
      onPointerMove={moveLight}
      onPointerDown={moveLight}
      onClick={action}
      data-full={progress >= 1}
    >
      <span className="floor" />
      <svg className="ring" viewBox="0 0 310 310" aria-hidden="true">
        {Array.from({ length: 72 }, (_, i) => (
          <g key={i} transform={'rotate(' + 5 * i + ' 155 155)'}>
            <path d="M155 5V19" stroke="#ffffff21" strokeWidth="2.4" />
            <path
              className="tick"
              d="M155 5V19"
              strokeWidth="2.4"
              style={{ opacity: i < ticks ? 1 : 0, animationDelay: i * 6 + 'ms' }}
            />
          </g>
        ))}
      </svg>
      {light !== 'Orb' ? (
        <span className="custom-light">
          <Light name={light} hue={hue} size={220} />
        </span>
      ) : null}
      <span className={light === 'Orb' ? 'orb' : 'orb clear-orb'} aria-hidden="true">
        <i className="liquid">
          <i />
          <b ref={glint} />
        </i>
        {children}
      </span>
      {pulse > 0 && <span key={pulse} className="echo" aria-hidden="true" />}
      {progress >= 1 && <Burst large />}
    </button>
  )
}

export function DemoOrb() {
  const [count, setCount] = useState(() => (reduced() ? 24 : 22))
  const [manual, setManual] = useState(false)
  useEffect(() => {
    if (manual || count >= 24 || reduced()) return
    const id = setTimeout(() => setCount((n) => n + 1), count === 22 ? 1080 : 1360)
    return () => clearTimeout(id)
  }, [count, manual])
  return (
    <Orb
      label={'Demo, ' + count + ' of 30 push-ups. Tap to count another.'}
      progress={count / 30}
      pulse={manual || count > 22 ? count : 0}
      action={() => {
        setManual(true)
        setCount((n) => (n === 30 ? 1 : n + 1))
      }}
    >
      <Led key={count} text={String(count).padStart(2, '0')} />
      <span>{count === 30 ? 'GOAL REACHED' : 'PUSH-UPS'}</span>
    </Orb>
  )
}

export function GoalOrb({
  count,
  goal,
  light,
  hue,
}: {
  count: number
  goal: number
  light: string
  hue: string
}) {
  const [remaining, change] = useState(false)
  const complete = count >= goal
  const label = remaining ? (complete ? 'Over goal' : 'To go') : 'Daily goal'
  const value = remaining ? Math.abs(goal - count) : Math.min(100, Math.floor((count * 100) / goal)) + '%'
  return (
    <Orb
      progress={count / goal}
      light={light}
      hue={hue}
      label={label + ' ' + value + '. Switch goal view.'}
      action={() => change(!remaining)}
      pulse={remaining ? 1 : 0}
    >
      {light === 'Orb' || remaining ? (
        <>
          <strong key={label} className="orb-value">
            {value}
          </strong>
          <span>{label}</span>
        </>
      ) : null}
    </Orb>
  )
}

export function Steps() {
  return (
    <div className="steps">
      {[
        [
          'mobile',
          'Set your phone down',
          'Prop it up near the floor, about 1–2 meters in front of you. Aim it at your chest.',
        ],
        [
          'sun',
          'Face the light',
          'Keep your shoulders, elbows and hands in view. Avoid a bright window behind you.',
        ],
        [
          'focus-mode',
          'Hold a high plank',
          'Start with straight arms. Wait for “Ready”, then lower your chest and push back up.',
        ],
      ].map(([icon, title, sub]) => (
        <div className="row" key={icon}>
          <span className="tile">
            <Icon name={icon} />
          </span>
          <span>
            {title}
            <small>{sub}</small>
          </span>
        </div>
      ))}
    </div>
  )
}
