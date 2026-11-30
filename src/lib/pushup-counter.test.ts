import { describe, expect, it } from "vitest";
import { PushupCounter, type Pt } from "./pushup-counter";

// Synthetic plank seen head-on: body along z, arms in the x-y plane, elbow angle = theta.
function pose(theta: number, tiltY = 0): Pt[] {
  const p: Pt[] = Array.from({ length: 33 }, () => ({ x: 0, y: 0, z: 0, visibility: 1 }));
  const t = (theta * Math.PI) / 180;
  for (const [sh, el, wr, side] of [[11, 13, 15, -1], [12, 14, 16, 1]] as const) {
    p[sh] = { x: side * 0.2, y: -tiltY, z: -0.45, visibility: 1 };
    p[el] = { x: side * 0.2, y: -tiltY + 0.3, z: -0.45, visibility: 1 };
    p[wr] = { x: p[el].x + 0.3 * Math.sin(t), y: p[el].y - 0.3 * Math.cos(t), z: -0.45, visibility: 1 };
  }
  for (const [h, a, side] of [[23, 27, -1], [24, 28, 1]] as const) {
    p[h] = { x: side * 0.1, y: 0, z: 0, visibility: 1 };
    p[a] = { x: side * 0.1, y: tiltY, z: 0.9, visibility: 1 };
  }
  return p;
}

function run(c: PushupCounter, from: number, to: number, ms: number, t0: number, tilt = 0) {
  const steps = Math.max(1, Math.round(ms / 33));
  for (let i = 1; i <= steps; i++) c.update(pose(from + ((to - from) * i) / steps, tilt), t0 + (ms * i) / steps);
  return t0 + ms;
}
const plank = (c: PushupCounter, t: number, tilt = 0) => run(c, 175, 175, 900, t, tilt);

describe("PushupCounter", () => {
  it("counts full reps after holding a plank", () => {
    const c = new PushupCounter(); let t = plank(c, 0);
    for (let i = 0; i < 3; i++) { t = run(c, 175, 80, 700, t); t = run(c, 80, 175, 700, t); }
    expect(c.count).toBe(3);
  });
  it("ignores shallow dips and reports them", () => {
    const c = new PushupCounter(); let t = plank(c, 0);
    for (let i = 0; i < 3; i++) { t = run(c, 175, 125, 600, t); t = run(c, 125, 175, 600, t); }
    expect(c.count).toBe(0);
  });
  it("ignores reps that are too fast", () => {
    const c = new PushupCounter(); let t = plank(c, 0);
    t = run(c, 175, 80, 150, t); t = run(c, 80, 175, 150, t);
    expect(c.count).toBe(0);
  });
  it("ignores arm movement when the body is not a horizontal plank", () => {
    const c = new PushupCounter(); let t = run(c, 175, 175, 900, 0, 0.9); // standing: big y difference
    for (let i = 0; i < 3; i++) { t = run(c, 175, 80, 700, t, 0.9); t = run(c, 80, 175, 700, t, 0.9); }
    expect(c.count).toBe(0);
  });
  it("needs the plank hold before the first rep", () => {
    const c = new PushupCounter(); let t = run(c, 175, 80, 700, 0); t = run(c, 80, 175, 700, t);
    expect(c.count).toBe(0);
  });
});
