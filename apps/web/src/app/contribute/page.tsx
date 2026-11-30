import { redirect } from "next/navigation";
import crypto from "node:crypto";
import { z } from "zod";
import { rateLimit } from "@/lib/session";
import { readSubs, writeSubs } from "@/lib/editorial-store";
import { getContent } from "@/lib/content";
export const metadata = { title: "Contribute a correction" };
const Schema = z.object({ type: z.enum(["correction", "source", "translation", "oral-history", "other"]), recordSlug: z.string().regex(/^[a-z0-9-]*$/).max(100).optional(),
  message: z.string().trim().min(20).max(4000), contact: z.string().trim().max(200).optional(), consent: z.literal("on") });
async function submit(fd: FormData) {
  "use server";
  if (String(fd.get("website") ?? "") !== "") redirect("/contribute?sent=1");          // honeypot: bots fill it; pretend success
  if (!(await rateLimit("contribute", 5, 3600e3))) redirect("/contribute?e=rate");
  const p = Schema.safeParse(Object.fromEntries(fd)); if (!p.success) redirect("/contribute?e=invalid");
  const d = p.data!, subs = readSubs();
  subs.push({ id: "sub-" + crypto.randomBytes(6).toString("hex"), at: new Date().toISOString(), type: d.type, recordSlug: d.recordSlug || null, message: d.message, contact: d.contact || null, status: "new" });
  writeSubs(subs.slice(-2000)); redirect("/contribute?sent=1");
}
export default async function Contribute({ searchParams }: { searchParams: Promise<{ sent?: string; e?: string }> }) {
  const { sent, e } = await searchParams; const events = getContent().events;
  return (<div className="max-w-2xl mx-auto px-6 pt-16"><header className="text-center"><p className="label">Contribute</p><h1 className="font-display text-6xl mt-2">Help us get it right</h1><div className="ornament my-6"><i /></div>
    <p className="italic">Bhutanese historians, researchers and community members: tell us about an error, a missing source, a translation, or an oral history. Nothing is published automatically — every submission is read by an editor and checked against sources.</p></header>
    {sent && <p role="status" className="border border-rule p-4 my-6">Thank you. Your submission is in the editors’ queue.</p>}
    {e && <p role="alert" className="border border-rule p-4 my-6">{e === "rate" ? "Too many submissions from your connection. Please try again later." : "Please complete the form (a message of at least 20 characters and the consent box)."}</p>}
    <form action={submit} className="space-y-5 mt-8">
      <label className="block">What kind of contribution?<select name="type" className="block w-full bg-transparent border border-[color:var(--rule-strong)] px-3 py-2"><option value="correction">Correction</option><option value="source">Suggest a source</option><option value="translation">Translation / Dzongkha</option><option value="oral-history">Oral history</option><option value="other">Other</option></select></label>
      <label className="block">Which record? (optional)<select name="recordSlug" className="block w-full bg-transparent border border-[color:var(--rule-strong)] px-3 py-2"><option value="">— none / general —</option>{events.map((x) => <option key={x.id} value={x.slug}>{x.title}</option>)}</select></label>
      <label className="block">Your message<textarea name="message" required minLength={20} maxLength={4000} rows={7} className="block w-full bg-transparent border border-[color:var(--rule-strong)] px-3 py-2" /></label>
      <label className="block">Contact (optional — only to ask follow-up questions)<input name="contact" maxLength={200} className="block w-full bg-transparent border border-[color:var(--rule-strong)] px-3 py-2" /></label>
      <div aria-hidden="true" style={{ position: "absolute", left: "-9999px" }}><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      <label className="flex gap-2 items-start text-sm"><input type="checkbox" name="consent" required className="mt-1" /><span>I understand this will be read by project editors, and that I should not include private information about others. I am not asked to provide copyrighted text I lack permission to share.</span></label>
      <button className="btn">Send to the editors</button></form></div>);
}
