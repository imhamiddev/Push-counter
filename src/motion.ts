// Coordinates use image height as the unit so portrait and landscape share thresholds.
export type Point = { x: number; y: number; z?: number; visibility?: number }
export type Sample = { angle: number; height: number; shoulder: number; wrist: number; width: number }
export const tips = {
  dark: 'Too dark. Turn on a light facing you.',
  glare: 'Too bright. Move away from direct light.',
  backlit: 'Your arms are in shadow. Face the light.',
  empty: 'Face the phone in a high plank. Keep both arms in view.',
  far: 'Move closer so your shoulders and hands are clear.',
  near: 'Move back a little. Keep your shoulders and hands in frame.',
  left: 'Move left to center yourself.',
  right: 'Move right to center yourself.',
  tilt: 'Level the phone and keep your shoulders even.',
  low: 'Rest the phone near floor level and tilt it toward your chest.',
  stand: 'Get into a high plank with your hands on the floor.',
  arms: 'Show your elbows and hands. Move the phone back slightly.',
  steady: 'Keep the phone still and plant your hands.',
  ready: 'Straighten your arms to start.',
  hold: 'Hold your starting position briefly.',
  down: 'Ready. Lower your chest.',
  up: 'Push back up.',
  counted: 'Counted. Keep going!',
}
export type Hint = keyof typeof tips

export function lighting(pixels: Uint8ClampedArray, w: number, h: number): Hint | null {
  let centre = 0,
    all = 0,
    n = 0
  for (let i = 0; i < w * h; i++) {
    const v = pixels[i * 4] * 0.21 + pixels[i * 4 + 1] * 0.72 + pixels[i * 4 + 2] * 0.07
    all += v
    if (Math.abs((i % w) - w / 2) < w * 0.27 && Math.abs(Math.floor(i / w) - h / 2) < h * 0.34) {
      centre += v
      n++
    }
  }
  centre /= Math.max(1, n)
  if (centre < 38 && all / (w * h) > centre + 42) return 'backlit'
  if (centre < 32) return 'dark'
  return centre > 238 ? 'glare' : null
}

function bend(a: Point, b: Point, c: Point, ratio: number, depth = false) {
  const vec = (p: Point) => [(p.x - b.x) * ratio, p.y - b.y, depth ? (p.z ?? 0) - (b.z ?? 0) : 0]
  const u = vec(a),
    v = vec(c)
  const cos = u.reduce((s, x, i) => s + x * v[i], 0) / Math.max(1e-8, Math.hypot(...u) * Math.hypot(...v))
  return (Math.acos(Math.max(-1, Math.min(1, cos))) * 180) / Math.PI
}
const seen = (p?: Point) => p && (p.visibility ?? 1) > 0.38 && p.x >= 0 && p.x <= 1 && p.y >= 0 && p.y <= 1
type Frame = { sample?: Sample; hint?: Hint }

export function measure(p: Point[], world: Point[], ratio: number, mirrored = true): Frame {
  const a = p[11],
    b = p[12]
  if (!seen(a) || !seen(b)) return { hint: seen(p[0]) ? 'near' : 'empty' }
  const x = (a.x + b.x) / 2,
    y = (a.y + b.y) / 2
  const dx = Math.abs(a.x - b.x) * ratio,
    dy = Math.abs(a.y - b.y)
  const width = Math.hypot(dx, dy)
  if (width < 0.1 || width / ratio < 0.055) return { hint: 'far' }
  if (x < 0.29 || x > 0.71) return { hint: x < 0.5 === mirrored ? 'left' : 'right' }
  if (width / ratio > 0.85 || y < 0.065 || y > 0.86) return { hint: 'near' }
  if (dy > dx * 0.42) return { hint: 'tilt' }
  const hips = [p[23], p[24]].filter(seen)
  if (hips.length && hips.every((h) => h.y - y > width * 0.72)) return { hint: 'stand' }
  const arms = []
  for (const s of [11, 12]) {
    const e = s + 2,
      w = s + 4
    if (!seen(p[e]) || !seen(p[w])) continue
    const planar = bend(p[s], p[e], p[w], ratio)
    const spatial = world[w] ? bend(world[s], world[e], world[w], 1, true) : planar
    arms.push({ angle: 0.6 * planar + 0.4 * spatial, wrist: p[w].y })
  }
  if (!arms.length) return { hint: p[15]?.y > 1 || p[16]?.y > 1 ? 'low' : 'arms' }
  const wrist = arms.reduce((n, r) => n + r.wrist, 0) / arms.length
  const angle = arms.reduce((n, r) => n + r.angle, 0) / arms.length
  if (wrist < y - 0.2 * width) return { hint: 'low' }
  return {
    sample: { angle, height: wrist - y, shoulder: y, wrist, width },
    hint: dy > dx * 0.29 ? 'tilt' : undefined,
  }
}

// Debounce both transitions. A pause or a long tracking gap cancels the partial rep.
export class Counter {
  reps = 0
  phase: 'setup' | 'top' | 'bottom' = 'setup'
  private top?: Sample
  private smooth?: Sample
  private last = -Infinity
  private since = 0
  private first = 0
  private crossed = 0
  private counted = -Infinity
  private peak = 0

  reset() {
    this.phase = 'setup'
    this.smooth = this.top = undefined
    this.peak = this.crossed = this.since = this.first = 0
    this.last = -Infinity
  }
  update(raw: Sample | undefined, now: number): Hint {
    if (now - this.last > 650) this.reset()
    if (!raw) {
      this.crossed = 0
      return 'empty'
    }
    const k = 1 - Math.exp(-(now - this.last) / 72)
    this.last = now
    const s = this.smooth ?? { ...raw }
    for (const key of Object.keys(s) as (keyof Sample)[]) s[key] += (raw[key] - s[key]) * k
    this.smooth = s
    if (!this.top) {
      if (s.angle < 132 || s.height < s.width * 0.44) {
        this.first = 0
        return 'ready'
      }
      if (!this.first) this.first = now
      if (now - this.first < 260) return 'hold'
      this.top = { ...s }
      this.phase = 'top'
      this.since = now
    }
    const t = this.top
    if (Math.abs(s.wrist - t.wrist) > 0.32 * t.width || Math.abs(s.width / t.width - 1) > 0.42) {
      this.reset()
      return 'steady'
    }
    const drop = (s.shoulder - t.shoulder) / t.height
    const shrink = 1 - s.height / t.height
    const flex = t.angle - s.angle
    if (this.phase === 'top') {
      // Combine elbow flexion with independent shoulder travel and arm compression.
      const bottom =
        drop > 0.16 && shrink > 0.15 && (flex > 26 || (flex > 16 && drop > 0.32 && shrink > 0.29))
      if (bottom && now - this.since >= 130) {
        if (!this.crossed) this.crossed = now
        if (now - this.crossed >= 45) {
          this.phase = 'bottom'
          this.peak = Math.min(drop, shrink)
          this.since = now
          this.crossed = 0
          return 'up'
        }
      } else {
        this.crossed = 0
        if (s.angle >= t.angle - 7 && shrink < 0.08 && drop < 0.09) {
          for (const key of Object.keys(s) as (keyof Sample)[]) t[key] += (s[key] - t[key]) * 0.1
        }
      }
      return now - this.counted < 650 ? 'counted' : 'down'
    }
    if (now - this.since > 14_000) {
      this.reset()
      return 'ready'
    }
    // At full extension the apparent shoulder position can drift, especially
    // with a low front camera. Allow more drift after a deeper descent.
    this.peak = Math.max(this.peak, Math.min(drop, shrink))
    const tolerance = Math.min(flex < 12 ? 0.27 : 0.2, Math.max(0.14, this.peak * 0.42))
    const extended = flex < 19 && drop < tolerance && shrink < tolerance
    if (extended && now - this.since >= 115 && now - this.counted >= 415) {
      if (!this.crossed) this.crossed = now
      if (now - this.crossed >= 45) {
        this.reps++
        this.phase = 'top'
        this.counted = this.since = now
        this.crossed = 0
        return 'counted'
      }
    } else this.crossed = 0
    return 'up'
  }
}
