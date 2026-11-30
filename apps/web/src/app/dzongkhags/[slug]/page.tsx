/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { notFound } from "next/navigation";
import { DZONGKHAGS, PLACE_DZONGKHAG, artUrl, DZ_CAPTION } from "@/lib/dzongkhags";
import { getContent } from "@/lib/content";
export function generateStaticParams() { return DZONGKHAGS.map((d) => ({ slug: d.slug })); }
export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params; const d = DZONGKHAGS.find((x) => x.slug === slug); if (!d) notFound();
  const c = getContent();
  const places = c.places.filter((p) => PLACE_DZONGKHAG[p.slug] === d.slug);
  const events = c.events.filter((e) => e.places.some((id) => places.some((p) => p.id === id)));
  return (<div className="theme-mono"><article className="max-w-3xl mx-auto px-6 pt-16">
    <header className="text-center"><p className="label">Dzongkhag</p><h1 className="font-display text-6xl mt-2">{d.name}</h1><div className="ornament my-6"><i /></div>
      <p className="label">{d.building}</p>{d.verify && <p className="italic text-sm">The intended building is still to be verified.</p>}</header>
    {d.art ? <figure className="my-8"><div className="border border-rule p-4"><img src={artUrl(d.art)} alt={`Study of ${d.building}`} className="w-full h-auto" /></div><figcaption className="text-sm italic text-center mt-2 opacity-80">{DZ_CAPTION}</figcaption></figure>
      : <p className="italic text-center my-8 border border-rule p-6">No artwork yet for this district’s dzong.</p>}
    <h2 className="font-display text-3xl">History</h2>
    <p className="my-3 italic">The history of {d.name} has not yet been researched for this archive. This is a documented gap, not a claim that there is none.</p>
    {events.length > 0 && <><h2 className="font-display text-3xl mt-8">Related records</h2>
      <ul className="list-disc pl-6">{events.map((e) => <li key={e.id}><Link className="link" href={`/archive/${e.slug}`}>{e.title}</Link> <span className="opacity-70">({e.start.slice(0, 4)}, draft)</span></li>)}</ul></>}
    {places.length > 0 && <p className="mt-6 text-sm">Places in the archive: {places.map((p) => p.name).join(", ")}.</p>}
    <p className="mt-10 text-center"><Link className="link" href="/dzongkhags">← All dzongkhags</Link></p>
  </article></div>);
}
