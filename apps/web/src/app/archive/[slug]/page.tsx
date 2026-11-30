import Link from "next/link";
import { notFound } from "next/navigation";
import { getContent } from "@/lib/content";
import { isMonochromeEra } from "@druk-yul/design-system";
import Plate, { DZONG_ART, ART_CAPTION } from "@/components/Plate";
import { ClassBadges, StatusBadge } from "@/components/Badges";
export function generateStaticParams() { return getContent().events.map((e) => ({ slug: e.slug })); }
export default async function Record({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params; const c = getContent(); const e = c.events.find((x) => x.slug === slug); if (!e) notFound();
  const people = c.people.filter((p) => e.people.includes(p.id)), places = c.places.filter((p) => e.places.includes(p.id));
  const related = c.events.filter((x) => e.related.includes(x.id) || x.related.includes(e.id));
  return (<div className={isMonochromeEra(e.era) ? "theme-mono" : ""}><article className="max-w-3xl mx-auto px-6 pt-14">
    <p className="label">{e.id} · Era {e.era} · {e.start}{e.end ? `–${e.end}` : ""} ({e.datePrecision})</p>
    <h1 className="font-display text-5xl">{e.title}</h1>
    <div className="flex gap-2 flex-wrap my-4"><ClassBadges list={e.classification} /><StatusBadge s={e.editorialStatus} /></div>
    {places.filter((p) => DZONG_ART[p.slug]).slice(0, 1).map((p) => <Plate key={p.id} src={DZONG_ART[p.slug]} alt={`Illustration of ${p.name}`} caption={`${p.name}. ${ART_CAPTION}`} />)}
    <p className="text-lg">{e.summary}</p><p className="mt-4">{e.description}</p>
    {e.disputeNote && <p className="mt-4 border border-saffron p-3"><strong>Dispute note:</strong> {e.disputeNote}</p>}
    <div className="rule my-8" />
    <dl className="grid grid-cols-[10rem_1fr] gap-y-2">
      <dt className="label">People</dt><dd>{people.length ? people.map((p) => <span key={p.id} className="mr-3">{p.name} <em className="opacity-70">({p.role})</em></span>) : "—"}</dd>
      <dt className="label">Places</dt><dd>{places.length ? places.map((p) => <span key={p.id} className="mr-3">{p.name}</span>) : "—"}</dd>
      <dt className="label">Related</dt><dd>{related.length ? related.map((r) => <Link key={r.id} className="link mr-3" href={`/archive/${r.slug}`}>{r.title}</Link>) : "—"}</dd>
      <dt className="label">Licence</dt><dd>{e.licence.holder} — {e.licence.licence}</dd>
      <dt className="label">Last verified</dt><dd>{e.lastVerified ?? "not yet verified"}</dd>
      <dt className="label">Dzongkha title</dt><dd>{e.dzongkha?.verified ? e.dzongkha.text : "not yet reviewed"}</dd>
    </dl>
    <h2 className="font-display text-2xl mt-8">Citations</h2>
    <ul className="list-disc pl-6">{e.citations.map((ci, i) => { const s = c.sources.find((x) => x.id === ci.sourceId)!; return (
      <li key={i}>{s.author ? `${s.author}, ` : ""}<em>{s.title}</em>{s.year ? ` (${s.year})` : ""} — pages: {ci.pages ?? "not yet verified"}{s.url && <> · <a className="link" href={s.url}>source</a></>}</li>); })}</ul>
  </article></div>);
}
