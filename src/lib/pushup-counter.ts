// Strict front-view push-up counter on top of MediaPipe *world* landmarks (3D, metric).
// A rep counts only if: (1) a straight plank was held first, (2) BOTH elbows went below DOWN
// with the body line kept straight, (3) BOTH elbows came back above UP within a sane time.
export type Pt = { x: number; y: number; z: number; visibility?: number };
export type Feedback = "no-body" | "get-ready" | "bad-form" | "active" | "shallow" | "too-fast";

const DOWN = 100, UP = 155, DIP = 130, LINE_MIN = 155, TILT_MAX = 0.6;
const HOLD_MS = 600, MIN_REP_MS = 500, MAX_REP_MS = 8000, FLASH_MS = 1200;
const REQUIRED = [11, 12, 13, 14, 15, 16, 23, 24, 27, 28];

const mid = (a: Pt, b: Pt): Pt => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, z: (a.z + b.z) / 2 });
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
  formOk = true; // body line straight right now, for the live overlay
  private phase: "up" | "down" = "up";
  private armed = false;
  private armedSince = 0;
  private downAt = 0;
  private badForm = false;
  private dipping = false;
  private hi = 180;
  private lo = 180;
  private seeded = false;
  private flash: Feedback | null = null;
  private flashUntil = 0;

  private reset() { this.phase = "up"; this.armed = false; this.armedSince = 0; this.seeded = false; this.dipping = false; }
  private disarm() { this.armed = false; this.armedSince = 0; this.phase = "up"; this.dipping = false; }
  private say(f: Feedback, now: number) { this.flash = f; this.flashUntil = now + FLASH_MS; }

  update(w: Pt[], now: number): Feedback {
    const f = this.step(w, now);
    return this.flash && now < this.flashUntil && f === "active" ? this.flash : f;
  }

  private step(w: Pt[], now: number): Feedback {
    if (REQUIRED.some((i) => (w[i]?.visibility ?? 0) < 0.5)) { this.reset(); return "no-body"; }

    const eL = angle(w[11], w[13], w[15]), eR = angle(w[12], w[14], w[16]);
    const h = Math.max(eL, eR), l = Math.min(eL, eR);
    if (!this.seeded) { this.hi = h; this.lo = l; this.seeded = true; }
    else { this.hi += (h - this.hi) * 0.5; this.lo += (l - this.lo) * 0.5; }

    this.elbow = Math.round((this.hi + this.lo) / 2);
    const sh = mid(w[11], w[12]), hp = mid(w[23], w[24]), an = mid(w[27], w[28]);
    const len = Math.hypot(sh.x - an.x, sh.y - an.y, sh.z - an.z) || 1;
    const formOk = angle(sh, hp, an) >= LINE_MIN && Math.abs(sh.y - an.y) / len < TILT_MAX;

    this.formOk = formOk;
    if (!this.armed) {
      if (formOk && this.lo > UP) {
        this.armedSince ||= now;
        if (now - this.armedSince >= HOLD_MS) { this.armed = true; this.phase = "up"; }
      } else this.armedSince = 0;
      return this.armed ? "active" : formOk ? "get-ready" : "bad-form";
    }

    if (this.phase === "up") {
      if (!formOk && this.lo > UP) { this.disarm(); return "bad-form"; }
      if (formOk && this.hi < DOWN) { this.phase = "down"; this.downAt = now; this.badForm = false; this.dipping = false; }
      else if (this.hi < DIP) this.dipping = true;
      else if (this.dipping && this.lo > UP) { this.dipping = false; this.say("shallow", now); } // went down, not deep enough
      return "active";
    }

    if (!formOk) this.badForm = true;
    if (now - this.downAt > MAX_REP_MS) { this.disarm(); return "bad-form"; }
    if (this.lo > UP) {
      const dur = now - this.downAt;
      if (!this.badForm && formOk && dur >= MIN_REP_MS) this.count++;
      else if (this.badForm) { this.disarm(); return "bad-form"; }
      else this.say("too-fast", now);
      this.phase = "up";
    }
    return this.badForm ? "bad-form" : "active";
  }
}
