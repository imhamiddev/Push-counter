import { Counter, measure, lighting, type Hint, type Point } from './motion.ts'

export async function makeTracker() {
  const { FilesetResolver, PoseLandmarker } = await import('@mediapipe/tasks-vision')
  const files = await FilesetResolver.forVisionTasks('/vision')
  return PoseLandmarker.createFromOptions(files, {
    baseOptions: { modelAssetPath: '/vision/pose.task', delegate: 'CPU' },
    runningMode: 'VIDEO',
    numPoses: 1,
    minPoseDetectionConfidence: 0.45,
    minTrackingConfidence: 0.45,
    minPosePresenceConfidence: 0.45,
  })
}

function skeleton(ctx: CanvasRenderingContext2D, p: Point[], cue: Hint) {
  const { width: w, height: h } = ctx.canvas
  ctx.clearRect(0, 0, w, h)
  const valid = (i: number) => p[i] && (p[i].visibility ?? 1) > 0.38
  const ready = cue === 'down' || cue === 'counted'
  ctx.strokeStyle = ready ? '#91efca' : cue === 'up' ? '#9cc2ff' : '#ffcd87'
  ctx.lineWidth = Math.max(2, w / 240)
  ctx.lineCap = 'round'
  ctx.beginPath()
  for (const [a, b] of [
    [11, 12],
    [11, 13],
    [13, 15],
    [12, 14],
    [14, 16],
  ]) {
    if (!valid(a) || !valid(b)) continue
    ctx.moveTo(p[a].x * w, p[a].y * h)
    ctx.lineTo(p[b].x * w, p[b].y * h)
  }
  ctx.stroke()
  ctx.beginPath()
  ctx.fillStyle = 'white'
  for (let i = 11; i <= 16; i++)
    if (valid(i)) {
      ctx.moveTo(p[i].x * w + ctx.lineWidth * 1.65, p[i].y * h)
      ctx.arc(p[i].x * w, p[i].y * h, ctx.lineWidth * 1.65, 0, Math.PI * 2)
    }
  ctx.fill()
}

export function track(
  video: HTMLVideoElement,
  overlay: HTMLCanvasElement,
  model: Awaited<ReturnType<typeof makeTracker>>,
  counter: Counter,
  mirror: boolean,
  showJoints: boolean,
  onFrame: (hint: Hint, advice?: Hint) => void,
  onFailure: () => void,
  startAt = 0,
) {
  const meter = document.createElement('canvas')
  meter.width = 32
  meter.height = 24
  const light = meter.getContext('2d', { willReadFrequently: true })!
  const ctx = overlay.getContext('2d')!
  let id = 0,
    last = -Infinity,
    lastLight = -Infinity,
    warning: Hint | null = null,
    time = -1,
    pending: Hint = 'empty',
    since = 0
  function loop(now: number) {
    id = requestAnimationFrame(loop)
    if (now < startAt) return
    if (video.readyState < 2 || video.currentTime === time || now - last < 55) return
    time = video.currentTime
    last = now
    try {
      const w = video.videoWidth,
        h = video.videoHeight
      if (overlay.width !== w || overlay.height !== h) {
        overlay.width = w
        overlay.height = h
      }
      // Read pixels for lighting less often, without slowing pose sampling.
      if (now - lastLight >= 250) {
        light.drawImage(video, 0, 0, 32, 24)
        warning = lighting(light.getImageData(0, 0, 32, 24).data, 32, 24)
        lastLight = now
      }
      const result = model.detectForVideo(video, now)
      const p = result.landmarks[0] ?? []
      const frame = measure(p, result.worldLandmarks[0] ?? [], w / h, mirror)
      const cue = counter.update(frame.sample, now)
      if (showJoints) skeleton(ctx, p, cue)
      // Framing and light are advisory when we have usable motion. Never
      // obscure the turn or a confirmed rep with a lower priority message.
      const hint =
        cue === 'up' || cue === 'counted' || cue === 'steady' ? cue : (warning ?? frame.hint ?? cue)
      if (pending !== hint) {
        pending = hint
        since = now
      }
      // Avoid flashing framing advice on individual low-confidence frames.
      if (cue === 'down') {
        onFrame(cue, hint !== cue && now - since > 240 ? hint : undefined)
      } else if (now - since > 240 || ['up', 'counted', 'hold'].includes(hint)) {
        onFrame(hint)
      }
    } catch {
      cancelAnimationFrame(id)
      onFailure()
    }
  }
  id = requestAnimationFrame(loop)
  return () => cancelAnimationFrame(id)
}
