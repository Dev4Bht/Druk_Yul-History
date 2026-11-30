/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { notFound } from "next/navigation";
import { DZONGKHAGS, PLACE_DZONGKHAG, artUrl, DZ_CAPTION } from "@/lib/dzongkhags";
import { getContent } from "@/lib/content";
import { PageHero, Reveal } from "@/components/story";
export function generateStaticParams() { return DZONGKHAGS.map((d) => ({ slug: d.slug })); }
export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params; const d = DZONGKHAGS.find((x) => x.slug === slug); if (!d) notFound();
  const c = getContent();
  const places = c.places.filter((p) => PLACE_DZONGKHAG[p.slug] === d.slug);
  const events = c.events.filter((e) => e.places.some((id) => places.some((p) => p.id === id)));
  return (<div className="theme-mono">
    <PageHero kicker="Dzongkhag" title={d.name} lead={d.building + (d.verify ? " — the intended building is still to be verified." : "")} />
    <article className="px-[7vw] pb-28 max-w-4xl space-y-8">
    {d.art ? <Reveal><figure><div className="panel"><img src={artUrl(d.art)} alt={`Study of ${d.building}`} className="w-full h-auto" /></div><figcaption className="text-sm italic text-center mt-2 opacity-80">{DZ_CAPTION}</figcaption></figure></Reveal>
      : <p className="italic panel">No artwork yet for this district’s dzong.</p>}
    <Reveal className="panel"><h2 className="font-display text-3xl">History</h2>
    <p className="my-3 italic">The history of {d.name} has not yet been researched for this archive. This is a documented gap, not a claim that there is none.</p></Reveal>
    {events.length > 0 && <Reveal className="panel"><h2 className="font-display text-3xl">Related records</h2>
      <ul className="list-disc pl-6">{events.map((e) => <li key={e.id}><Link className="link" href={`/archive/${e.slug}`}>{e.title}</Link> <span className="opacity-70">({e.start.slice(0, 4)}, draft)</span></li>)}</ul></Reveal>}
    {places.length > 0 && <p className="mt-6 text-sm">Places in the archive: {places.map((p) => p.name).join(", ")}.</p>}
    <p className="mt-10 text-center"><Link className="link" href="/dzongkhags">← All dzongkhags</Link></p>
  </article></div>);
}
