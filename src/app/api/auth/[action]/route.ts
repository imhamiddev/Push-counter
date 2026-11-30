import bcrypt from "bcryptjs";
import { sql } from "@/lib/db";
import { clearSession, normalizePhone, setSession } from "@/lib/auth";

const fail = (error: string, field?: string, status = 400) => Response.json({ error, field }, { status });

export async function POST(req: Request, { params }: { params: Promise<{ action: string }> }) {
  const { action } = await params;
  if (action === "logout") { await clearSession(); return Response.json({ ok: true }); }
  if (action !== "signup" && action !== "login") return fail("Invalid request", undefined, 404);

  const b = await req.json().catch(() => ({}));
  const phone = normalizePhone(String(b.phone ?? ""));
  const password = String(b.password ?? "");
  if (!phone) return fail("Enter a valid mobile number, like 09123456789", "phone");

  if (action === "signup") {
    const first = String(b.firstName ?? "").trim(), last = String(b.lastName ?? "").trim();
    if (!first) return fail("Enter your first name", "firstName");
    if (!last) return fail("Enter your last name", "lastName");
    if (password.length < 8) return fail("Password must be at least 8 characters", "password");
    const hash = await bcrypt.hash(password, 10);
    const rows = await sql`
      INSERT INTO users (phone, first_name, last_name, password_hash)
      VALUES (${phone}, ${first}, ${last}, ${hash})
      ON CONFLICT (phone) DO NOTHING RETURNING id`;
    if (!rows[0]) return fail("This number already has an account", "phone", 409);
    await setSession(rows[0].id as number);
    return Response.json({ ok: true });
  }

  const rows = await sql`SELECT id, password_hash FROM users WHERE phone = ${phone}`;
  const u = rows[0];
  if (!u || !(await bcrypt.compare(password, u.password_hash as string))) return fail("Wrong mobile number or password", undefined, 401);
  await setSession(u.id as number);
  return Response.json({ ok: true });
}
