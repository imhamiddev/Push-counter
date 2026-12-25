import type { Account, Profile, Workout } from './types.ts'
import type { Preferences } from './client.ts'
import { ago, best, sameDay, streak, total } from './client.ts'
import { lights } from './lights.ts'

export const hues = ['Ocean', 'Violet', 'Mint', 'Ember', 'Solar'] as const
export const modes = {
  free: { name: 'Open set', icon: 'bolt', hue: 'Ocean', description: 'Count at your own pace.' },
  target: { name: 'Rep target', icon: 'target', hue: 'Mint', description: 'Finish at a chosen rep count.' },
  timed: { name: 'Timed set', icon: 'timer', hue: 'Solar', description: 'Count until the clock runs out.' },
  rounds: {
    name: 'Intervals',
    icon: 'chart-bar',
    hue: 'Violet',
    description: 'Repeat a target with rest between rounds.',
  },
}
export type Mode = keyof typeof modes
export type Plan = { mode: Mode; reps: number; seconds: number; rounds: number; rest: number }
export type Routine = {
  id: string
  name: string
  days: number[]
  time: string
  plan: Plan
  active: boolean
}
export type Memo = { mood: string; note: string; mode: Mode }
export const openSet: Plan = { mode: 'free', reps: 10, seconds: 60, rounds: 3, rest: 30 }
export const describe = (p: Plan) =>
  p.mode === 'target'
    ? p.reps + ' reps'
    : p.mode === 'timed'
      ? p.seconds + ' seconds'
      : p.mode === 'rounds'
        ? p.rounds + ' × ' + p.reps + ' reps · ' + p.rest + 's rest'
        : 'No time limit'
export const weekday = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
export const dayIndex = (d: Date) => (d.getDay() + 6) % 7
export const daysText = (r: Routine) =>
  r.days.length === 7 ? 'Every day' : weekday.filter((_, i) => r.days.includes(i)).join(', ')
export const dateLabel = (
  t: number | Date,
  options: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric' },
) => new Date(t).toLocaleDateString('en-US', options)
export const timeLabel = (t: number) =>
  new Date(t).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
export const activity = (sets: Workout[]) => sets.reduce((n, w) => n + w.seconds, 0)
export const range = (n: number) => Array.from({ length: n }, (_, i) => i)
export function nextRoutine(routines: Routine[], now = new Date()) {
  return routines
    .filter((r) => r.active)
    .map((r) => {
      const d = new Date(now)
      const [hour, minute] = r.time.split(':').map(Number)
      d.setHours(hour, minute, 0, 0)
      for (let i = 0; i < 7 && (d.getTime() < now.getTime() - 60_000 || !r.days.includes(dayIndex(d))); i++)
        d.setDate(d.getDate() + 1)
      return { routine: r, date: d }
    })
    .sort((a, b) => a.date.getTime() - b.date.getTime())[0]
}
export const memoKey = (uid: string) => 'notes/' + uid
export type Page =
  | 'home'
  | 'insights'
  | 'leaders'
  | 'profile'
  | 'settings'
  | 'appearance'
  | 'notices'
  | 'privacy'
  | 'help'
  | 'plus'
  | 'setup'
  | 'modes'
  | 'routines'
  | 'goal'
  | 'streak'
  | 'calendar'
  | 'collection'
  | 'light'
  | 'rarity'
  | 'achievements'
  | 'level'
  | 'challenge'
  | 'unlock'
  | 'reports'
  | 'history'
  | 'trend'
  | 'compare'
  | 'weekly'
  | 'year'
  | 'breakdown'
  | 'performance'
  | 'activity'
  | 'widgets'
  | 'reflection'
export type Props = {
  data: Account
  prefs: Preferences
  navigate: (page: Page) => void
  start: () => void
  train: (plan: Plan) => void
  update: (p: Preferences) => void
  saveProfile: (p: Profile) => Promise<void>
  logout: () => Promise<void>
  notice: (text: string) => void
  erase: (password: string) => Promise<void>
}
export const xpFor = (reps: number, sets: number, days: number) => reps + sets * 10 + days * 25
export function measures(sets: Workout[]) {
  const dates = new Set(sets.map((w) => new Date(w.at).toDateString()))
  let record = 0,
    run = 0
  for (const date of [...dates].map((s) => new Date(s)).sort((a, b) => +a - +b)) {
    date.setDate(date.getDate() - 1)
    run = dates.has(date.toDateString()) ? run + 1 : 1
    record = Math.max(record, run)
  }
  const reps = total(sets)
  const maxReps = best(sets)
  const minutes = Math.floor(activity(sets) / 60)
  const xp = xpFor(reps, sets.length, dates.size)
  const days = dates.size
  const badges = [
    ['First step', 'sets', sets.length, 1],
    ['Finding rhythm', 'sets', sets.length, 5],
    ['Committed', 'sets', sets.length, 10],
    ['On a roll', 'sets', sets.length, 25],
    ['Dedicated', 'sets', sets.length, 50],
    ['Centurion', 'sets', sets.length, 100],
    ['Lift off', 'reps', reps, 10],
    ['Solid start', 'reps', reps, 50],
    ['Triple digits', 'reps', reps, 100],
    ['Momentum', 'reps', reps, 250],
    ['Powerhouse', 'reps', reps, 500],
    ['Four digits', 'reps', reps, 1000],
    ['High volume', 'reps', reps, 2500],
    ['Endurance', 'reps', reps, 5000],
    ['Double up', 'days in a row', record, 2],
    ['Hat trick', 'days in a row', record, 3],
    ['Perfect week', 'days in a row', record, 7],
    ['Fortnight', 'days in a row', record, 14],
    ['Five strong', 'in one set', maxReps, 5],
    ['Ten strong', 'in one set', maxReps, 10],
    ['Twenty strong', 'in one set', maxReps, 20],
    ['Thirty strong', 'in one set', maxReps, 30],
    ['Half century', 'in one set', maxReps, 50],
    ['Early bird', 'morning sets', sets.filter((w) => new Date(w.at).getHours() < 9).length, 5],
    ['Night owl', 'evening sets', sets.filter((w) => new Date(w.at).getHours() >= 18).length, 5],
    ['Minutes in motion', 'active minutes', minutes, 10],
    ['Full hour', 'active minutes', minutes, 60],
    ['Regular', 'active days', days, 10],
    ['Monthly habit', 'active days', days, 30],
    ['Veteran', 'active days', days, 100],
  ] as const
  return { record, xp, level: Math.floor(xp / 300) + 1, days, reps, badges, streak: streak(sets) }
}
export function collection(sets: Workout[], challenge = 0) {
  const xp = xpFor(total(sets), sets.length, new Set(sets.map((w) => new Date(w.at).toDateString())).size)
  const thresholds: Record<string, number> = {
    Orb: 0,
    Tile: 20,
    Dome: 40,
    Capsule: 60,
    Coin: 80,
    Keycap: 100,
    Pebble: 120,
    Stack: 150,
    Halo: 200,
    Crescent: 300,
    Prism: 400,
    Pyramid: 500,
    Hourglass: 600,
    Arch: 700,
    Twin: 800,
    Drop: 900,
    Wave: 1100,
    Star: 1400,
    Gem: 1750,
    Layers: 2100,
    Cube: 2500,
    Orbit: 3600,
    Bloom: 5000,
    Beacon: 7500,
  }
  return lights.map((l) => ({
    ...l,
    xp: thresholds[l.name],
    earned: xp >= thresholds[l.name] || (l.name === 'Drop' && challenge === 7),
  }))
}
export function challengeDays(sets: Workout[], since: number) {
  if (!since) return []
  return range(7).map((i) => {
    const d = new Date(since)
    d.setDate(d.getDate() + i)
    return (
      sets.some((w) => w.at >= since && sameDay(w.at, d)) || (i === 0 && sets.some((w) => sameDay(w.at, d)))
    )
  })
}
export function getLights(sets: Workout[], since: number) {
  return collection(sets, challengeDays(sets, since).filter(Boolean).length)
}
export function daily(sets: Workout[], length = 7, offset = 0) {
  return range(length).map((i) => {
    const date = ago(length - i - 1 + offset)
    const items = sets.filter((w) => sameDay(w.at, date))
    return { date, items, reps: total(items) }
  })
}
