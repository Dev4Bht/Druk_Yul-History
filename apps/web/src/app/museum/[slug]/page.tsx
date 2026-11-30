import Link from "next/link";
import { notFound } from "next/navigation";
import { EXHIBITS, exhibitBySlug, ACCURACY, CREDITS } from "@/lib/museum";
import { getContent } from "@/lib/content";
import PhotoFigure from "@/components/PhotoFigure";
import { photoForPlace } from "@/lib/photos";
import ViewerLoader from "@/components/museum/ViewerLoader";
import { PageHero, Reveal } from "@/components/story";
import { ClassBadges, StatusBadge } from "@/components/Badges";
export function generateStaticParams() { return EXHIBITS.map((e) => ({ slug: e.slug })); }
export default async function Exhibit({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params; const ex = exhibitBySlug(slug); if (!ex) notFound();
  const c = getContent(); const place = c.places.find((p) => p.id === ex.placeId)!;
  const events = c.events.filter((e) => ex.eventIds.includes(e.id));
  const srcIds = [...new Set([...place.citations, ...events.flatMap((e) => e.citations)].map((x) => x.sourceId))];
  return (<>
    <PageHero kicker={`Exhibit · ${ex.location}`} title={ex.name} lead="Drag to rotate, scroll to zoom, tap the i markers. A provisional model — not measured, not a reconstruction." />
    <article className="px-[5vw] pb-28 max-w-[1700px] mx-auto">
    {(() => { const ph = photoForPlace(ex.slug); return (<div className={`grid gap-8 items-start ${ph ? "lg:grid-cols-2" : ""}`}>
      {ph && <Reveal><PhotoFigure photo={ph} alt={`${ex.name}, present-day photograph`} /></Reveal>}
      <Reveal><ViewerLoader exhibit={ex} /></Reveal></div>); })()}
    <Reveal stagger={0.08} className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mt-10 [&>section]:h-full">
      <section className="panel"><h2 className="font-display text-3xl">Historical background</h2><p className="mt-2">{place.summary}</p><div className="mt-2"><ClassBadges list={place.classification} /><StatusBadge s={place.editorialStatus} /></div></section>
      <section className="panel"><h2 className="font-display text-3xl">Location</h2><p className="mt-2">{ex.location} dzongkhag. {ex.locationNote}</p>
        {place.coordinates && <p className="text-sm italic">Approx. {place.coordinates.lat.toFixed(3)}, {place.coordinates.lon.toFixed(3)} (unverified).</p>}</section>
      <section className="panel"><h2 className="font-display text-3xl">Construction period</h2>
        {events.length ? <ul className="mt-2 space-y-1">{events.map((e) => <li key={e.id}><span className="font-display text-xl text-rubric mr-2">{e.start}{e.end ? `–${e.end}` : ""}</span><Link className="link" href={`/archive/${e.slug}`}>{e.title}</Link> <em className="opacity-70 text-sm">({e.datePrecision}; draft)</em></li>)}</ul> : <p className="italic">Not yet researched.</p>}</section>
      <section className="panel"><h2 className="font-display text-3xl">Important developments</h2>
        <p className="mt-2 italic">Only those in the archive so far: {events.length ? events.map((e) => e.title).join("; ") : "none"}. Further developments have not yet been researched.</p></section>
      <section className="panel lg:col-span-2"><h2 className="font-display text-3xl">Architectural features (general)</h2>
        <ul className="mt-2 space-y-2 lg:columns-2 lg:gap-10 [&>li]:break-inside-avoid">{ex.hotspots.map((h) => <li key={h.id}><strong>{h.label}.</strong> {h.text}</li>)}</ul></section>
      <section className="panel"><h2 className="font-display text-3xl">Sources</h2>
        <ul className="list-disc pl-6 mt-2 text-sm">{srcIds.map((id) => { const s = c.sources.find((x) => x.id === id)!; return <li key={id}>{s.author ? `${s.author}, ` : ""}<em>{s.title}</em>{s.year ? ` (${s.year})` : ""} — pages not yet verified</li>; })}</ul></section>
      <section className="panel"><h2 className="font-display text-3xl">Reconstruction accuracy</h2><p className="mt-2 border border-rule p-3">{ACCURACY}</p></section>
      <section className="panel"><h2 className="font-display text-3xl">Asset credits</h2><p className="mt-2 text-sm">{CREDITS}</p></section>
    </Reveal>
    <p className="mt-10 text-center"><Link className="link" href="/museum">← All exhibits</Link></p>
  </article></>);
}
