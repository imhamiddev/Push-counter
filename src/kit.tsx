import { memo, useId, useState, type ReactNode } from 'react'
export { Led } from './ui.tsx'
import { Icon, Round, Modal, Orb, TickRing } from './ui.tsx'
import { lights } from './lights.ts'
import { modes, type Mode } from './training.ts'

export const Light = memo(function Light({
  name = 'Orb',
  size = 180,
  hue,
  icon,
}: {
  name?: string
  size?: number
  hue?: string
  icon?: string
}) {
  const gid = 'light' + useId().replace(/[^a-zA-Z0-9]/g, '')
  const l = lights.find((l) => l.name === name) ?? lights[0]
  return (
    <span className="collectible" style={{ width: size }} data-hue={hue || l.hue} aria-hidden="true">
      <svg viewBox="0 0 120 120">
        <defs>
          <radialGradient
            id={gid + 'glass'}
            cx=".5"
            cy=".94"
            r=".96"
            gradientTransform="translate(0 .07) scale(1 .94)"
          >
            <stop stopColor="var(--light)" />
            <stop offset=".16" stopColor="var(--glint)" />
            <stop offset=".36" stopColor="var(--blue)" />
            <stop offset=".7" stopColor="var(--deep)" />
            <stop offset="1" stopColor="var(--face)" />
          </radialGradient>
          <linearGradient id={gid + 'rim'} x1=".5" x2=".5" y2="1">
            <stop stopColor="white" stopOpacity=".85" />
            <stop offset=".46" stopColor="var(--light)" stopOpacity=".24" />
            <stop offset="1" stopColor="var(--light)" />
          </linearGradient>
        </defs>
        {l.parts.map((g, i) => (
          <path
            key={i}
            d={g.d}
            opacity={g.kind === 'rim' ? g.a * 0.45 : g.a}
            stroke={g.kind === 'glass' ? 'url(#' + gid + 'rim)' : 'none'}
            strokeWidth=".6"
            fillRule="evenodd"
            fill={g.kind === 'hot' ? 'var(--light)' : 'url(#' + gid + g.kind + ')'}
          />
        ))}
      </svg>
      {icon && <Icon name={icon + '-duo'} size={Math.round(size * 0.36)} />}
    </span>
  )
})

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
      artwork={light !== 'Orb' && <Light name={light} hue={hue} size={220} />}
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

export function Head({ title, back, end }: { title: string; back: () => void; end?: ReactNode }) {
  return (
    <header className="subhead">
      <Round icon="chevron-left" label="Back" onClick={back} />
      <h2>{title}</h2>
      {end ?? <span className="spacer" />}
    </header>
  )
}
export function Jump({
  icon,
  label,
  sub,
  go,
  value,
}: {
  icon: string
  label: string
  sub?: string
  go: () => void
  value?: ReactNode
}) {
  return (
    <button className="row jump" onClick={go}>
      <Icon name={icon} />
      <span>
        {label}
        {sub && <small>{sub}</small>}
      </span>
      {value != null && <small>{value}</small>}
      <Icon name="chevron-right" size={17} />
    </button>
  )
}
export function Meter({ v, max = 1 }: { v: number; max?: number }) {
  return (
    <div
      className="meter"
      role="progressbar"
      aria-valuenow={Math.round(100 * Math.min(1, v / Math.max(1, max)))}
    >
      <i style={{ transform: 'scaleX(' + Math.max(0, Math.min(1, v / Math.max(1, max))) + ')' }} />
    </div>
  )
}
export function ModePicker({ mode, change }: { mode: Mode; change: (m: Mode) => void }) {
  return (
    <div className="mode-picker">
      {(Object.keys(modes) as Mode[]).map((k) => (
        <button key={k} aria-pressed={mode === k} onClick={() => change(k)} data-hue={modes[k].hue}>
          <Light name="Tile" size={70} icon={modes[k].icon} />
          {modes[k].name}
        </button>
      ))}
    </div>
  )
}
export function Gauge({
  progress,
  children,
  dots = false,
}: {
  progress: number
  children: ReactNode
  dots?: boolean
}) {
  return (
    <div className="gauge">
      <TickRing progress={progress} dots={dots} />
      {children}
    </div>
  )
}
export function Choices({
  items,
  value,
  change,
}: {
  items: (number | string)[]
  value: number | string
  change: (value: string) => void
}) {
  return (
    <div className="choices">
      {items.map((s) => (
        <button className="glass pill" key={s} aria-pressed={s === value} onClick={() => change(String(s))}>
          {s}
        </button>
      ))}
    </div>
  )
}
export function Share({ label = 'Share', text }: { label?: string; text: string }) {
  const [state, set] = useState('')
  async function share() {
    try {
      if (navigator.share) await navigator.share({ title: 'Push Counter', text, url: location.origin })
      else {
        await navigator.clipboard.writeText(text + ' ' + location.origin)
        set('Copied to clipboard')
      }
    } catch (e) {
      if ((e as Error).name !== 'AbortError') set('Select and copy the text below.')
    }
  }
  return (
    <>
      <button className="primary glass" onClick={share}>
        {state || label}
      </button>
      {state.startsWith('Select') && (
        <p>
          {text} {location.origin}
        </p>
      )}
    </>
  )
}

export function GoalEditor({
  open,
  value,
  change,
  close,
}: {
  open: boolean
  value: number
  change: (n: number) => void
  close: () => void
}) {
  return (
    <Modal title="Daily goal" open={open} close={close}>
      <form
        className="form"
        onSubmit={(e) => {
          e.preventDefault()
          change(Number(new FormData(e.currentTarget).get('goal')))
          close()
        }}
      >
        <label>
          Push-ups per day
          <input
            type="number"
            inputMode="numeric"
            name="goal"
            defaultValue={value}
            min="1"
            max="9999"
            required
          />
        </label>
        <button className="primary">Save goal</button>
      </form>
    </Modal>
  )
}
