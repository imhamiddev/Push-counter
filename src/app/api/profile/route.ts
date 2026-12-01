import { sql } from "@/lib/db";
import { getUser } from "@/lib/auth";
import { cleanName, nameError } from "@/lib/validation";

export async function PATCH(req: Request) {
  const user = await getUser();
  if (!user) return Response.json({ error: "Please log in again" }, { status: 401 });
  const b = await req.json().catch(() => ({}));
  const name = cleanName(b.name);
  const bad = nameError(name);
  if (bad) return Response.json({ error: bad, field: "name" }, { status: 400 });
  await sql`UPDATE users SET name = ${name} WHERE id = ${user.id}`;
  return Response.json({ ok: true, name });
}
