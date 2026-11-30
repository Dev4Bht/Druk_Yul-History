import Vibe from "@/components/backdrop/Vibe";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isMonochromeEra } from "@druk-yul/design-system";
import { getContent } from "@/lib/content";
import { PageHero, Reveal } from "@/components/story";
import PhotoFigure from "@/components/PhotoFigure";
import { photoForPlace } from "@/lib/photos";
import { ClassBadges, StatusBadge } from "@/components/Badges";
const ERA_IDX: Record<string, number> = { I: 0, II: 1, III: 2, IV: 3, V: 4, VI: 5, VII: 6, VIII: 7, IX: 8 };
export function generateStaticParams() { return getContent().events.map((e) => ({ slug: e.slug })); }
export default async function Record({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params; const c = getContent(); const e = c.events.find((x) => x.slug === slug); if (!e) notFound();
  const people = c.people.filter((p) => e.people.includes(p.id)), places = c.places.filter((p) => e.places.includes(p.id));
  const related = c.events.filter((x) => e.related.includes(x.id) || x.related.includes(e.id));
  return (<div className={isMonochromeEra(e.era) ? "theme-mono" : ""}>{isMonochromeEra(e.era) && <Vibe sat={0} />}
    <PageHero kicker={`${e.start}${e.end ? `–${e.end}` : ""} · Era ${e.era} · ${e.datePrecision}`} title={e.title} lead={e.summary}>
      <div className="mt-6 space-y-1"><ClassBadges list={e.classification} /><StatusBadge s={e.editorialStatus} /></div></PageHero>
    <article className="px-[7vw] pb-28 lg:columns-2 2xl:columns-3 gap-8 [&>*]:mb-8 [&>*]:break-inside-avoid">
      {places.filter((p) => photoForPlace(p.slug)).slice(0, 1).map((p) => <Reveal key={p.id}><PhotoFigure photo={photoForPlace(p.slug)!} alt={`${p.name}, present-day photograph`} className="max-w-2xl" /></Reveal>)}
      <Reveal className="panel"><p className="text-lg">{e.description}</p>
        {e.disputeNote && <p className="mt-4 border border-[color:var(--rule-strong)] p-3"><strong>Dispute note:</strong> {e.disputeNote}</p>}</Reveal>
      <Reveal className="panel"><dl className="grid grid-cols-[10rem_1fr] gap-y-2">
        <dt className="label">People</dt><dd>{people.length ? people.map((p) => <span key={p.id} className="mr-3">{p.name} <em className="opacity-70">({p.role})</em></span>) : "—"}</dd>
        <dt className="label">Places</dt><dd>{places.length ? places.map((p) => <span key={p.id} className="mr-3">{p.name}</span>) : "—"}</dd>
        <dt className="label">Related</dt><dd>{related.length ? related.map((r) => <Link key={r.id} className="link mr-3" href={`/archive/${r.slug}`}>{r.title}</Link>) : "—"}</dd>
        <dt className="label">Licence</dt><dd>{e.licence.holder} — {e.licence.licence}</dd>
        <dt className="label">Last verified</dt><dd>{e.lastVerified ?? "not yet verified"}</dd>
        <dt className="label">Dzongkha title</dt><dd>{e.dzongkha?.verified ? e.dzongkha.text : "not yet reviewed"}</dd></dl></Reveal>
      <Reveal className="panel"><h2 className="font-display text-3xl">Citations</h2>
        <ul className="list-disc pl-6 mt-2">{e.citations.map((ci, i) => { const s = c.sources.find((x) => x.id === ci.sourceId)!; return (
          <li key={i}>{s.author ? `${s.author}, ` : ""}<em>{s.title}</em>{s.year ? ` (${s.year})` : ""} — pages: {ci.pages ?? "not yet verified"}{s.url && <> · <a className="link" href={s.url}>source</a></>}</li>); })}</ul></Reveal>
    </article></div>);
}
