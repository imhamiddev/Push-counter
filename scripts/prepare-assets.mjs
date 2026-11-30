// Runs on postinstall: self-hosts the MediaPipe WASM (copied from node_modules, so the version
// always matches the npm package) and the pose model (downloaded once if missing).
import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";

mkdirSync("public/mediapipe", { recursive: true });
cpSync("node_modules/@mediapipe/tasks-vision/wasm", "public/mediapipe/wasm", { recursive: true });

const MODEL = "public/models/pose_landmarker_full.task";
if (!existsSync(MODEL)) {
  mkdirSync("public/models", { recursive: true });
  const urls = [
    "https://huggingface.co/litert-community/MediaPipe-PoseLandmarker-Full/resolve/main/pose_landmarker_full.task",
    "https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_full/float16/1/pose_landmarker_full.task",
  ];
  let ok = false;
  for (const url of urls) {
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error(String(res.status));
      writeFileSync(MODEL, Buffer.from(await res.arrayBuffer()));
      ok = true;
      break;
    } catch (e) {
      console.warn(`prepare-assets: could not download ${url} (${e.message})`);
    }
  }
  if (!ok) {
    console.error("prepare-assets: pose model missing. Put pose_landmarker_full.task in public/models/ and retry.");
    if (process.env.VERCEL) process.exit(1);
  }
}
