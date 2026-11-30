"use server";
import { z } from "zod";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requirePerm, clearSessionCookie } from "@/lib/session";
import { appendLog, findRecord, readLog, readSubs, updateRecord, writeSubs } from "@/lib/editorial-store";
import { checkTransition, type Status } from "@/lib/workflow";

const back = (id: string, msg: string): never => redirect(`/admin/records/${id}?msg=${encodeURIComponent(msg)}`);
const Status_ = z.enum(["draft", "reviewed", "published"]);

export async function changeStatus(fd: FormData) {
  const p = z.object({ id: z.string().regex(/^(evt|per|plc)-[a-z0-9-]+$/), to: Status_, note: z.string().max(1000).optional() }).parse(Object.fromEntries(fd));
  const s = await requirePerm("view-admin");
  const rec = findRecord(p.id); if (!rec) return back(p.id, "Record not found");
  const gate = checkTransition(rec as any, p.to as Status, { user: s.user, role: s.role }, readLog(), p.note);   // re-checked server-side; the UI is never trusted
  if (!gate.ok) return back(p.id, "Blocked: " + gate.reasons.join("; "));
  const from = rec.editorialStatus;
  const r = updateRecord(p.id, (x) => { x.editorialStatus = p.to; if (p.to === "published") x.lastVerified = new Date().toISOString().slice(0, 10); });
  if (!r.ok) return back(p.id, "Rolled back — content no longer validates: " + r.errors.slice(0, 2).join("; "));
  appendLog({ user: s.user, role: s.role, type: "status", recordId: p.id, from, to: p.to, note: p.note });
  revalidatePath("/", "layout"); back(p.id, `Moved ${from} → ${p.to}`);
}
export async function setPages(fd: FormData) {
  const p = z.object({ id: z.string().regex(/^(evt|per|plc)-[a-z0-9-]+$/), i: z.coerce.number().int().min(0).max(50), pages: z.string().trim().max(80) }).parse(Object.fromEntries(fd));
  const s = await requirePerm("edit-citations");
  let before: unknown; const r = updateRecord(p.id, (x) => { before = x.citations[p.i]?.pages ?? null; if (!x.citations[p.i]) throw new Error("no such citation"); x.citations[p.i].pages = p.pages || null; });
  if (!r.ok) return back(p.id, "Could not save: " + r.errors[0]);
  appendLog({ user: s.user, role: s.role, type: "citation-pages", recordId: p.id, detail: { index: p.i, before, after: p.pages || null } });
  revalidatePath("/", "layout"); back(p.id, "Page reference saved");
}
export async function addNote(fd: FormData) {
  const p = z.object({ id: z.string(), note: z.string().trim().min(3).max(2000) }).parse(Object.fromEntries(fd));
  const s = await requirePerm("add-note"); appendLog({ user: s.user, role: s.role, type: "note", recordId: p.id, note: p.note }); back(p.id, "Note added");
}
export async function triage(fd: FormData) {
  const p = z.object({ id: z.string(), status: z.enum(["triaged", "accepted", "rejected"]), note: z.string().max(500).optional() }).parse(Object.fromEntries(fd));
  const s = await requirePerm("triage-submissions"); const subs = readSubs(), x = subs.find((y) => y.id === p.id); if (!x) return;
  x.status = p.status; x.note = p.note; writeSubs(subs); appendLog({ user: s.user, role: s.role, type: "submission", recordId: p.id, to: p.status, note: p.note });
  revalidatePath("/admin/submissions");
}
export async function decideCandidate(fd: FormData) {
  const p = z.object({ id: z.string().regex(/^ia-[\w.\-]+$/), decision: z.enum(["shortlist", "reject"]) }).parse(Object.fromEntries(fd));
  const s = await requirePerm("decide-candidates"); appendLog({ user: s.user, role: s.role, type: "candidate", recordId: p.id, to: p.decision });
  revalidatePath("/admin/candidates");
}
export async function signOut() { await clearSessionCookie(); redirect("/admin/login"); }
