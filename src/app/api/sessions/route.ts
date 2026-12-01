import { sql } from "@/lib/db";
import { getUser } from "@/lib/auth";
import { rangeStart } from "@/lib/time";

export async function POST(req: Request) {
  const user = await getUser();
  if (!user) return Response.json({ error: "unauthorized" }, { status: 401 });
  const b = await req.json().catch(() => ({}));
  const count = Math.floor(Number(b.count)), dur = Math.floor(Number(b.durationSec));
  if (!(count > 0 && count <= 1000) || !(dur > 0 && dur <= 7200)) return Response.json({ error: "invalid" }, { status: 400 });
  const day = rangeStart("day"), yday = new Date(day.getTime() - 86400000);
  const [s] = await sql`
    SELECT COALESCE(MAX(count),0)::int AS best,
      COALESCE(SUM(count) FILTER (WHERE created_at >= ${day.toISOString()}),0)::int AS today,
      COALESCE(SUM(count) FILTER (WHERE created_at >= ${yday.toISOString()} AND created_at < ${day.toISOString()}),0)::int AS yesterday
    FROM pushup_sessions WHERE user_id = ${user.id}`;
  await sql`INSERT INTO pushup_sessions (user_id, count, duration_sec) VALUES (${user.id}, ${count}, ${dur})`;
  const best = s.best as number;
  return Response.json({ ok: true, isBest: best > 0 && count > best, best: Math.max(best, count), today: (s.today as number) + count, yesterday: s.yesterday });
}
