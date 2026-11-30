import Link from "next/link";
import { allRecords, readCandidates, readLog, readSubs } from "@/lib/editorial-store";
export const metadata = { title: "Console", robots: { index: false } };
export default function Dashboard() {
  const recs = allRecords(), log = readLog(), subs = readSubs(), cands = readCandidates();
  const by = (s: string) => recs.filter((r) => r.editorialStatus === s).length;
  const decided = new Set(log.filter((l) => l.type === "candidate").map((l) => l.recordId));
  const noPages = recs.filter((r) => r.citations.some((c: any) => !c.pages)).length;
  return (<div><h1 className="font-display text-5xl">Editorial dashboard</h1>
    <dl className="grid grid-cols-2 md:grid-cols-4 gap-4 my-8">
      {[["Draft", by("draft"), "/admin/records?status=draft"], ["Reviewed", by("reviewed"), "/admin/records?status=reviewed"], ["Published", by("published"), "/admin/records?status=published"], ["Records lacking page refs", noPages, "/admin/records"],
        ["New submissions", subs.filter((s) => s.status === "new").length, "/admin/submissions"], ["Candidate sources undecided", cands.filter((c) => !decided.has(c.candidateId)).length, "/admin/candidates"]]
        .map(([k, v, h]) => (<div key={String(k)} className="border border-rule p-4"><dt className="label">{k}</dt><dd className="font-display text-4xl"><Link href={String(h)}>{v}</Link></dd></div>))}</dl>
    <h2 className="font-display text-3xl">Recent activity</h2>
    <ul className="mt-3 text-sm space-y-1">{log.slice(-12).reverse().map((l, i) => <li key={i}><span className="opacity-60">{l.at.slice(0, 16).replace("T", " ")}</span> · {l.user} ({l.role}) · {l.type}{l.recordId && <> · <code>{l.recordId}</code></>}{l.from && ` ${l.from}→${l.to}`}{l.note && ` — ${l.note}`}</li>)}{log.length === 0 && <li className="italic">No activity yet.</li>}</ul></div>);
}
