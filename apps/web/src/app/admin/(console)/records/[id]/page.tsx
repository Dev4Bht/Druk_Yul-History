import { notFound } from "next/navigation";
import { findRecord, readLog } from "@/lib/editorial-store";
import { getSession } from "@/lib/session";
import { can } from "@/lib/rbac";
import { checkTransition, type Status } from "@/lib/workflow";
import { addNote, changeStatus, setPages } from "../../actions";
import { getContent } from "@/lib/content";
export const metadata = { robots: { index: false } };
export default async function Rec({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ msg?: string }> }) {
  const { id } = await params, { msg } = await searchParams; const r = findRecord(id); if (!r) notFound();
  const s = (await getSession())!, log = readLog(), hist = log.filter((l) => l.recordId === id).reverse(), srcs = getContent().sources;
  const targets: Status[] = (["draft", "reviewed", "published"] as Status[]).filter((t) => t !== r.editorialStatus);
  return (<div className="max-w-4xl"><p className="label">{r._kind} · {r.id}</p><h1 className="font-display text-5xl">{r.title ?? r.name}</h1>
    {msg && <p role="status" className="border border-rule p-3 my-4">{msg}</p>}
    <p className="my-3">{r.summary}</p>
    <p className="text-sm">Status: <strong>{r.editorialStatus}</strong> · Classification: {r.classification.join(", ")} · Last verified: {r.lastVerified ?? "never"}</p>
    <h2 className="font-display text-3xl mt-8">Citations — verify page references</h2>
    <ul className="space-y-3 mt-3">{r.citations.map((c: any, i: number) => { const src = srcs.find((x) => x.id === c.sourceId); return (<li key={i} className="border border-rule p-3">
      <div>{src?.author ? `${src.author}, ` : ""}<em>{src?.title ?? c.sourceId}</em>{src?.year ? ` (${src.year})` : ""} <span className="opacity-60 text-sm">[{c.sourceId}]</span></div>
      {can(s.role, "edit-citations") ? <form action={setPages} className="flex gap-2 mt-2"><input type="hidden" name="id" value={r.id} /><input type="hidden" name="i" value={i} />
        <label className="sr-only" htmlFor={`pg${i}`}>Pages</label><input id={`pg${i}`} name="pages" defaultValue={c.pages ?? ""} placeholder="pages checked against the work, e.g. 41-43" className="flex-1 bg-transparent border border-[color:var(--rule-strong)] px-2 py-1 text-sm" /><button className="btn !py-1 !px-4 text-sm">Save</button></form>
        : <p className="text-sm">Pages: {c.pages ?? "not verified"}</p>}</li>); })}</ul>
    <h2 className="font-display text-3xl mt-8">Workflow</h2>
    <ul className="space-y-3 mt-3">{targets.map((t) => { const g = checkTransition(r as any, t, { user: s.user, role: s.role }, log); return (<li key={t} className="border border-rule p-3">
      <form action={changeStatus} className="flex flex-wrap gap-2 items-center"><input type="hidden" name="id" value={r.id} /><input type="hidden" name="to" value={t} />
        <button className="btn !py-1 !px-4 text-sm disabled:opacity-40" disabled={!g.ok}>Move to {t}</button>
        <label className="sr-only" htmlFor={`n${t}`}>Note</label><input id={`n${t}`} name="note" placeholder={t === "draft" || r.editorialStatus === "published" ? "reason (required for demotion)" : "optional note"} className="flex-1 bg-transparent border border-[color:var(--rule-strong)] px-2 py-1 text-sm" /></form>
      {!g.ok && <ul className="text-sm mt-2 list-disc pl-5 opacity-80">{g.reasons.map((x) => <li key={x}>{x}</li>)}</ul>}</li>); })}</ul>
    <h2 className="font-display text-3xl mt-8">Editorial notes</h2>
    <form action={addNote} className="flex gap-2 mt-2"><input type="hidden" name="id" value={r.id} /><label className="sr-only" htmlFor="note">Note</label><input id="note" name="note" required minLength={3} maxLength={2000} className="flex-1 bg-transparent border border-[color:var(--rule-strong)] px-2 py-1 text-sm" placeholder="Add a note (disputes, translation concerns, sources to find)" /><button className="btn !py-1 !px-4 text-sm">Add</button></form>
    <h2 className="font-display text-3xl mt-8">Revision history</h2>
    <ul className="mt-2 text-sm space-y-1">{hist.map((l, i) => <li key={i}><span className="opacity-60">{l.at.slice(0, 16).replace("T", " ")}</span> · {l.user} ({l.role}) · {l.type}{l.from && ` ${l.from}→${l.to}`}{l.detail ? ` ${JSON.stringify(l.detail)}` : ""}{l.note && ` — ${l.note}`}</li>)}{hist.length === 0 && <li className="italic">No changes recorded yet.</li>}</ul></div>);
}
