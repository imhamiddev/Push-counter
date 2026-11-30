"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { PushupCounter, type Feedback } from "@/lib/pushup-counter";
import { ArrowLeft, Check, CircleCheck, OctagonAlert, Play, Ruler, Square, Trophy, TriangleAlert } from "lucide-react";
import { Button } from "@/components/arc/button/button";
import { Logo } from "@/components/site/brand";
import { BodyLineFig, HandsFig, PhoneSetupFig } from "@/components/site/figures";
import { num } from "@/lib/time";
import styles from "./push.module.css";

const WASM = "/mediapipe/wasm"; // self-hosted, see scripts/prepare-assets.mjs
const MODEL = "/models/pose_landmarker_full.task"; // self-hosted
type Tone = "ok" | "warn" | "bad";
const HINT: Record<Feedback, [Tone, string]> = {
  "no-body": ["bad", "I can't see your shoulders and hands. Move back a little."],
  "get-ready": ["warn", "Straighten your arms to start counting."],
  "bad-form": ["bad", "Keep your body straight. Don't let your back sag or hips rise."],
  active: ["ok", "Good. Keep going."],
  shallow: ["warn", "Go lower. Bend your elbows more."],
  "too-fast": ["warn", "Slow down. Control the movement."],
};
const ICON = { ok: CircleCheck, warn: TriangleAlert, bad: OctagonAlert } as const;
const CHECKS = [
  "Use a well-lit room, without a bright window or lamp behind you.",
  "Hold your arms fully straight for a moment before the first rep.",
  "If the skeleton turns dashed, your shoulders or hands are out of view. Move back a little.",
];
const BONES = [[11, 12], [11, 13], [13, 15], [12, 14], [14, 16]];
const JOINTS = [0, 11, 12, 13, 14, 15, 16];
type Phase = "idle" | "loading" | "counting" | "saving" | "done";
type LM = { x: number; y: number };

// Arc palette, drawn on the camera frame. Good form = solid line, lost or bad form = dashed line.
const INK = "#262931", PAPER = "#f8f7f5", WHITE = "#ffffff";

function draw(cv: HTMLCanvasElement, v: HTMLVideoElement, pts: LM[] | undefined, ok: boolean) {
  const dpr = window.devicePixelRatio || 1, cw = cv.clientWidth, ch = cv.clientHeight;
  if (cv.width !== cw * dpr || cv.height !== ch * dpr) { cv.width = cw * dpr; cv.height = ch * dpr; }
  const g = cv.getContext("2d")!;
  g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, cw, ch);
  if (!pts || !v.videoWidth) return;
  const s = Math.min(cw / v.videoWidth, ch / v.videoHeight); // contain: show the whole frame, no crop
  const ox = (cw - v.videoWidth * s) / 2, oy = (ch - v.videoHeight * s) / 2;
  const P = (i: number) => [cw - (ox + pts[i].x * v.videoWidth * s), oy + pts[i].y * v.videoHeight * s]; // mirrored like the video
  g.lineCap = "round";
  const stroke = (width: number, color: string, dash: number[]) => {
    g.lineWidth = width; g.strokeStyle = color; g.setLineDash(dash);
    for (const [a, b] of BONES) { const [x1, y1] = P(a), [x2, y2] = P(b); g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); }
  };
  stroke(9, "rgba(38,41,49,.55)", []); // dark under-stroke keeps the line readable on any background
  stroke(4, PAPER, ok ? [] : [10, 10]);
  g.setLineDash([]);
  for (const i of JOINTS) {
    const [x, y] = P(i), big = i === 13 || i === 14 || i === 15 || i === 16;
    g.beginPath(); g.arc(x, y, big ? 9 : 6, 0, 7); g.fillStyle = ok ? WHITE : INK; g.fill(); g.lineWidth = 3; g.strokeStyle = ok ? INK : PAPER; g.stroke();
  }
}

export default function PushClient() {
  const router = useRouter();
  const video = useRef<HTMLVideoElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const stop = useRef<() => void>(() => {});
  const counter = useRef(new PushupCounter());
  const startedAt = useRef(0);
  const [phase, setPhase] = useState<Phase>("idle");
  const [count, setCount] = useState(0);
  const [fb, setFb] = useState<Feedback>("no-body");
  const [elbow, setElbow] = useState(180);
  const [error, setError] = useState("");

  useEffect(() => () => stop.current(), []);

  async function start() {
    setError(""); setPhase("loading");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user", width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false });
      const v = video.current!;
      const track = stream.getVideoTracks()[0];
      const zoomCap = (track?.getCapabilities?.() as { zoom?: { min: number } } | undefined)?.zoom;
      if (zoomCap) await track.applyConstraints({ advanced: [{ zoom: zoomCap.min } as MediaTrackConstraintSet] }).catch(() => null); // widest view
      v.srcObject = stream;
      await v.play();
      const lock = await (navigator as Navigator & { wakeLock?: { request(t: "screen"): Promise<{ release(): void }> } }).wakeLock?.request("screen").catch(() => null);
      const { FilesetResolver, PoseLandmarker } = await import("@mediapipe/tasks-vision");
      const fileset = await FilesetResolver.forVisionTasks(WASM);
      const make = (delegate: "GPU" | "CPU") => PoseLandmarker.createFromOptions(fileset, { baseOptions: { modelAssetPath: MODEL, delegate }, runningMode: "VIDEO", numPoses: 1 });
      const lm = await make("GPU").catch(() => make("CPU"));
      counter.current = new PushupCounter();
      setCount(0);
      let raf = 0, last = 0, lastVT = -1, prev = 0;
      const loop = (t: number) => {
        raf = requestAnimationFrame(loop);
        if (t - last < 66 || v.readyState < 2 || v.currentTime === lastVT) return; // about 15 fps
        last = t; lastVT = v.currentTime;
        const r = lm.detectForVideo(v, t), w = r.worldLandmarks[0];
        const f = w ? counter.current.update(w, t) : "no-body";
        setFb(f); setElbow(counter.current.elbow);
        if (counter.current.count > prev) navigator.vibrate?.(40);
        prev = counter.current.count;
        setCount(counter.current.count);
        if (canvas.current) draw(canvas.current, v, r.landmarks[0], !!w && counter.current.formOk && f !== "no-body");
      };
      stop.current = () => { cancelAnimationFrame(raf); stream.getTracks().forEach((x) => x.stop()); lm.close(); lock?.release(); };
      startedAt.current = performance.now();
      raf = requestAnimationFrame(loop);
      setPhase("counting");
    } catch {
      stop.current();
      setError("Could not open the camera or load the pose model. Check that camera access is allowed, then try again.");
      setPhase("idle");
    }
  }

  async function finish() {
    stop.current();
    const n = counter.current.count;
    if (n === 0) { setPhase("idle"); return; }
    setPhase("saving");
    const r = await fetch("/api/sessions", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ count: n, durationSec: Math.max(1, Math.round((performance.now() - startedAt.current) / 1000)) }),
    }).catch(() => null);
    if (r?.ok) setPhase("done"); else { setError("Saving your result failed. Tap Finish Session to try again."); setPhase("counting"); }
  }

  if (phase === "done") return (
    <main id="main" className={styles.done}>
      <div className={styles.doneCard}>
        <span className={styles.trophy}><Trophy size={20} strokeWidth={1.75} aria-hidden="true" /></span>
        <p className={styles.eyebrow}>Session saved</p>
        <p className={styles.doneNum}>{num(count)}</p>
        <h1 className={styles.doneTitle}>{count === 1 ? "Push-up logged" : "Push-ups logged"}</h1>
        <p className={styles.sub}>Your result is on the leaderboard.</p>
        <div className={styles.doneActions}>
          <Button size="lg" onClick={() => router.replace("/home")}>Back To Home</Button>
          <Button size="lg" variant="secondary" onClick={() => { setCount(0); setPhase("idle"); }}>Go Again</Button>
        </div>
      </div>
    </main>
  );

  const showLive = phase !== "idle";
  const [tone, text] = HINT[fb];
  const ToneIcon = ICON[tone];
  return (
    <>
      {!showLive && (
        <div className={styles.guide}>
          <header className={`page ${styles.top}`}>
            <Logo href="/home" />
            <Link className={styles.back} href="/home"><ArrowLeft size={16} strokeWidth={1.75} aria-hidden="true" />Back</Link>
          </header>
          <main id="main" className={`page ${styles.body}`}>
            <div className={styles.intro}>
              <h1 className={styles.h1}>Set Up Before You Start</h1>
              <p className={styles.sub}>Do these three things and the camera will see your head, shoulders and hands, so every clean rep is counted.</p>
            </div>
            <ol className={styles.steps}>
              {[
                [<PhoneSetupFig key="a" />, "Put The Phone On The Floor", "Stand it upright in front of your head, about one meter away. Your head, shoulders and hands must be in frame. Your legs don't need to be."],
                [<HandsFig key="b" />, "Hands Under Shoulders", "Palms flat and shoulder-width apart, fingers pointing forward, wrists directly under your shoulders."],
                [<BodyLineFig key="c" />, "All The Way Down, All The Way Up", "Bend your elbows well past 90 degrees on every rep, and fully straighten your arms at the top."],
              ].map(([fig, title, desc], i) => (
                <li key={title as string} className={styles.step}>
                  <div className={styles.fig}>{fig}</div>
                  <div className={styles.stepText}>
                    <span className={styles.caption}>Step {i + 1}</span>
                    <h2 className={styles.stepTitle}>{title}</h2>
                    <p className={styles.stepDesc}>{desc}</p>
                  </div>
                </li>
              ))}
            </ol>
            <ul className={styles.checks} aria-label="Quick checks">{CHECKS.map((c) => <li key={c}><Check size={16} strokeWidth={1.75} aria-hidden="true" />{c}</li>)}</ul>
            {error && <p className={styles.alert} role="alert"><OctagonAlert size={16} strokeWidth={1.75} aria-hidden="true" />{error}</p>}
          </main>
          <div className={styles.startbar}><Button size="lg" onClick={start}><Play size={16} strokeWidth={1.75} aria-hidden="true" />Got It, Start Counting</Button></div>
        </div>
      )}
      <div className={styles.live} style={{ display: showLive ? undefined : "none" }}>
        <div className={styles.view}>
          <video ref={video} playsInline muted />
          <canvas ref={canvas} />
          <div className={styles.hudTop}>
            <div className={styles.count} key={count} aria-live="polite" aria-label={`${count} push-ups`}>{num(count)}</div>
            <span className={styles.chip}><Ruler size={16} strokeWidth={1.75} aria-hidden="true" />Elbow angle {num(elbow)}°</span>
            <div className={styles.banner} data-tone={tone} role="status"><ToneIcon size={16} strokeWidth={1.75} aria-hidden="true" />{text}</div>
            {error && <div className={styles.banner} data-tone="bad" role="alert"><OctagonAlert size={16} strokeWidth={1.75} aria-hidden="true" />{error}</div>}
          </div>
          {phase === "loading" && <div className={styles.veil} role="status">Getting the camera and pose model ready…</div>}
          <div className={styles.hudBot}>
            <Button size="lg" variant="secondary" disabled={phase === "saving" || phase === "loading"} loading={phase === "saving"} onClick={finish}><Square size={16} strokeWidth={1.75} fill="currentColor" aria-hidden="true" />Finish Session</Button>
          </div>
        </div>
      </div>
    </>
  );
}
