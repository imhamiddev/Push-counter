import type { Account, Workout } from './types.ts'
import type { Plan, Routine } from './training.ts'
export class ApiError extends Error {
  status: number
  constructor(message: string, status: number) {
    super(message)
    this.status = status
  }
}
export async function api<T>(url: string, body?: object, method = body ? 'POST' : 'GET'): Promise<T> {
  let response: Response
  try {
    response = await fetch('/api/' + url, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : {},
      body: body ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(12000),
    })
  } catch {
    throw new ApiError('Connection unavailable. Try again when online.', 0)
  }
  if (!response.ok) {
    const data = await response.json().catch(() => ({}))
    throw new ApiError(data.error || 'Could not connect. Please try again.', response.status)
  }
  return response.json()
}
export const message = (e: unknown) => (e instanceof Error ? e.message : 'Something went wrong. Try again.')
export function stored<T>(key: string, fallback: T): T {
  try {
    return JSON.parse(localStorage.getItem('pc:' + key) ?? 'null') ?? fallback
  } catch {
    return fallback
  }
}
export function store(key: string, value: unknown) {
  try {
    localStorage.setItem('pc:' + key, JSON.stringify(value))
    return true
  } catch {
    return false
  }
}
export const defaults = {
  goal: 30,
  sound: true,
  joints: true,
  front: true,
  hue: 'Ocean',
  light: 'Orb',
  grain: true,
  challenge: 0,
  goalAlert: true,
  halfway: true,
  reminders: false,
  weekAlert: false,
  plan: { mode: 'free', reps: 10, seconds: 60, rounds: 3, rest: 30 } as Plan,
  routines: [] as Routine[],
  widget: 'Next set',
  intent: 'Consistency',
  countdown: false,
}
export type Preferences = typeof defaults
export const queue = (uid: string) => stored<Workout[]>('queue/' + uid, [])
export const merge = (a: Account) => {
  const existing = new Set(a.workouts.map((w) => w.id))
  return {
    ...a,
    workouts: [...queue(a.user.id).filter((w) => !existing.has(w.id)), ...a.workouts].sort(
      (a, b) => b.at - a.at,
    ),
  }
}
export async function flush(uid: string) {
  for (const set of queue(uid)) {
    await api('workouts', { ...set, owner: uid })
    store(
      'queue/' + uid,
      queue(uid).filter((w) => w.id !== set.id),
    )
  }
}
export const duration = (seconds: number) =>
  [Math.floor(seconds / 60), seconds % 60].map((x) => String(x).padStart(2, '0')).join(':')
export const number = (x: number) => x.toLocaleString('en-US')
export const total = (list: Workout[]) => list.reduce((v, w) => v + w.reps, 0)
export const best = (list: Workout[]) => list.reduce((v, w) => Math.max(v, w.reps), 0)
export const sameDay = (at: number, date = new Date()) =>
  new Date(at).toDateString() === date.toDateString()
export function ago(days: number) {
  const date = new Date()
  date.setDate(date.getDate() - days)
  return date
}
export function streak(list: Workout[]) {
  const days = new Set(list.map((w) => new Date(w.at).toDateString()))
  const offset = days.has(ago(0).toDateString()) ? 0 : 1
  let n = 0
  while (days.has(ago(n + offset).toDateString())) n++
  return n
}
export const initials = (name: string) =>
  name
    .split(' ')
    .slice(0, 2)
    .map((p) => Array.from(p)[0])
    .join('')
    .toUpperCase()
