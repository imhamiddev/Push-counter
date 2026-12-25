// Coordinates use image height as the unit so portrait and landscape share thresholds.
export type Point = { x: number; y: number; z?: number; visibility?: number }
export type Sample = {
  angle: number
  height: number
  shoulder: number
  wrist: number
  width: number
  upperArm?: number // Signed vertical distance from shoulder to elbow.
}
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
  // Give framing advice without discarding usable arm motion near a guide boundary.
  const centre = x < 0.5 === mirrored ? 'left' : 'right'
  if (width < 0.075 || width / ratio < 0.045) return { hint: 'far' }
  if (x < 0.19 || x > 0.81) return { hint: centre }
  if (width / ratio > 0.91 || y < 0.035 || y > 0.92) return { hint: 'near' }
  if (dy > dx * 0.55) return { hint: 'tilt' }
  const hips = [p[23], p[24]].filter(seen)
  if (hips.length && hips.every((h) => h.y - y > width * 0.98)) return { hint: 'stand' }
  const arms = []
  for (const s of [11, 12]) {
    const e = s + 2,
      w = s + 4
    if (!seen(p[e]) || !seen(p[w])) continue
    const planar = bend(p[s], p[e], p[w], ratio)
    const spatial = world[s] && world[e] && world[w] ? bend(world[s], world[e], world[w], 1, true) : planar
    arms.push({ angle: 0.6 * planar + 0.4 * spatial, wrist: p[w].y, upperArm: p[e].y - p[s].y })
  }
  if (!arms.length) return { hint: p[15]?.y > 1 || p[16]?.y > 1 ? 'low' : 'arms' }
  const wrist = arms.reduce((n, r) => n + r.wrist, 0) / arms.length
  const angle = arms.reduce((n, r) => n + r.angle, 0) / arms.length
  const upperArm = arms.reduce((n, r) => n + r.upperArm, 0) / arms.length
  if (wrist < y - 0.2 * width) return { hint: 'low' }
  let hint: Hint | undefined
  if (width < 0.1 || width / ratio < 0.055) hint = 'far'
  else if (x < 0.29 || x > 0.71) hint = centre
  else if (width / ratio > 0.85 || y < 0.065 || y > 0.86) hint = 'near'
  else if (dy > dx * 0.32) hint = 'tilt'
  return { sample: { angle, height: wrist - y, shoulder: y, wrist, width, upperArm }, hint }
}

function blend(a: Sample, b: Sample, k: number): Sample {
  const mix = (x: number, y: number) => x + (y - x) * k
  return {
    angle: mix(a.angle, b.angle),
    shoulder: mix(a.shoulder, b.shoulder),
    wrist: mix(a.wrist, b.wrist),
    height: mix(a.height, b.height),
    width: mix(a.width, b.width),
    upperArm: a.upperArm == null || b.upperArm == null ? b.upperArm : mix(a.upperArm, b.upperArm),
  }
}

function travel(top: Sample, s: Sample) {
  const drop = (s.shoulder - top.shoulder) / top.height
  const compression = 1 - s.height / top.height
  // Shoulders are steadier than wrists, but both must show a descent.
  const depth = Math.min(drop, compression + 0.045, drop * 0.65 + compression * 0.35)
  const flex = top.angle - s.angle
  // In a head-on view the elbow can fold toward the lens and still look straight.
  // Check that the upper arm collapses while the forearm stays planted.
  const { upperArm } = s
  const upperDrop = top.upperArm != null && upperArm != null ? (top.upperArm - upperArm) / top.height : 0
  const planted = upperArm != null && s.height - upperArm > 0.22 * top.height
  const folded = planted && upperDrop > 0.29 && upperArm < 0.25 * s.height
  const bending = flex > 5 || (planted && upperDrop > 0.12 && upperArm < 0.43 * s.height)
  const low =
    (depth > 0.15 && flex > 22) || (depth > 0.21 && flex > 13) || (depth > 0.32 && (flex > 8 || folded))
  // A wrist slipping out of view must not look like the shoulders rising.
  const remaining = Math.max(drop, compression - 0.08)
  return { depth, remaining, flex, folded, low, moving: depth > 0.075 && bending }
}

const extended = (s: Sample) => s.angle >= 124 && s.height > s.width * 0.4

// Track the actual excursion of each rep. Consecutive observations must support
// the motion, but only one needs to reach the turning point (no pause required).
export class Counter {
  reps = 0
  phase: 'setup' | 'top' | 'bottom' = 'setup'
  private top?: Sample
  private smooth?: Sample
  private previous?: Sample
  private last = -Infinity
  private since = 0
  private counted = -Infinity
  private peak = 0
  private peakFlex = 0

  reset() {
    this.phase = 'setup'
    this.smooth = this.top = this.previous = undefined
    this.peak = this.peakFlex = this.since = 0
    this.last = this.counted = -Infinity
  }

  update(raw: Sample | undefined, now: number): Hint {
    if (now - this.last > 650) this.reset()
    if (!raw) return 'empty'
    const t = this.top
    // Ignore transient landmark swaps. Only a sustained interruption loses the set-up.
    if (t && (Math.abs(raw.wrist - t.wrist) > 0.36 * t.width || Math.abs(raw.width / t.width - 1) > 0.48))
      return 'steady'

    const dt = now - this.last
    const prev = this.previous ?? raw
    const s = blend(this.smooth ?? raw, raw, 1 - Math.exp(-dt / 48))
    this.smooth = s
    this.previous = raw
    this.last = now

    if (!t || this.phase === 'setup') {
      if (!extended(raw)) {
        this.top = undefined
        return 'ready'
      }
      if (!t || dt > 350) {
        this.top = { ...raw }
        this.since = now
        return 'hold'
      }
      if (s.height > t.height) this.top = { ...s }
      if (now - this.since < 95) return 'hold'
      this.phase = 'top'
      return 'down'
    }

    const motion = travel(t, s)
    const current = travel(t, raw)
    const prior = travel(t, prev)
    if (this.phase === 'top') {
      // Require corroboration in the raw input so a single bad detection
      // cannot turn into multiple valid observations through smoothing.
      if (
        now - this.since >= 140 &&
        prior.moving &&
        current.moving &&
        (motion.low || (dt >= 95 && (prior.low || current.low)))
      ) {
        this.phase = 'bottom'
        this.peak = Math.max(motion.depth, current.depth, prior.depth)
        this.peakFlex = Math.max(motion.flex, current.flex, prior.flex)
        this.since = now
        return 'up'
      }
      // Follow the rest of the extension after a count, then adapt slowly at rest.
      if (extended(s) && motion.depth < 0.065 && motion.flex < 9) {
        this.top = blend(t, s, motion.depth < -0.015 ? 0.75 : 0.09)
      }
      return now - this.counted < 450 ? 'counted' : 'down'
    }

    if (now - this.since > 14_000) {
      this.reset()
      return 'ready'
    }
    this.peak = Math.max(this.peak, motion.depth)
    this.peakFlex = Math.max(this.peakFlex, motion.flex)
    // Recover most of this rep's depth and bend. Exact lockout and returning
    // to the very first frame's shoulder position aren't required.
    const limit = Math.max(0.08, Math.min(0.31, this.peak * 0.4))
    // At low frame rates the best extension may already be one frame behind us.
    const usePrior = dt >= 95 && prior.remaining < motion.remaining
    const high = usePrior ? prior : motion
    const recovered =
      high.remaining <= limit &&
      !high.folded &&
      high.flex <= Math.max(7, Math.min(28, this.peakFlex * 0.56))
    const rising = Math.max(current.remaining, prior.remaining) < this.peak * 0.78
    if (now - this.since >= 105 && now - this.counted >= 360 && recovered && rising) {
      this.reps++
      this.phase = 'top'
      this.counted = this.since = now
      this.top = { ...(usePrior ? prev : s) }
      return 'counted'
    }
    return 'up'
  }
}
