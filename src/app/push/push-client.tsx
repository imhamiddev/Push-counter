"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/arc/button/button";
import { PushupCounter, type Feedback } from "@/lib/pushup-counter";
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
  const s = Math.max(cw / v.videoWidth, ch / v.videoHeight);
  const ox = (cw - v.videoWidth * s) / 2, oy = (ch - v.videoHeight * s) / 2;
  const P = (i: number) => [cw - (ox + pts[i].x * v.videoWidth * s), oy + pts[i].y * v.videoHeight * s]; // mirrored like the video
  const col = ok ? "#b6f542" : "#ff5a4d";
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
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user", width: { ideal: 720 }, height: { ideal: 1280 } }, audio: false });
      const v = video.current!;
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
      <div className="big">{fa(count)}</div><h1>پوش‌آپ ثبت شد 💪</h1>
      <p className="muted">نتیجه‌ات به جدول رتبه‌بندی اضافه شد.</p>
      <Button size="lg" onClick={() => router.replace("/home")}>بازگشت به خانه</Button>
    </div></main>
  );

  const showLive = phase !== "idle";
  const [tone, text] = HINT[fb];
  return (
    <>
      {!showLive && (
        <main className="guide">
          <div className="top"><h1>قبل از شروع</h1><Link className="link" href="/home">بازگشت</Link></div>
          <p className="sub">این سه نکته را رعایت کن تا دوربین بدنت را کامل ببیند و تکرارهایت درست شمرده شوند.</p>
          <div className="cards">
            <div className="gcard"><div className="fig"><PhoneSetupFig /></div><h3><b>۱</b>گوشی را بگذار</h3><p>گوشی را عمودی روی زمین، روبه‌روی سرت و حدود ۱٫۵ تا ۲ متر دورتر بگذار تا از دست‌ها تا پاها دیده شوی.</p></div>
            <div className="gcard"><div className="fig"><HandsFig /></div><h3><b>۲</b>دست‌ها</h3><p>کف دست‌ها روی زمین، هم‌عرض شانه، انگشت‌ها رو‌به‌جلو و مچ‌ها زیر شانه‌ها.</p></div>
            <div className="gcard"><div className="fig"><BodyLineFig /></div><h3><b>۳</b>بدن صاف</h3><p>سر تا پاشنه یک خط صاف باشد. آرنج‌ها را تا زیر ۱۰۰ درجه خم کن و کامل صاف کن.</p></div>
          </div>
          <ul className="checks"><li>نور اتاق کافی باشد و پشت‌سرت نور شدید نباشد.</li><li>پلانک را چند لحظه ثابت نگه دار تا شمارش شروع شود.</li><li>اگر خط‌های بدنت قرمز شد، فرم بدنت را اصلاح کن.</li></ul>
          {error && <p className="danger" role="alert">{error}</p>}
          <div className="startbar"><Button size="lg" onClick={start}>فهمیدم، شروع کن</Button></div>
        </main>
      )}
      <div className="live" style={{ display: showLive ? undefined : "none" }}>
        <div className="view">
          <video ref={video} playsInline muted />
          <canvas ref={canvas} />
          <div className="hud-top">
            <div className="hud-count" key={count} aria-live="polite">{fa(count)}</div>
            <div className="hud-row"><span className="chip">آرنج {fa(elbow)}°</span></div>
            <div className="banner" data-tone={tone} role="status">{text}</div>
            {error && <div className="banner" data-tone="bad" role="alert">{error}</div>}
          </div>
          {phase === "loading" && <div className="veil">در حال آماده‌سازی دوربین و مدل…</div>}
          <div className="hud-bot"><Button size="lg" variant="danger" loading={phase === "saving" || phase === "loading"} onClick={finish}>پایان تمرین</Button></div>
        </div>
      </div>
    </>
  );
}
