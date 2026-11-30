import { sql } from "@/lib/db";
import { getUser } from "@/lib/auth";
import { rangeStart, type Range } from "@/lib/time";

export async function GET(req: Request) {
  if (!(await getUser())) return Response.json({ error: "unauthorized" }, { status: 401 });
  const r = new URL(req.url).searchParams.get("range");
  const range: Range = r === "week" || r === "all" ? r : "day";
  const since = rangeStart(range).toISOString();
  const rows = await sql`
    SELECT u.id, u.first_name, u.last_name, SUM(s.count)::int AS total
    FROM pushup_sessions s JOIN users u ON u.id = s.user_id
    WHERE s.created_at >= ${since}
    GROUP BY u.id ORDER BY total DESC, MIN(s.created_at) ASC LIMIT 50`;
  return Response.json({ rows });
}
