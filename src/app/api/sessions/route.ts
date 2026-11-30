import { sql } from "@/lib/db";
import { getUser } from "@/lib/auth";

export async function POST(req: Request) {
  const user = await getUser();
  if (!user) return Response.json({ error: "unauthorized" }, { status: 401 });
  const b = await req.json().catch(() => ({}));
  const count = Math.floor(Number(b.count)), dur = Math.floor(Number(b.durationSec));
  if (!(count > 0 && count <= 1000) || !(dur > 0 && dur <= 7200)) return Response.json({ error: "invalid" }, { status: 400 });
  await sql`INSERT INTO pushup_sessions (user_id, count, duration_sec) VALUES (${user.id}, ${count}, ${dur})`;
  return Response.json({ ok: true });
}
