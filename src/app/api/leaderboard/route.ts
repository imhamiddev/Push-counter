import { sql } from "@/lib/db";
import { getUser } from "@/lib/auth";
import { rangeStart, type Range } from "@/lib/time";

export async function GET(req: Request) {
  const user = await getUser();
  if (!user) return Response.json({ error: "unauthorized" }, { status: 401 });
  const r = new URL(req.url).searchParams.get("range");
  const range: Range = r === "week" || r === "all" ? r : "day";
  const since = rangeStart(range).toISOString(), day = rangeStart("day").toISOString();
  // pos = position now, prev_pos = position before today started (so delta means "since yesterday").
  const rows = await sql`
    WITH cur AS (SELECT user_id, SUM(count)::int AS total, MIN(created_at) AS first FROM pushup_sessions WHERE created_at >= ${since} GROUP BY user_id),
    prev AS (SELECT user_id, SUM(count)::int AS total, MIN(created_at) AS first FROM pushup_sessions WHERE created_at >= ${since} AND created_at < ${day} GROUP BY user_id),
    cr AS (SELECT user_id, total, ROW_NUMBER() OVER (ORDER BY total DESC, first ASC)::int AS pos FROM cur),
    pr AS (SELECT user_id, ROW_NUMBER() OVER (ORDER BY total DESC, first ASC)::int AS pos FROM prev)
    SELECT u.id, u.name, cr.total, cr.pos, pr.pos AS prev_pos
    FROM cr JOIN users u ON u.id = cr.user_id LEFT JOIN pr ON pr.user_id = cr.user_id
    WHERE cr.pos <= 50 OR cr.user_id = ${user.id} ORDER BY cr.pos`;
  return Response.json({
    rows: rows.map((x) => ({
      id: x.id, name: x.name, total: x.total, pos: x.pos,
      delta: range === "day" ? null : x.prev_pos == null ? "new" : (x.prev_pos as number) - (x.pos as number),
    })),
  });
}
