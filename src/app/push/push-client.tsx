"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { PushupCounter, type Feedback } from "@/lib/pushup-counter";
import { ArrowLeft, Check, CircleCheck, OctagonAlert, Play, Ruler, Square, Trophy, TriangleAlert } from "lucide-react";
import { AnimatedCounter } from "@/components/arc/animated-counter/animated-counter";
import { Badge } from "@/components/arc/badge/badge";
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
  shallow: ["warn", "Go a little lower. Your chest does not need to touch the floor."],
  "too-fast": ["warn", "Slow down. Control the movement."],
};
const ICON = { ok: CircleCheck, warn: TriangleAlert, bad: OctagonAlert } as const;
const CHECKS = [
  "Only you should be in the frame. If someone else appears, counting pauses and the screen flashes red.",
  "Do not stop between push-ups. After a short pause a 3-second countdown starts, then the session ends.",
  "Use a well-lit room, without a bright window or lamp behind you.",
  "Hold your arms fully straight for a moment before the first rep.",
  "If the skeleton turns dashed, your shoulders or hands are out of view. Move back a little.",
];
const BONES = [[11, 12], [11, 13], [13, 15], [12, 14], [14, 16]];
const JOINTS = [0, 11, 12, 13, 14, 15, 16];
type Phase = "idle" | "loading" | "countdown" | "counting" | "saving" | "done";
type Summary = { isBest: boolean; best: number; today: number; yesterday: number };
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
  const [cd, setCd] = useState(0);
  const [alert, setAlert] = useState<"multi" | "idle" | null>(null);
  const [idleSec, setIdleSec] = useState(0);
  const [endedEarly, setEndedEarly] = useState(false);
  const [denied, setDenied] = useState(false);
  const [summary, setSummary] = useState<Summary | null>(null);
  const audio = useRef<AudioContext | null>(null);
  const alive = useRef(true);

  useEffect(() => { alive.current = true; return () => { alive.current = false; stop.current(); }; }, []);

  // Leaving mid-session: warn on close/refresh and on the browser back button.
  useEffect(() => {
    if (phase !== "counting") return;
    const warn = (e: BeforeUnloadEvent) => { if (counter.current.count > 0) { e.preventDefault(); e.returnValue = ""; } };
    const onPop = () => {
      if (counter.current.count > 0 && !window.confirm(`Leave without saving? Your ${counter.current.count} push-ups will be lost.`)) history.pushState(null, "", location.href);
      else router.replace("/home");
    };
    history.pushState(null, "", location.href);
    window.addEventListener("beforeunload", warn);
    window.addEventListener("popstate", onPop);
    return () => { window.removeEventListener("beforeunload", warn); window.removeEventListener("popstate", onPop); };
  }, [phase, router]);

  function beep(freq: number, ms = 90) {
    const a = audio.current;
    if (!a) return;
    const o = a.createOscillator(), g = a.createGain(), t = a.currentTime;
    o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.18, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + ms / 1000);
    o.connect(g).connect(a.destination);
    o.start(t); o.stop(t + ms / 1000 + 0.02);
  }

  async function start() {
    setError(""); setDenied(false); setPhase("loading");
    try {
      const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      audio.current ??= new AC(); // created inside the tap so the browser allows sound
      await audio.current.resume().catch(() => null);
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
      const make = (delegate: "GPU" | "CPU") => PoseLandmarker.createFromOptions(fileset, { baseOptions: { modelAssetPath: MODEL, delegate }, runningMode: "VIDEO", numPoses: 2 }); // 2 so a second person can be detected and warned about
      const lm = await make("GPU").catch(() => make("CPU"));
      counter.current = new PushupCounter();
      setCount(0);
      let raf = 0;
      stop.current = () => { cancelAnimationFrame(raf); stream.getTracks().forEach((x) => x.stop()); lm.close(); lock?.release(); };
      setPhase("countdown");
      for (const n of [3, 2, 1]) {
        if (!alive.current) return;
        setCd(n); beep(n === 1 ? 880 : 660, 120);
        await new Promise((r) => setTimeout(r, 1000));
      }
      if (!alive.current) return;
      setCd(0);
      let last = 0, lastVT = -1, prev = 0, many = 0, one = 0, multi = false, lastSec = 0, ended = false;
      const loop = (t: number) => {
        raf = requestAnimationFrame(loop);
        if (t - last < 66 || v.readyState < 2 || v.currentTime === lastVT) return; // about 15 fps
        last = t; lastVT = v.currentTime;
        if (ended) return;
        const r = lm.detectForVideo(v, t), w = r.worldLandmarks[0];
        // Exactly one person: after 3 frames with a second person counting pauses and the screen warns; 5 clean frames clear it.
        if (r.landmarks.length > 1) { many++; one = 0; } else { one++; many = 0; }
        if (!multi && many >= 3) { multi = true; setAlert("multi"); navigator.vibrate?.([120, 60, 120]); beep(220, 220); }
        else if (multi && one >= 5) { multi = false; setAlert(null); counter.current.resume(t); }
        const f = !multi && w ? counter.current.update(w, t) : multi ? "active" : "no-body";
        if (!multi) {
          const idle = counter.current.idle(t);
          if (idle.expired) { ended = true; finish(true); return; }
          if (idle.sec !== lastSec) { lastSec = idle.sec; setIdleSec(idle.sec); setAlert(idle.sec > 0 ? "idle" : null); if (idle.sec > 0) { navigator.vibrate?.(30); beep(520, 90); } }
        }
        setFb(f); setElbow(counter.current.elbow);
        if (counter.current.count > prev) { navigator.vibrate?.(40); beep(990, 70); }
        prev = counter.current.count;
        setCount(counter.current.count);
        if (canvas.current) draw(canvas.current, v, r.landmarks[0], !!w && counter.current.formOk && f !== "no-body");
      };
      startedAt.current = performance.now();
      raf = requestAnimationFrame(loop);
      setPhase("counting");
    } catch (e) {
      stop.current();
      const name = (e as DOMException)?.name;
      setDenied(name === "NotAllowedError" || name === "SecurityError");
      setError("Could not open the camera or load the pose model. Check that camera access is allowed, then try again.");
      setPhase("idle");
    }
  }

  async function finish(idleEnd = false) {
    stop.current();
    setAlert(null); setEndedEarly(idleEnd);
    const n = counter.current.count;
    if (n === 0) { setPhase("idle"); return; }
    setPhase("saving");
    const r = await fetch("/api/sessions", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ count: n, durationSec: Math.max(1, Math.round((performance.now() - startedAt.current) / 1000)) }),
    }).catch(() => null);
    if (r?.ok) { setSummary(await r.json().catch(() => null)); setPhase("done"); } else { setError("Saving your result failed. Tap Finish Session to try again."); setPhase("counting"); }
  }

  if (phase === "done") return (
    <main id="main" className={styles.done}>
      <div className={styles.doneCard}>
        <span className={styles.trophy}><Trophy size={20} strokeWidth={1.75} aria-hidden="true" /></span>
        <p className={styles.eyebrow}>Session saved</p>
        <p className={styles.doneNum}><AnimatedCounter value={count} /></p>
        <h1 className={styles.doneTitle}>{count === 1 ? "Push-up logged" : "Push-ups logged"}</h1>
        <p className={styles.sub}>{endedEarly ? "The session ended because you stopped for too long. Resting between push-ups is not allowed, but your reps are saved." : "Your result is on the leaderboard."}</p>
        {summary && (
          <div className={styles.doneStats}>
            {summary.isBest && <Badge tone="neutral" size="sm" pill><Trophy size={12} strokeWidth={1.75} aria-hidden="true" />Personal best</Badge>}
            <dl>
              <div><dt>Today</dt><dd>{num(summary.today)}</dd></div>
              <div><dt>Yesterday</dt><dd>{num(summary.yesterday)}</dd></div>
              <div><dt>Best set</dt><dd>{num(summary.best)}</dd></div>
            </dl>
            <p className={styles.sub}>{summary.yesterday === 0 ? "First day on record. Come back tomorrow to beat today." : summary.today > summary.yesterday ? `${num(summary.today - summary.yesterday)} ahead of yesterday.` : summary.today === summary.yesterday ? "Level with yesterday." : `${num(summary.yesterday - summary.today)} more to match yesterday.`}</p>
          </div>
        )}
        <div className={styles.doneActions}>
          <Button size="lg" onClick={() => router.replace("/home")}>Back To Home</Button>
          <Button size="lg" variant="secondary" onClick={() => { setCount(0); setSummary(null); setPhase("idle"); }}>Go Again</Button>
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
            {denied ? (
              <section className={styles.denied} role="alert">
                <h2 className={styles.stepTitle}><OctagonAlert size={16} strokeWidth={1.75} aria-hidden="true" />Camera access is blocked</h2>
                <ol>
                  <li>Tap the lock or camera icon next to the address bar and set Camera to Allow.</li>
                  <li>On iPhone: Settings, Safari, Camera, then choose Ask or Allow.</li>
                  <li>Reload this page and tap Start Counting again.</li>
                </ol>
              </section>
            ) : error && <p className={styles.alert} role="alert"><OctagonAlert size={16} strokeWidth={1.75} aria-hidden="true" />{error}</p>}
          </main>
          <div className={styles.startbar}><Button size="lg" onClick={start}><Play size={16} strokeWidth={1.75} aria-hidden="true" />Got It, Start Counting</Button></div>
        </div>
      )}
      <div className={styles.live} style={{ display: showLive ? undefined : "none" }}>
        <div className={styles.view} data-alert={alert ?? undefined}>
          <video ref={video} playsInline muted />
          <canvas ref={canvas} />
          <div className={styles.hudTop}>
            <div className={styles.count} key={count} aria-live="polite" aria-label={`${count} push-ups`}>{num(count)}</div>
            <span className={styles.chip}><Ruler size={16} strokeWidth={1.75} aria-hidden="true" />Elbow angle {num(elbow)}°</span>
            <div className={styles.banner} data-tone={tone} role="status"><ToneIcon size={16} strokeWidth={1.75} aria-hidden="true" />{text}</div>
            {error && <div className={styles.banner} data-tone="bad" role="alert"><OctagonAlert size={16} strokeWidth={1.75} aria-hidden="true" />{error}</div>}
          </div>
          {phase === "loading" && <div className={styles.veil} role="status">Getting the camera and pose model ready…</div>}
          {phase === "countdown" && (
            <div className={styles.countdown} role="status" aria-live="assertive">
              <div className={styles.frame} aria-hidden="true" />
              <p className={styles.cdNum} key={cd}>{cd}</p>
              <p className={styles.cdHint}>Get in position. Keep your head, shoulders and hands inside the frame.</p>
            </div>
          )}
          {phase === "counting" && alert && (
            <div className={styles.alertOverlay} data-kind={alert} role="alert" aria-live="assertive">
              {alert === "multi" ? (
                <>
                  <p className={styles.alertTitle}>Only one person allowed</p>
                  <p className={styles.alertSub}>Counting is paused. Ask everyone else to step out of the frame.</p>
                </>
              ) : (
                <>
                  <p className={styles.alertNum} key={idleSec}>{idleSec}</p>
                  <p className={styles.alertTitle}>Keep going</p>
                  <p className={styles.alertSub}>Stopping between push-ups counts as resting. Start now or the session ends.</p>
                </>
              )}
            </div>
          )}
          <div className={styles.hudBot}>
            <Button size="lg" variant="secondary" disabled={phase === "saving" || phase === "loading" || phase === "countdown"} loading={phase === "saving"} onClick={() => finish()}><Square size={16} strokeWidth={1.75} fill="currentColor" aria-hidden="true" />Finish Session</Button>
          </div>
        </div>
      </div>
    </>
  );
}
