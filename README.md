# Pushup Arena

Push-up competition site: sign up with a mobile number, count reps automatically with your camera (MediaPipe, fully in the browser), and climb daily, weekly and all-time leaderboards.

Next.js 15, Neon Postgres, designed with the [Arc](https://uiarc.dev) design system (see `DESIGN.md`).

## Design system
- Tokens live in `src/app/globals.css` and pin the Arc library foundation (`src/components/arc/foundation.css`) to the palette in `DESIGN.md`: Geist for headings, Inter for body, 4px spacing scale, 9/14/20/24 radii, card/hover elevation only.
- Arc components in use: Button, Input, Password Field, Segmented Control, Avatar, Badge, Accordion, Animated Counter, Empty State, Skeleton, Site Header, Site Footer.
- Add more with `npx shadcn@latest add @uiarc/<name>`.

## Local setup
1. `npm install` (prepares the WASM files; put `pose_landmarker_full.task` in `public/models/`)
2. Copy `.env.example` to `.env.local` and fill it in.
3. `npm run migrate`, then `npm run dev`

## Deploy on Vercel
Attach a Neon database (`DATABASE_URL`) and set `AUTH_SECRET`. `npm run build` applies `schema.sql` first.

## Tests
`npm test` covers the counting logic with fake landmarks.
