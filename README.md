# Push Counter

An English, mobile-first PWA for counting front-facing push-ups. Built with React, Vite, MediaPipe Pose Landmarker and PostgreSQL.

## Train

1. Choose **Get started**. Enter an email and password. A new account also requires name, age, gym, sport and weight in kg.
2. On **Home**, tap **Start a set**. Rest your phone near floor level facing your chest. Keep shoulders, elbows and hands visible and light yourself from the front.
3. Choose the front or rear camera, enable it and hold a high plank until **Ready** appears. Lower your chest and press back up. Press **Finish**, then **Save set**.
4. See **Insights** for history and trends. In **Profile → Settings**, adjust your daily goal and camera preferences or opt in to **Ranks**. Ranking uses the past seven days or all time, across all participants or your gym.

With joint guides enabled, amber means the tracker is still getting a usable position. Green means you can start a rep. Blue and **Push back up** confirm that the tracker saw the descent. The count advances on the return. The tracker compares shoulder travel and arm compression with elbow motion, then adapts to your range on each rep. Brief tracking interruptions are tolerated. If tracking is lost for more than 650 ms, return to a high plank to start a new rep. Completed reps stay on the counter.

The camera uses the device’s default field of view. The preview fits the whole frame and mirrors the front view. No audio input, video uploads or recordings. Occlusion, extreme angles or poor lighting can cause missed or incorrect counts.

## Interactions

- Tap the welcome dial to advance the demo. This never changes workout data.
- Tap the Home dial to switch between daily progress and reps remaining. After reaching your goal, the second view shows extra reps.
- Drag across the Insights chart or select a bar with the keyboard to read its value. Select the same bar again to clear it.
- The live counter pulses once per rep. Completing a daily goal adds a separate confirmation.
- **Profile → Settings → Reduce motion** turns off animations on this device. The app also follows the operating system’s reduced motion preference.

## Run locally

Use Node.js 24.12 or later and npm.

```sh
npm ci
npm test
npm run build
npm start
```

Open [localhost:3000](http://localhost:3000). For development, run `npm run dev`. Without a database URL the local server uses embedded PostgreSQL (PGlite) in the ignored `data/postgres` directory. Tests use an isolated in-memory database.

## Vercel and Neon

Deploy the repository root with the included Vite configuration. Connect the project's Neon integration to Production and set its server-side `DATABASE_URL` or `POSTGRES_URL`. Keep preview databases separate. Never prefix credentials with `VITE_`. Redeploy after environment changes.

The function in `api/[route].ts` serves the API. On its first database request the server creates `pc_users`, `pc_sessions`, `pc_workouts` and `pc_attempts` if missing. The database role needs permission to create tables and indexes. Visit `/api/health` to check readiness. A working connection returns `{"ready":true}`.

Use HTTPS on a phone. To install, open Safari’s Share menu on iPhone or Chrome’s menu on Android and choose **Add to Home Screen** or **Install app**.

## Data and limits

- Passwords are salted and hashed with scrypt. Sessions use HTTP-only cookies. Authentication uses email as an identifier and does not verify mailbox ownership or send reset emails.
- The leaderboard is opt-in. Other signed-in members can see a listed member’s name, gym and total. Totals come from the client and are intended for informal competition.
- The production service worker caches the app, fonts, model and WebAssembly. API responses bypass it. A signed-in tab can continue training offline after caching. A session snapshot lives in session storage. Unsynced sets are queued by account on the device and retried with the same IDs on reconnect. First sign-in, profile changes and live ranks require connectivity.
- Camera and sound preferences and the daily goal are per account on each device.

## Design and assets

The supplied Tempo Mobile Figma kit informed the Welcome, Today, Insights, Friends, Profile and Settings screens. The Ocean palette uses #050506, #2F6BFF and #9CC2FF. The score ring, glass sphere, digit display, glass navigation and controls adapt those components for push-ups. The SVG sprite contains vector paths extracted from the provided kit. The original design source is not included.

Mona Sans and Geist are bundled locally through Fontsource. The [MediaPipe Pose Landmarker Lite model](https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task) and matching npm runtime run on-device. See the bundled license notices in `public/licenses`.
