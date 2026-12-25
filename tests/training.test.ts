import test from 'node:test'
import assert from 'node:assert/strict'
import {
  daily,
  getLights,
  measures,
  openSet,
  nextRoutine,
  challengeDays,
  dayIndex,
  range,
  type Routine,
} from '../src/training.ts'
import { ago, onDay, total } from '../src/client.ts'
import { lights } from '../src/lights.ts'

const set = (at: Date, reps = 3) => ({ id: at.toISOString(), at: +at, reps, seconds: 10 })
test('scheduled training respects enabled days, time of day and week boundaries', () => {
  const now = new Date(2026, 11, 28, 8, 0)
  const base: Routine = {
    id: 'a',
    days: [dayIndex(now)],
    time: '07:00',
    active: true,
    name: 'First',
    plan: openSet,
  }
  const next = nextRoutine([base], now)
  assert.equal(+next.date, +new Date(2027, 0, 4, 7, 0))
  assert.equal(nextRoutine([{ ...base, active: false }], now), undefined)
  assert.equal(nextRoutine([base, { ...base, id: 'b', time: '08:15' }], now).routine.id, 'b')
})
test('progress counts distinct local days and overlapping weekly periods remain separate', () => {
  const workouts = [set(ago(0)), set(ago(0)), set(ago(1)), set(ago(3)), set(ago(7)), set(ago(14))]
  const stats = measures(workouts)
  assert.equal(stats.record, 2)
  assert.equal(stats.streak, 2)
  assert.equal(stats.days, 5)
  assert.equal(stats.xp, total(workouts) + 60 + 125)
  assert.equal(stats.badges.length, 30)
  assert.equal(daily(workouts).flatMap((d) => d.items).length, 4)
  assert.equal(daily(workouts, 7, 7).flatMap((d) => d.items).length, 1)
})
test('calendar lookups respect local midnight, input order and newly saved sets', () => {
  const night = set(new Date(2026, 11, 31, 23, 59))
  const morning = set(new Date(2027, 0, 1, 0, 1))
  const noon = set(new Date(2027, 0, 1, 12))
  const sets = [morning, night, noon]
  assert.deepEqual(onDay(sets, new Date(2027, 0, 1)), [morning, noon])
  assert.equal(measures(sets).record, 2)
  const next = new Date(2027, 0, 2)
  assert.equal(measures([set(next), ...sets]).record, 3)
  assert.deepEqual(onDay(sets, next), [])
})
test('all Tempo lights have geometry and retain the four rarity groups', () => {
  assert.equal(new Set(lights.map((l) => l.name)).size, 24)
  assert.ok(lights.every((l) => l.parts.length > 0 && l.parts.every((p) => p.d.startsWith('M'))))
  assert.deepEqual(
    ['Common', 'Rare', 'Epic', 'Legendary'].map((t) => lights.filter((l) => l.tier === t).length),
    [8, 9, 4, 3],
  )
  assert.deepEqual(
    getLights([], 0)
      .filter((l) => l.earned)
      .map((l) => l.name),
    ['Orb'],
  )
})
test('the seven-day challenge unlocks Drop only after seven distinct dates in its window', () => {
  const start = new Date(2026, 11, 27, 17, 0)
  const workouts = range(7).map((i) => set(new Date(2026, 11, 27 + i, 10, 0)))
  assert.equal(challengeDays(workouts, +start).filter(Boolean).length, 7)
  assert.ok(getLights(workouts, +start).find((l) => l.name === 'Drop')?.earned)
  const missed = [...workouts.slice(1), workouts[1], set(new Date(2027, 0, 3))]
  assert.equal(getLights(missed, +start).find((l) => l.name === 'Drop')?.earned, false)
})
