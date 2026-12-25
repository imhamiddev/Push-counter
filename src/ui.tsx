import { useEffect, useRef, type ReactNode } from 'react'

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
}: {
  title: string
  children: ReactNode
  close: () => void
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current!
    dialog.showModal()
    return () => dialog.close()
  }, [])
  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={close}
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
}: {
  label: string
  checked: boolean
  change: (v: boolean) => void
  sub?: string
}) {
  return (
    <label className="row toggle">
      <span>
        {label}
        {sub && <small>{sub}</small>}
      </span>
      <input type="checkbox" role="switch" checked={checked} onChange={(e) => change(e.target.checked)} />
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
          <strong>{value}</strong>
          <small>{label}</small>
        </div>
      ))}
    </div>
  )
}
export function Orb({ progress = 0, children }: { progress?: number; children?: ReactNode }) {
  return (
    <div className="orb-wrap" aria-hidden="true">
      <div className="floor" />
      <svg className="ring" viewBox="0 0 310 310">
        {Array.from({ length: 72 }, (_, i) => (
          <path
            key={i}
            d="M155 5V19"
            transform={'rotate(' + 5 * i + ' 155 155)'}
            stroke={i < Math.round(progress * 72) ? '#9cc2ff' : '#ffffff21'}
            strokeWidth="2.4"
          />
        ))}
      </svg>
      <div className="orb">{children}</div>
    </div>
  )
}
// A small square-dot display in the style of Tempo's focus timer.
export function DemoDigits() {
  return (
    <svg viewBox="0 0 120 74" className="digits">
      {[
        '11111',
        '00001',
        '00001',
        '11111',
        '10000',
        '10000',
        '11111',
        '10010',
        '10010',
        '10010',
        '11111',
        '00010',
        '00010',
        '00010',
      ].map((line, i) =>
        Array.from(
          line,
          (v, j) =>
            v === '1' && (
              <rect
                key={i * 5 + j}
                x={j * 10 + 4 + Math.floor(i / 7) * 65}
                y={(i % 7) * 10 + 3}
                width={7}
                height={7}
                rx="1"
              />
            ),
        ),
      )}
    </svg>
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
          'Start with straight arms. Lower your chest, then push back up for one rep.',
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
