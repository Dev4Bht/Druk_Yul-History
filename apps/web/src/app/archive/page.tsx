import Link from "next/link";
import { searchEvents } from "@/lib/content";
import { ClassBadges } from "@/components/Badges";
export const metadata = { title: "Archive" };
export default async function Archive({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q = "" } = await searchParams; const results = searchEvents(q);
  return (<div className="max-w-3xl mx-auto px-6 pt-14">
    <p className="label">Archive</p><h1 className="font-display text-5xl">Search the records</h1>
    <form role="search" className="my-6 flex gap-2"><label htmlFor="q" className="sr-only">Search</label>
      <input id="q" name="q" defaultValue={q} placeholder="e.g. Zhabdrung, treaty, 1865" className="flex-1 bg-transparent border border-[color:var(--rule-strong)] px-3 py-2" />
      <button className="px-5 btn">Search</button></form>
    <p className="opacity-70 text-sm">Interim keyword search (title weighted). Full-text, trigram and Dzongkha-aware search arrive with Postgres in Phase 6.</p>
    <p className="my-4" aria-live="polite">{results.length} record{results.length === 1 ? "" : "s"}</p>
    <ul className="space-y-6">{results.map((e) => (<li key={e.id}><Link className="font-display text-2xl hover:underline underline-offset-4" href={`/archive/${e.slug}`}>{e.title}</Link>
      <p>{e.summary}</p><ClassBadges list={e.classification} /></li>))}</ul></div>);
}
