import { redirect } from "next/navigation";
import { adminConfigured, getSession, rateLimit, setSessionCookie, verifyPassword } from "@/lib/session";
export const metadata = { title: "Editorial sign-in", robots: { index: false } };
async function login(fd: FormData) {
  "use server";
  if (!(await rateLimit("login", 8, 15 * 60e3))) redirect("/admin/login?e=rate");
  const user = String(fd.get("user") ?? "").slice(0, 60), pw = String(fd.get("password") ?? "").slice(0, 200);
  const role = verifyPassword(user, pw);
  if (!role) redirect("/admin/login?e=bad");
  await setSessionCookie({ user, role: role! }); redirect("/admin");
}
export default async function Login({ searchParams }: { searchParams: Promise<{ e?: string }> }) {
  const { e } = await searchParams;
  if (await getSession()) redirect("/admin");
  return (<div className="max-w-md mx-auto px-6 pt-20"><p className="label text-center">Editorial console</p><h1 className="font-display text-5xl text-center mt-2">Sign in</h1><div className="ornament my-6"><i /></div>
    {!adminConfigured() ? <p className="border border-rule p-4 text-sm">The console is not configured. Set <code>DRUK_SESSION_SECRET</code> and <code>DRUK_ADMIN_USERS</code> in <code>apps/web/.env.local</code> (see <code>.env.example</code>; make hashes with <code>scripts/hash-password.mjs</code>). There are no default accounts.</p> :
    <form action={login} className="space-y-4">
      {e && <p role="alert" className="border border-rule p-2 text-sm">{e === "rate" ? "Too many attempts. Try again later." : "Sign-in failed."}</p>}
      <label className="block">Username<input name="user" required autoComplete="username" className="block w-full bg-transparent border border-[color:var(--rule-strong)] px-3 py-2" /></label>
      <label className="block">Password<input name="password" type="password" required autoComplete="current-password" className="block w-full bg-transparent border border-[color:var(--rule-strong)] px-3 py-2" /></label>
      <button className="btn">Sign in</button></form>}
  </div>);
}
