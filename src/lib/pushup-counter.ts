// Push-up counter on top of MediaPipe *world* landmarks (3D, metric).
// Works from the front (phone on the floor facing you): only the arms are needed
// (shoulder -> elbow -> wrist), hips/legs may be out of frame. A rep = elbows bend below DOWN
// then extend back above UP, with a sane duration. Elbow angle is measured in 3D so it
// still works when the arms are foreshortened toward the camera.
export type Pt = { x: number; y: number; z: number; visibility?: number };
export type Feedback = "no-body" | "get-ready" | "bad-form" | "active" | "shallow" | "too-fast";

// DOWN is relaxed on purpose: the chest does not have to reach the floor, a clear elbow bend is enough.
const DOWN = 125, UP = 148, DIP = 142, VIS = 0.3;
// Resting between reps is not allowed: after IDLE_START_MS without a real movement (more than MOVE_DEG of elbow change)
// a IDLE_COUNT_MS countdown starts, then the session ends.
const IDLE_START_MS = 1500, IDLE_COUNT_MS = 3000, MOVE_DEG = 10;
const ARM_MS = 250, MIN_REP_MS = 350, MAX_REP_MS = 10000, FLASH_MS = 1200;
const ARMS = [[11, 13, 15], [12, 14, 16]] as const;

function angle(a: Pt, b: Pt, c: Pt) {
  const u = [a.x - b.x, a.y - b.y, a.z - b.z], v = [c.x - b.x, c.y - b.y, c.z - b.z];
  const n = Math.hypot(...u) * Math.hypot(...v);
  if (!n) return 180;
  const d = (u[0] * v[0] + u[1] * v[1] + u[2] * v[2]) / n;
  return (Math.acos(Math.max(-1, Math.min(1, d))) * 180) / Math.PI;
}

export class PushupCounter {
  count = 0;
  elbow = 180; // smoothed elbow angle, for the live overlay
  formOk = true; // kept for the overlay colour: true while the arms are tracked
  private phase: "up" | "down" = "up";
  private armed = false;
  private armedSince = 0;
  private downAt = 0;
  private minInRep = 180;
  private smooth = 0;
  private seeded = false;
  private flash: Feedback | null = null;
  private flashUntil = 0;
  private anchor = 180;
  private anchorAt = 0;

  private reset() { this.armed = false; this.armedSince = 0; this.phase = "up"; this.seeded = false; this.minInRep = 180; }
  private touch(e: number, now: number) {
    if (!this.anchorAt || Math.abs(e - this.anchor) > MOVE_DEG) { this.anchor = e; this.anchorAt = now; }
  }
  /** Call every frame, also when nobody is visible. sec is the 3-2-1 countdown (0 = no warning), expired ends the session. */
  idle(now: number): { sec: number; expired: boolean } {
    if (this.count < 1 || !this.anchorAt) return { sec: 0, expired: false };
    const left = IDLE_START_MS + IDLE_COUNT_MS - (now - this.anchorAt);
    if (left > IDLE_COUNT_MS) return { sec: 0, expired: false };
    return { sec: Math.max(0, Math.ceil(left / 1000)), expired: left <= 0 };
  }
  /** Restart the stillness timer, e.g. after counting was paused because of a second person. */
  resume(now: number) { this.anchorAt = now; }
  private say(f: Feedback, now: number) { this.flash = f; this.flashUntil = now + FLASH_MS; }

  update(w: Pt[], now: number): Feedback {
    const f = this.step(w, now);
    return this.flash && now < this.flashUntil && f === "active" ? this.flash : f;
  }

  private step(w: Pt[], now: number): Feedback {
    const angles: number[] = [];
    for (const [s, e, r] of ARMS) {
      if ([s, e, r].every((i) => (w[i]?.visibility ?? 0) >= VIS)) angles.push(angle(w[s], w[e], w[r]));
    }
    if (!angles.length) { this.reset(); this.formOk = false; return "no-body"; }
    this.formOk = true;

    const a = angles.reduce((x, y) => x + y, 0) / angles.length;
    if (!this.seeded) { this.smooth = a; this.seeded = true; } else this.smooth += (a - this.smooth) * 0.5;
    const e = this.smooth;
    this.elbow = Math.round(e);
    this.touch(e, now);

    if (!this.armed) {
      if (e > UP) {
        this.armedSince ||= now;
        if (now - this.armedSince >= ARM_MS) { this.armed = true; this.phase = "up"; this.minInRep = 180; }
      } else this.armedSince = 0;
      return this.armed ? "active" : "get-ready";
    }

    if (this.phase === "up") {
      this.minInRep = Math.min(this.minInRep, e);
      if (e < DOWN) { this.phase = "down"; this.downAt = now; }
      else if (e > UP) {
        if (this.minInRep < DIP) this.say("shallow", now); // went down, but not deep enough
        this.minInRep = 180;
      }
      return "active";
    }

    this.minInRep = Math.min(this.minInRep, e);
    if (now - this.downAt > MAX_REP_MS) { this.reset(); return "get-ready"; }
    if (e > UP) {
      if (now - this.downAt >= MIN_REP_MS) { this.count++; this.anchorAt = now; } else this.say("too-fast", now);
      this.phase = "up"; this.minInRep = 180;
    }
    return "active";
  }
}
