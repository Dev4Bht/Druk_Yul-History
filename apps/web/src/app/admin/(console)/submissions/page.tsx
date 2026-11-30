import { readSubs } from "@/lib/editorial-store";
import { triage } from "../actions";
export const metadata = { robots: { index: false } };
export default function Subs() {
  const subs = readSubs().reverse();
  return (<div className="max-w-3xl"><h1 className="font-display text-5xl">Contributions</h1>
    <p className="my-3 text-sm">Public submissions are <strong>untrusted text</strong>: displayed escaped, never executed or auto-applied. Accepting one means an editor will research it, not that it is true.</p>
    <ul className="space-y-4">{subs.map((x) => (<li key={x.id} className="border border-rule p-3"><p className="label">{x.type} · {x.status} · {x.at.slice(0, 10)}{x.recordSlug && <> · re: {x.recordSlug}</>}</p>
      <p className="whitespace-pre-wrap my-2">{x.message}</p>{x.contact && <p className="text-sm opacity-70">Contact: {x.contact}</p>}
      <form action={triage} className="flex flex-wrap gap-2 mt-2"><input type="hidden" name="id" value={x.id} /><label className="sr-only" htmlFor={`s${x.id}`}>Note</label><input id={`s${x.id}`} name="note" placeholder="note" className="bg-transparent border border-[color:var(--rule-strong)] px-2 py-1 text-sm" />
        {["triaged", "accepted", "rejected"].map((st) => <button key={st} name="status" value={st} className="btn btn-ghost !py-1 !px-3 text-xs">{st}</button>)}</form></li>))}
      {subs.length === 0 && <li className="italic">No submissions yet.</li>}</ul></div>);
}
