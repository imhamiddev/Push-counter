import bcrypt from "bcryptjs";
import { sql } from "@/lib/db";
import { getUser } from "@/lib/auth";

const fail = (error: string, field?: string, status = 400) => Response.json({ error, field }, { status });

export async function PATCH(req: Request) {
  const user = await getUser();
  if (!user) return fail("Please log in again", undefined, 401);
  const b = await req.json().catch(() => ({}));
  const current = String(b.current ?? ""), next = String(b.next ?? "");
  if (next.length < 8) return fail("New password must be at least 8 characters", "next");
  const rows = await sql`SELECT password_hash FROM users WHERE id = ${user.id}`;
  if (!rows[0] || !(await bcrypt.compare(current, rows[0].password_hash as string))) return fail("Current password is wrong", "current", 403);
  await sql`UPDATE users SET password_hash = ${await bcrypt.hash(next, 10)} WHERE id = ${user.id}`;
  return Response.json({ ok: true });
}
