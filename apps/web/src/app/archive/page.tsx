import Link from "next/link";
import { searchEvents } from "@/lib/content";
import { classificationLabel } from "@druk-yul/design-system";
import { PageHero, Reveal } from "@/components/story";
export const metadata = { title: "Archive" };
export default async function Archive({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q = "" } = await searchParams; const results = searchEvents(q);
  return (<>
    <PageHero kicker="Archive" title="Search the records" lead="Every record is classified, cited, and labelled as a draft until a historian has reviewed it.">
      <form role="search" className="mt-8 flex gap-2 max-w-xl"><label htmlFor="q" className="sr-only">Search</label>
        <input id="q" name="q" defaultValue={q} placeholder="Zhabdrung, treaty, 1865…" className="flex-1 bg-black/50 border border-[color:var(--rule-strong)] px-4 py-3 text-lg" />
        <button className="btn">Search</button></form>
    </PageHero>
    <div className="px-[7vw] pb-24">
      <p className="label mb-8" aria-live="polite">{results.length} record{results.length === 1 ? "" : "s"}{q && ` for “${q}”`}</p>
      <Reveal stagger={0.08} className="grid xl:grid-cols-2 2xl:grid-cols-3 gap-6">{results.map((e) => (
        <Link key={e.id} href={`/archive/${e.slug}`} className="panel block group hover:border-[color:var(--rule-strong)] transition-colors">
          <p className="label">{e.start.slice(0, 4)} · Era {e.era}</p>
          <h2 className="font-display text-3xl group-hover:text-rubric transition-colors">{e.title}</h2>
          <p className="my-2">{e.summary}</p><p className="label italic">{e.classification.map((c) => classificationLabel[c] ?? c).join(" · ")}</p>
        </Link>))}</Reveal>
      <p className="text-sm opacity-70 mt-10">Interim keyword search (title-weighted). Full-text and Dzongkha-aware search are planned.</p>
    </div></>);
}
