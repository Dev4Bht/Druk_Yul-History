import Link from "next/link";
import { notFound } from "next/navigation";
import { isMonochromeEra } from "@druk-yul/design-system";
import { ERA_META, eraBySlug, getContent } from "@/lib/content";
import Plate from "@/components/Plate";
import ScrollReveal from "@/components/ScrollReveal";
import { ClassBadges, StatusBadge } from "@/components/Badges";
export function generateStaticParams() { return Object.values(ERA_META).map((m) => ({ era: m.slug })); }
export default async function Era({ params }: { params: Promise<{ era: string }> }) {
  const { era } = await params; const found = eraBySlug(era); if (!found) notFound();
  const ERA_PLATE: Record<string, { src: string; alt: string; caption: string }> = {
    IV: { src: "/art/bw/punakha.svg", alt: "Study of Punakha Dzong", caption: "Punakha Dzong — reference-based study from supplied artwork, not a surveyed elevation." },
    V: { src: "/art/bw/trongsa.svg", alt: "Study of Trongsa Dzong", caption: "Trongsa Dzong, seat of the Trongsa Penlop — reference-based study, not a surveyed elevation." },
  };
  const [key, m] = found; const events = getContent().events.filter((e) => e.era === key);
  return (<div className={isMonochromeEra(key) ? "theme-mono" : ""}><article className="max-w-3xl mx-auto px-6 pt-16">
    <header className="text-center">
      <p className="label">Era {key}</p><h1 className="font-display text-5xl md:text-7xl mt-3">{m.title}</h1>
      <div className="ornament my-6"><i /></div>
      <p className="label">{m.years}</p>
    </header>
    <p className="dropcap mt-10 text-xl">{m.blurb}</p>
    {ERA_PLATE[key] && <Plate {...ERA_PLATE[key]} />}
    <hr className="hr-double my-12" />
    {events.length === 0 && <p className="italic text-center">No records for this era have been researched yet. This is a documented research gap, not a claim that nothing happened.</p>}
    <ScrollReveal>
      <ol>{events.map((e) => (<li key={e.id} data-reveal className="grid md:grid-cols-[9rem_1fr] gap-x-8 gap-y-1 py-8 border-t border-rule">
        <p className="font-display text-3xl text-rubric md:text-right">{e.start.slice(0, 4)}{e.end ? <span className="text-xl">–{e.end.slice(0, 4)}</span> : null}
          <span className="block label text-sm">{e.datePrecision === "year" || e.datePrecision === "day" ? "" : e.datePrecision}</span></p>
        <div><h2 className="font-display text-3xl"><Link className="hover:underline underline-offset-4" href={`/archive/${e.slug}`}>{e.title}</Link></h2>
          <p className="my-2">{e.summary}</p><ClassBadges list={e.classification} /><StatusBadge s={e.editorialStatus} /></div>
      </li>))}</ol>
    </ScrollReveal></article></div>);
}
