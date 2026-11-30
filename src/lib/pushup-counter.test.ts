import { describe, expect, it } from "vitest";
import { PushupCounter, type Pt } from "./pushup-counter";

// Synthetic arms only (legs deliberately not visible): elbow angle = theta.
function pose(theta: number): Pt[] {
  const p: Pt[] = Array.from({ length: 33 }, () => ({ x: 0, y: 0, z: 0, visibility: 0 }));
  const t = (theta * Math.PI) / 180;
  for (const [sh, el, wr, side] of [[11, 13, 15, -1], [12, 14, 16, 1]] as const) {
    p[sh] = { x: side * 0.2, y: 0, z: -0.45, visibility: 1 };
    p[el] = { x: side * 0.2, y: 0.3, z: -0.45, visibility: 1 };
    p[wr] = { x: p[el].x + 0.3 * Math.sin(t), y: p[el].y - 0.3 * Math.cos(t), z: -0.45, visibility: 1 };
  }
  return p;
}
function run(c: PushupCounter, from: number, to: number, ms: number, t0: number) {
  const steps = Math.max(1, Math.round(ms / 33));
  for (let i = 1; i <= steps; i++) c.update(pose(from + ((to - from) * i) / steps), t0 + (ms * i) / steps);
  return t0 + ms;
}
const ready = (c: PushupCounter, t: number) => run(c, 175, 175, 500, t);

describe("PushupCounter", () => {
  it("counts reps with only the arms visible", () => {
    const c = new PushupCounter(); let t = ready(c, 0);
    for (let i = 0; i < 3; i++) { t = run(c, 175, 80, 700, t); t = run(c, 80, 175, 700, t); }
    expect(c.count).toBe(3);
  });
  it("ignores shallow dips", () => {
    const c = new PushupCounter(); let t = ready(c, 0);
    for (let i = 0; i < 3; i++) { t = run(c, 175, 125, 600, t); t = run(c, 125, 175, 600, t); }
    expect(c.count).toBe(0);
  });
  it("ignores reps that are too fast", () => {
    const c = new PushupCounter(); let t = ready(c, 0);
    t = run(c, 175, 80, 100, t); t = run(c, 80, 175, 100, t);
    expect(c.count).toBe(0);
  });
  it("needs straight arms before the first rep", () => {
    const c = new PushupCounter(); let t = run(c, 120, 80, 700, 0); t = run(c, 80, 120, 700, t);
    expect(c.count).toBe(0);
  });
  it("reports no-body when arms are not visible", () => {
    const c = new PushupCounter();
    expect(c.update(Array.from({ length: 33 }, () => ({ x: 0, y: 0, z: 0, visibility: 0 })), 0)).toBe("no-body");
  });
});
