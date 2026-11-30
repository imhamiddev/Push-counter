import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { sql } from "./db";

const key = () => new TextEncoder().encode(process.env.AUTH_SECRET!);
const MAX_AGE = 60 * 60 * 24 * 30;

export function normalizePhone(raw: string): string | null {
  let s = raw
    .replace(/[۰-۹]/g, (c) => String(c.charCodeAt(0) - 1776))
    .replace(/[٠-٩]/g, (c) => String(c.charCodeAt(0) - 1632))
    .replace(/[\s\-()]/g, "");
  s = s.replace(/^(\+98|0098|98)/, "0");
  if (!s.startsWith("0")) s = "0" + s;
  return /^09\d{9}$/.test(s) ? s : null;
}

export async function setSession(uid: number) {
  const token = await new SignJWT({ uid }).setProtectedHeader({ alg: "HS256" }).setExpirationTime("30d").sign(key());
  (await cookies()).set("s", token, {
    httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: MAX_AGE,
  });
}
export async function clearSession() {
  (await cookies()).delete("s");
}
export async function getUser() {
  const token = (await cookies()).get("s")?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, key());
    const rows = await sql`SELECT id, first_name, last_name FROM users WHERE id = ${payload.uid as number}`;
    return (rows[0] as { id: number; first_name: string; last_name: string } | undefined) ?? null;
  } catch {
    return null;
  }
}
