import {
  memo,
  useMemo,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
  type PointerEvent,
} from 'react'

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
    const end = (event: AnimationEvent) => {
      if (event.target === dialog && event.animationName === 'slide-away') finish()
    }
    dialog.addEventListener('animationend', end)
    const timer = window.setTimeout(finish, 350)
    return () => {
      dialog.removeEventListener('animationend', end)
      window.clearTimeout(timer)
    }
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

// Draw each colour in one path so the dial can fade in as a single layer.
export const TickRing = memo(function TickRing({
  progress,
  dial = false,
  dots = false,
}: {
  progress: number
  dial?: boolean
  dots?: boolean
}) {
  const count = dial ? 72 : 80
  const center = dial ? 155 : 150
  const ticks = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => {
        const angle = (2 * Math.PI * i) / count
        const point = (r: number) =>
          (center + r * Math.sin(angle)).toFixed(2) + ' ' + (center - r * Math.cos(angle)).toFixed(2)
        const radius = center - (dots ? 8 : dial ? 5 : 4)
        return 'M' + point(radius) + 'L' + point(radius - (dots ? 0.1 : 14))
      }),
    [center, count, dots, dial],
  )
  const active = Math.max(0, Math.min(1, progress)) * count
  const n = dial ? Math.round(active) : Math.ceil(active)
  return (
    <svg
      className={dial ? 'ring' : undefined}
      viewBox={dial ? '0 0 310 310' : '0 0 300 300'}
      aria-hidden="true"
      fill="none"
      strokeLinecap={dots ? 'round' : 'butt'}
      strokeWidth={dots ? 5 : 2.4}
    >
      {n < count && <path stroke="#ffffff21" d={ticks.slice(n).join('')} />}
      {n > 0 && <path className="tick" stroke="var(--light)" d={ticks.slice(0, n).join('')} />}
    </svg>
  )
})

export function Orb({
  progress,
  children,
  label,
  action,
  pulse = 0,
  artwork,
}: {
  progress: number
  children: ReactNode
  label: string
  action: () => void
  pulse?: number
  artwork?: ReactNode
}) {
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
      <TickRing progress={progress} dial />
      {artwork && <span className="custom-light">{artwork}</span>}
      <span className={artwork ? 'orb clear-orb' : 'orb'} aria-hidden="true">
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

export function Led({ text }: { text: string }) {
  const glyphs = Array.from(text)
  let x = 0
  const digits = glyphs.map((v, i) => {
    const width = v === ':' ? 26.4 : 79.2
    const el = (
      <use key={i} width={width} height={100} x={x} href={'/tempo.svg#led-' + (v === ':' ? 'colon' : v)} />
    )
    x += width
    return el
  })
  return (
    <svg className="led" role="img" aria-label={text} viewBox={'0 0 ' + x + ' 100'}>
      {digits}
    </svg>
  )
}

export function DemoOrb() {
  const [count, setCount] = useState(() => (reduced() ? 24 : 22))
  const [manual, setManual] = useState(false)
  useEffect(() => {
    if (manual || count >= 24 || reduced()) return
    const id = setTimeout(() => setCount((n) => n + 1), count === 22 ? 1650 : 1950)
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
