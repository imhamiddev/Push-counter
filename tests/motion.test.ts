import test from 'node:test'
import assert from 'node:assert/strict'
import { Counter, measure, lighting, type Point } from '../src/motion.ts'

function frame(depth = 0) {
  return {
    angle: 165 - depth * 64,
    shoulder: 0.31 + 0.2 * depth,
    width: 0.36,
    wrist: 0.75,
    height: 0.44 - 0.2 * depth,
  }
}
function session(fps = 15) {
  const c = new Counter()
  let t = 1
  const pause = (ms: number, d = 0) => {
    for (let i = 0; i < Math.round((fps * ms) / 1000); i++) c.update(frame(d), (t += 1000 / fps))
  }
  const cycle = (duration: number, depth = 1) => {
    const count = Math.round((duration * fps) / 1000)
    for (let i = 0; i < count; i++)
      c.update(frame(((1 - Math.cos((2 * Math.PI * i) / count)) * depth) / 2), (t += 1000 / fps))
  }
  const gap = () => {
    t += 900
  }
  return { c, pause, cycle, gap }
}

test('complete frontal cycles at different frame rates, including moderate depth', () => {
  for (const fps of [8, 12, 24, 30]) {
    const { c, pause, cycle } = session(fps)
    pause(600)
    for (const duration of [1600, 1300, 1100, 2100, 1800]) cycle(duration, duration === 1800 ? 0.62 : 1)
    pause(400)
    assert.equal(c.reps, 5, String(fps))
  }
})
test('rest, tremors, partial dips and long dropouts cannot add reps', () => {
  const { c, pause, cycle, gap } = session()
  pause(1700, 1)
  pause(1000)
  for (let i = 0; i < 8; i++) cycle(1200, 0.2)
  pause(900, 1)
  gap()
  pause(1000)
  assert.equal(c.reps, 0)
  pause(2500, 1)
  assert.equal(c.reps, 0)
  pause(1000)
  assert.equal(c.reps, 1)
  pause(500, 1)
  c.reset()
  pause(700)
  assert.equal(c.reps, 1)
})
test('lighting and phone alignment cues', () => {
  assert.equal(lighting(new Uint8ClampedArray(128), 8, 4), 'dark')
  assert.equal(lighting(new Uint8ClampedArray(128).fill(255), 8, 4), 'glare')
  assert.equal(lighting(new Uint8ClampedArray(128).fill(127), 8, 4), null)
  assert.equal(measure([], [], 1).hint, 'empty')
  const p: Point[] = []
  p[11] = { x: 0.3, y: 0.32 }
  p[12] = { x: 0.7, y: 0.32 }
  p[13] = { x: 0.3, y: 0.5 }
  p[15] = { x: 0.3, y: 0.7 }
  assert.equal(measure(p, [], 1).sample?.angle, 180)
  p[23] = { x: 0.4, y: 0.75 }
  assert.equal(measure(p, [], 1).hint, 'stand')
  p[12].y = 0.62
  assert.equal(measure(p, [], 1).hint, 'tilt')
})
test('moving straight arms or bending elbows alone is insufficient', () => {
  const c = new Counter()
  for (let t = 0; t < 4000; t += 66) {
    const sample = frame(t > 700 && t < 1900 ? 1 : 0)
    sample.angle = t > 2300 && t < 3400 ? 90 : 165
    c.update(sample, t)
  }
  assert.equal(c.reps, 0)
})

test('wide frames and small shifts in the top position after a deep rep', () => {
  const p: Point[] = []
  p[11] = { x: 0.45, y: 0.3 }
  p[12] = { x: 0.55, y: 0.3 }
  p[13] = { x: 0.43, y: 0.45 }
  p[15] = { x: 0.43, y: 0.6 }
  assert.ok(measure(p, [], 16 / 9).sample)
  const c = new Counter()
  for (let t = 0; t < 3300; t += 67) {
    const bottom = (t > 700 && t < 1300) || (t > 2100 && t < 2700)
    const offset = t > 1300 ? 0.08 : 0
    c.update(bottom ? frame(1.5) : { ...frame(), shoulder: 0.31 + offset, height: 0.44 - offset }, t)
  }
  assert.equal(c.reps, 2)
})

test('continuous reps need no pause at a precise angle, even with sparse frames', () => {
  for (const fps of [6, 10, 15]) {
    const c = new Counter()
    for (let t = -450; t < 5000; t += 1000 / fps) {
      // After the first descent the athlete comes back 15% lower than at setup.
      const d = t < 0 || t >= 4500 ? 0 : (1 - Math.cos((2 * Math.PI * t) / 900)) / 2
      const offset = Math.min(1, Math.max(0, t / 450)) * 0.15
      const height = 0.44 * (1 - (offset + d * (0.5 - offset)))
      c.update({ ...frame(), height, shoulder: 0.75 - height, angle: 157 - d * 60 }, t + 450)
    }
    assert.equal(c.reps, 5, String(fps))
  }
})

test('shallow projected angle changes still count with clear shoulder travel', () => {
  const c = new Counter()
  for (let t = 0; t <= 4800; t += 80) {
    const d = (1 - Math.cos((2 * Math.PI * t) / 1200)) / 2
    c.update({ ...frame(0.62 * d), angle: 150 - 18 * d }, t)
  }
  assert.equal(c.reps, 4)
})

test('front view can hide elbow flexion but retains relative upper-arm motion', () => {
  for (const folded of [false, true]) {
    const c = new Counter()
    const p: Point[] = []
    for (let t = 0; t < 3400; t += 80) {
      const d = t < 300 || t > 3100 ? 0 : (1 - Math.cos((2 * Math.PI * (t - 300)) / 1400)) / 2
      // From head on the forearm and the upper arm stay aligned in 2D.
      for (const i of [11, 12]) {
        const x = i === 11 ? 0.35 : 0.65
        p[i] = { x, y: 0.3 + 0.2 * d }
        p[i + 2] = { x, y: 0.52 + (folded ? 0 : 0.1 * d) }
        p[i + 4] = { x, y: 0.74, visibility: i === 12 && d > 0.5 ? 0.2 : 1 }
      }
      const { sample } = measure(p, [], 9 / 16)
      assert.ok(sample)
      assert.ok(sample.angle > 179)
      c.update(sample, t)
    }
    assert.equal(c.reps, folded ? 2 : 0)
  }
})

test('one frame at full depth is enough when neighboring frames support elbow motion', () => {
  for (const fps of [5, 6]) {
    for (let offset = 0; offset < 10; offset++) {
      const c = new Counter()
      for (let t = -400 + (offset * 100) / fps; t < 5000; t += 1000 / fps) {
        const d = t < 0 || t >= 4500 ? 0 : (1 - Math.cos((2 * Math.PI * t) / 900)) / 2
        c.update({ ...frame(d), angle: 180, upperArm: 0.22 - 0.2 * d }, t + 400)
      }
      assert.equal(c.reps, 5, `${fps} fps, offset ${offset}`)
    }
  }
})

test('short tracking losses and an implausible wrist jump do not erase a rep', () => {
  const c = new Counter()
  for (const t of [0, 100, 200]) c.update(frame(), t)
  assert.equal(c.phase, 'top')
  c.update(frame(0.45), 300)
  assert.equal(c.update(frame(1), 400), 'up')
  assert.equal(c.update({ ...frame(1), wrist: 0.95 }, 500), 'steady')
  c.update(undefined, 600)
  c.update(frame(0.5), 700)
  c.update(frame(), 800)
  c.update(frame(), 900)
  assert.equal(c.reps, 1)
})

test('reject single-frame spikes, phone translation and a false return at the bottom', () => {
  for (const dt of [50, 125, 200]) {
    const c = new Counter()
    let time = 0
    const feed = (s: ReturnType<typeof frame>) => c.update(s, (time += dt))
    for (let i = 0; i < 30; i++) feed(frame(i % 6 === 4 ? 1 : 0))
    assert.equal(c.reps, 0)
    for (let i = 0; i < 35; i++) {
      const scale = (1 - Math.cos((2 * Math.PI * i) / 17)) / 2
      const y = 0.09 * scale
      feed({ ...frame(), shoulder: 0.31 + y, wrist: 0.75 + y, angle: 165 - 45 * scale })
    }
    assert.equal(c.reps, 0)
    for (let i = 0; i < 20; i++) feed(frame(i === 10 ? 0 : 1))
    assert.equal(c.reps, 0)
    for (let i = 0; i < 6; i++) feed(frame())
    assert.equal(c.reps, 1)
  }
})

test('a small framing shift is advisory and does not invalidate trackable arms', () => {
  const p: Point[] = []
  p[11] = { x: 0.14, y: 0.28 }
  p[12] = { x: 0.4, y: 0.28 }
  p[13] = { x: 0.13, y: 0.5 }
  p[15] = { x: 0.13, y: 0.7 }
  assert.equal(measure(p, [], 1).hint, 'left')
  assert.equal(measure(p, [], 1, false).hint, 'right')
  assert.ok(measure(p, [], 1).sample)
})
