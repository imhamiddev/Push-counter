"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Camera } from "react-iconly";
import { Button } from "@/components/arc/button/button";
import { PushupCounter, type Feedback } from "@/lib/pushup-counter";

const WASM = "/mediapipe/wasm"; // self-hosted, see scripts/copy-wasm.mjs
const MODEL = "/models/pose_landmarker_full.task"; // self-hosted
const HINT: Record<Feedback, string> = {
  "no-body": "کل بدن، از دست‌ها تا پاها، باید در تصویر دیده شود.",
  "get-ready": "حالت پلانک بگیر و چند لحظه ثابت بمان تا شمارش شروع شود.",
  "bad-form": "بدنت را صاف و موازی زمین نگه دار.",
  active: "شمارش فعال است.",
  shallow: "پایین‌تر برو. آرنج‌ها باید زیر ۱۰۰ درجه بروند.",
  "too-fast": "آهسته‌تر. حرکت را کنترل‌شده انجام بده.",
};
type Phase = "idle" | "loading" | "counting" | "saving" | "done";

export default function PushClient() {
  const router = useRouter();
  const video = useRef<HTMLVideoElement>(null);
  const stop = useRef<() => void>(() => {});
  const counter = useRef(new PushupCounter());
  const startedAt = useRef(0);
  const [phase, setPhase] = useState<Phase>("idle");
  const [count, setCount] = useState(0);
  const [fb, setFb] = useState<Feedback>("no-body");
  const [error, setError] = useState("");

  useEffect(() => () => stop.current(), []);

  async function start() {
    setError(""); setPhase("loading");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user", width: 640, height: 480 }, audio: false });
      const v = video.current!;
      v.srcObject = stream;
      await v.play();
      const { FilesetResolver, PoseLandmarker } = await import("@mediapipe/tasks-vision");
      const lm = await PoseLandmarker.createFromOptions(await FilesetResolver.forVisionTasks(WASM), {
        baseOptions: { modelAssetPath: MODEL, delegate: "GPU" }, runningMode: "VIDEO", numPoses: 1,
      });
      counter.current = new PushupCounter();
      setCount(0);
      let raf = 0, last = 0, lastVT = -1;
      const loop = (t: number) => {
        raf = requestAnimationFrame(loop);
        if (t - last < 66 || v.readyState < 2 || v.currentTime === lastVT) return; // about 15 fps
        last = t; lastVT = v.currentTime;
        const w = lm.detectForVideo(v, t).worldLandmarks[0];
        setFb(w ? counter.current.update(w, t) : "no-body");
        setCount(counter.current.count);
      };
      stop.current = () => { cancelAnimationFrame(raf); stream.getTracks().forEach((x) => x.stop()); lm.close(); };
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

  const live = phase === "counting" || phase === "saving";
  return (
    <main className="page">
      <div className="stage">
        <video ref={video} playsInline muted style={{ visibility: live || phase === "loading" ? "visible" : "hidden" }} />
        {!live && phase !== "loading" && <Camera set="light" size={48} primaryColor="var(--text-secondary)" />}
      </div>
      <p className="count" aria-live="polite">{count.toLocaleString("fa-IR")}</p>
      <p className="muted">
        {phase === "idle" && "دوربین را روی زمین و رو‌به‌روی خودت بگذار، طوری که کل بدنت دیده شود."}
        {phase === "loading" && "در حال آماده‌سازی دوربین و مدل"}
        {live && HINT[fb]}
        {phase === "done" && `${count.toLocaleString("fa-IR")} پوش‌آپ ثبت شد.`}
      </p>
      {error && <p className="danger" role="alert">{error}</p>}
      {phase === "done" ? (
        <Button size="lg" onClick={() => router.replace("/home")}>بازگشت به خانه</Button>
      ) : (
        <Button size="lg" loading={phase === "loading" || phase === "saving"} onClick={phase === "counting" ? finish : start}>
          {phase === "counting" ? "پایان" : "شروع"}
        </Button>
      )}
    </main>
  );
}
