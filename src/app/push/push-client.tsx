"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { PushupCounter, type Feedback } from "@/lib/pushup-counter";
import { ChevronRight, CircleCheck, OctagonAlert, Play, Ruler, Square, Trophy, TriangleAlert, Check } from "lucide-react";
import { BodyLineFig, HandsFig, PhoneSetupFig } from "../figures";
import "./push.css";

const WASM = "/mediapipe/wasm"; // self-hosted, see scripts/prepare-assets.mjs
const MODEL = "/models/pose_landmarker_full.task"; // self-hosted
type Tone = "ok" | "warn" | "bad";
const HINT: Record<Feedback, [Tone, string]> = {
  "no-body": ["bad", "کل بدنت دیده نمی‌شود؛ کمی عقب‌تر برو"],
  "get-ready": ["warn", "حالت پلانک بگیر و چند لحظه ثابت بمان"],
  "bad-form": ["bad", "بدنت را صاف نگه دار؛ کمر نیفتد، باسن بالا نرود"],
  active: ["ok", "عالی؛ ادامه بده"],
  shallow: ["warn", "پایین‌تر برو؛ آرنج‌ها باید زیر ۱۰۰ درجه بروند"],
  "too-fast": ["warn", "آهسته‌تر؛ حرکت را کنترل‌شده انجام بده"],
};
const ICON = { ok: CircleCheck, warn: TriangleAlert, bad: OctagonAlert } as const;
const CHECKS = ["نور اتاق کافی باشد و پشت سرت نور شدید نباشد.", "پلانک را چند لحظه ثابت نگه دار تا شمارش شروع شود.", "اگر خط‌های بدن قرمز شد، فرم بدنت را اصلاح کن."];
const BONES = [[11, 12], [11, 13], [13, 15], [12, 14], [14, 16], [11, 23], [12, 24], [23, 24], [23, 25], [25, 27], [24, 26], [26, 28]];
const JOINTS = [0, 11, 12, 13, 14, 15, 16, 23, 24, 25, 26, 27, 28];
type Phase = "idle" | "loading" | "counting" | "saving" | "done";
type LM = { x: number; y: number };

function draw(cv: HTMLCanvasElement, v: HTMLVideoElement, pts: LM[] | undefined, ok: boolean) {
  const dpr = window.devicePixelRatio || 1, cw = cv.clientWidth, ch = cv.clientHeight;
  if (cv.width !== cw * dpr || cv.height !== ch * dpr) { cv.width = cw * dpr; cv.height = ch * dpr; }
  const g = cv.getContext("2d")!;
  g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, cw, ch);
  if (!pts || !v.videoWidth) return;
  const s = Math.min(cw / v.videoWidth, ch / v.videoHeight); // contain: show the whole frame, no crop
  const ox = (cw - v.videoWidth * s) / 2, oy = (ch - v.videoHeight * s) / 2;
  const P = (i: number) => [cw - (ox + pts[i].x * v.videoWidth * s), oy + pts[i].y * v.videoHeight * s]; // mirrored like the video
  const col = ok ? "#2EE59D" : "#FF5A4D";
  g.lineCap = "round"; g.lineWidth = 5; g.strokeStyle = col; g.shadowColor = col; g.shadowBlur = 12;
  for (const [a, b] of BONES) { const [x1, y1] = P(a), [x2, y2] = P(b); g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); }
  g.shadowBlur = 0;
  for (const i of JOINTS) {
    const [x, y] = P(i), big = i === 13 || i === 14 || i === 15 || i === 16;
    g.beginPath(); g.arc(x, y, big ? 9 : 6, 0, 7); g.fillStyle = "#fff"; g.fill(); g.lineWidth = 3; g.strokeStyle = col; g.stroke();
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
      setError("دسترسی به دوربین یا بارگذاری مدل ممکن نشد. اجازه دوربین را بررسی کن و دوباره تلاش کن.");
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
    });
    if (r.ok) setPhase("done"); else { setError("ذخیره نتیجه ناموفق بود. دوباره پایان را بزن."); setPhase("counting"); }
  }

  const fa = (n: number) => n.toLocaleString("fa-IR");
  if (phase === "done") return (
    <main className="done"><div className="box">
      <Trophy size={44} aria-hidden /><div className="big">{fa(count)}</div><h1>پوش‌آپ ثبت شد</h1>
      <p className="muted">نتیجه‌ات به جدول رتبه‌بندی اضافه شد.</p>
      <button className="btn tape" onClick={() => router.replace("/home")}>بازگشت به خانه</button>
    </div></main>
  );

  const showLive = phase !== "idle";
  const [tone, text] = HINT[fb];
  return (
    <>
      {!showLive && (
        <main className="guide">
          <div className="top"><Link className="back" href="/home"><ChevronRight size={18} aria-hidden />بازگشت</Link></div>
          <div><h1>قبل از شروع، گوشی و بدنت را بچین</h1><p className="sub">با این سه کار، دوربین کل بدنت را می‌بیند و تکرارهایت درست شمرده می‌شوند.</p></div>
          <ol className="gsteps">
            <li><div className="fig"><PhoneSetupFig /></div><div><h3>گوشی را روی زمین بگذار</h3><p>عمودی و روبه‌روی سرت، حدود یک و نیم تا دو متر دورتر؛ از دست‌ها تا پاها باید در تصویر باشد.</p></div></li>
            <li><div className="fig"><HandsFig /></div><div><h3>دست‌ها را زیر شانه‌ها بگذار</h3><p>کف دست‌ها هم‌عرض شانه روی زمین، انگشت‌ها رو به جلو و مچ‌ها زیر شانه‌ها.</p></div></li>
            <li><div className="fig"><BodyLineFig /></div><div><h3>بدن را صاف نگه دار</h3><p>از سر تا پاشنه یک خط صاف؛ کمر نیفتد و باسن بالا نرود. آرنج‌ها را تا زیر ۱۰۰ درجه خم کن.</p></div></li>
          </ol>
          <ul className="checks">{CHECKS.map((c) => <li key={c}><Check size={16} strokeWidth={3} aria-hidden />{c}</li>)}</ul>
          {error && <p className="danger" role="alert">{error}</p>}
          <div className="startbar"><button className="btn blue" onClick={start}><Play size={18} aria-hidden />فهمیدم، شروع کن</button></div>
        </main>
      )}
      <div className="live" style={{ display: showLive ? undefined : "none" }}>
        <div className="view">
          <video ref={video} playsInline muted />
          <canvas ref={canvas} />
          <div className="hud-top">
            <div className="hud-count" key={count} aria-live="polite">{fa(count)}</div>
            <span className="chip"><Ruler size={16} aria-hidden />زاویه آرنج {fa(elbow)}°</span>
            <div className="banner" data-tone={tone} role="status">{(() => { const I = ICON[tone]; return <I size={22} aria-hidden />; })()}{text}</div>
            {error && <div className="banner" data-tone="bad" role="alert"><OctagonAlert size={22} aria-hidden />{error}</div>}
          </div>
          {phase === "loading" && <div className="veil">در حال آماده‌سازی دوربین و مدل…</div>}
          <div className="hud-bot"><button className="btn tape" disabled={phase === "saving" || phase === "loading"} onClick={finish}><Square size={16} fill="currentColor" aria-hidden />پایان تمرین</button></div>
        </div>
      </div>
    </>
  );
}
