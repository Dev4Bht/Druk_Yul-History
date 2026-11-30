import "server-only";
import crypto from "node:crypto";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { can, ROLES, type Perm, type Role } from "./rbac";

/** Users come from env only (no default credentials). DRUK_ADMIN_USERS='[{"user":"x","role":"editor","hash":"scrypt:<salt>:<hex>"}]' — make hashes with scripts/hash-password.mjs */
interface U { user: string; role: Role; hash: string }
const users = (): U[] => { try { return (JSON.parse(process.env.DRUK_ADMIN_USERS ?? "[]") as U[]).filter((u) => ROLES.includes(u.role)); } catch { return []; } };
const secret = () => { const s = process.env.DRUK_SESSION_SECRET; if (!s || s.length < 32) throw new Error("DRUK_SESSION_SECRET (≥32 chars) is not set"); return s; };
export const adminConfigured = () => users().length > 0 && (process.env.DRUK_SESSION_SECRET ?? "").length >= 32;

export function verifyPassword(user: string, pw: string): Role | null {
  const u = users().find((x) => x.user === user);
  const parts = (u?.hash ?? "scrypt:00:00").split(":"), salt = parts[1] || "00", hex = parts[2] || "00"; // ":" not "$": dotenv expands $vars
  const got = crypto.scryptSync(pw, salt, 32), want = Buffer.from(hex, "hex");
  const ok = want.length === got.length && crypto.timingSafeEqual(got, want); // always run scrypt: no user-enumeration timing
  return u && ok ? u.role : null;
}
const sign = (p: string) => crypto.createHmac("sha256", secret()).update(p).digest("base64url");
export interface Session { user: string; role: Role; exp: number }
export const makeToken = (s: Omit<Session, "exp">) => { const p = Buffer.from(JSON.stringify({ ...s, exp: Date.now() + 8 * 3600e3 })).toString("base64url"); return `${p}.${sign(p)}`; };
export function readToken(t?: string): Session | null {
  if (!t) return null; const [p, sig] = t.split("."); if (!p || !sig) return null;
  const a = Buffer.from(sign(p)), b = Buffer.from(sig); if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try { const s = JSON.parse(Buffer.from(p, "base64url").toString()) as Session; return s.exp > Date.now() && ROLES.includes(s.role) ? s : null; } catch { return null; }
}
export const COOKIE = "druk_session";
export async function getSession() { return adminConfigured() ? readToken((await cookies()).get(COOKIE)?.value) : null; }
/** Authoritative server-side check. Call at the top of every admin page and action. */
export async function requirePerm(perm: Perm): Promise<Session> {
  const s = await getSession();
  if (!s || !can(s.role, perm)) redirect("/admin/login");
  return s;
}
export async function setSessionCookie(s: Omit<Session, "exp">) {
  (await cookies()).set(COOKIE, makeToken(s), { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 8 * 3600 });
}
export async function clearSessionCookie() { (await cookies()).delete(COOKIE); }
const hits = new Map<string, number[]>();
/** In-memory sliding-window limiter (single instance; use Redis when scaled out). */
export async function rateLimit(bucket: string, max: number, windowMs: number) {
  const ip = ((await headers()).get("x-forwarded-for") ?? "local").split(",")[0].trim();
  const key = bucket + ":" + crypto.createHash("sha256").update(ip).digest("hex").slice(0, 16), now = Date.now();
  const arr = (hits.get(key) ?? []).filter((t) => now - t < windowMs); arr.push(now); hits.set(key, arr);
  return arr.length <= max;
}
