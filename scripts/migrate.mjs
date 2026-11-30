// Runs before `next build` (see the "build" script), so every Vercel deploy applies schema.sql.
// schema.sql is idempotent (IF NOT EXISTS), so running it on every deploy is safe.
import { neon } from "@neondatabase/serverless";
import { readFileSync } from "node:fs";

const onVercel = Boolean(process.env.VERCEL);
if (onVercel && !process.env.AUTH_SECRET) {
  console.error("migrate: AUTH_SECRET is not set in the Vercel project env.");
  process.exit(1);
}
const url = process.env.DATABASE_URL;
if (!url) {
  if (onVercel) {
    console.error("migrate: DATABASE_URL is not set. Connect the Neon integration in Vercel > Storage.");
    process.exit(1);
  }
  console.warn("migrate: DATABASE_URL not set, skipping (local build).");
  process.exit(0);
}

const sql = neon(url);
const statements = readFileSync(new URL("../schema.sql", import.meta.url), "utf8")
  .split(/;\s*(?:\r?\n|$)/)
  .map((s) => s.trim())
  .filter(Boolean);
for (const s of statements) await sql.query(s);
console.log(`migrate: applied ${statements.length} statements`);
