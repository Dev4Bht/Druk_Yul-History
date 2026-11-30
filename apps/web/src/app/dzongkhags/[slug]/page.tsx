/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { notFound } from "next/navigation";
import { DZONGKHAGS, PLACE_DZONGKHAG } from "@/lib/dzongkhags";
import { photoForDzongkhag } from "@/lib/photos";
import PhotoFigure from "@/components/PhotoFigure";
import { getContent } from "@/lib/content";
import { PageHero, Reveal } from "@/components/story";
export function generateStaticParams() { return DZONGKHAGS.map((d) => ({ slug: d.slug })); }
export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params; const d = DZONGKHAGS.find((x) => x.slug === slug); if (!d) notFound();
  const c = getContent();
  const places = c.places.filter((p) => PLACE_DZONGKHAG[p.slug] === d.slug);
  const events = c.events.filter((e) => e.places.some((id) => places.some((p) => p.id === id)));
  return (<div>
    <PageHero kicker="Dzongkhag" title={d.name} lead={d.building + (d.verify ? " — the intended building is still to be verified." : "")} />
    <article className="px-[7vw] pb-28 lg:columns-2 2xl:columns-3 gap-8 [&>*]:mb-8 [&>*]:break-inside-avoid">
    {(() => { const ph = photoForDzongkhag(d.slug); return ph ? <Reveal><PhotoFigure photo={ph} alt={`${d.building}, present-day photograph`} /></Reveal> : null; })()}
    <Reveal className="panel"><h2 className="font-display text-3xl">History</h2>
    <p className="my-3 italic">The history of {d.name} has not yet been researched for this archive. This is a documented gap, not a claim that there is none.</p></Reveal>
    {events.length > 0 && <Reveal className="panel"><h2 className="font-display text-3xl">Related records</h2>
      <ul className="list-disc pl-6">{events.map((e) => <li key={e.id}><Link className="link" href={`/archive/${e.slug}`}>{e.title}</Link> <span className="opacity-70">({e.start.slice(0, 4)}, draft)</span></li>)}</ul></Reveal>}
    {places.length > 0 && <p className="mt-6 text-sm">Places in the archive: {places.map((p) => p.name).join(", ")}.</p>}
    <p className="mt-10 text-center"><Link className="link" href="/dzongkhags">← All dzongkhags</Link></p>
  </article></div>);
}
