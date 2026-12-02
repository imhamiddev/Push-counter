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
    for (let i = 0; i < 3; i++) { t = run(c, 175, 135, 600, t); t = run(c, 135, 175, 600, t); }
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
  it("counts a rep without going all the way down (chest stays off the floor)", () => {
    const c = new PushupCounter(); let t = ready(c, 0);
    t = run(c, 175, 112, 700, t); t = run(c, 112, 175, 700, t);
    expect(c.count).toBe(1);
  });
});

describe("resting between reps", () => {
  const oneRep = () => { const c = new PushupCounter(); let t = ready(c, 0); t = run(c, 175, 90, 700, t); t = run(c, 90, 175, 700, t); return { c, t }; };
  it("does not warn while reps keep coming", () => {
    const { c, t: t0 } = oneRep(); let t = t0;
    for (let i = 0; i < 4; i++) { t = run(c, 175, 90, 700, t); expect(c.idle(t).sec).toBe(0); t = run(c, 90, 175, 700, t); expect(c.idle(t).sec).toBe(0); }
    expect(c.count).toBe(5);
  });
  it("starts a 3-2-1 countdown after a short stillness, then expires", () => {
    const { c, t } = oneRep();
    expect(c.idle(t + 1000).sec).toBe(0);
    expect(c.idle(t + 1600).sec).toBe(3);
    expect(c.idle(t + 2700).sec).toBe(2);
    expect(c.idle(t + 3600).sec).toBe(1);
    expect(c.idle(t + 4600).expired).toBe(true);
  });
  it("keeps counting down when the body leaves the frame", () => {
    const { c, t } = oneRep();
    expect(c.update(Array.from({ length: 33 }, () => ({ x: 0, y: 0, z: 0, visibility: 0 })), t + 500)).toBe("no-body");
    expect(c.idle(t + 4600).expired).toBe(true);
  });
  it("never warns before the first rep", () => {
    const c = new PushupCounter(); const t = ready(c, 0);
    expect(c.idle(t + 10_000)).toEqual({ sec: 0, expired: false });
  });
  it("resume() restarts the timer", () => {
    const { c, t } = oneRep();
    c.resume(t + 3000);
    expect(c.idle(t + 4000).sec).toBe(0);
  });
});
