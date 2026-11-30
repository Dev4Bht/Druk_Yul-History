import Link from "next/link";
import { getContent } from "@/lib/content";
import AtlasLoader from "./AtlasLoader";
import { PageHero, Reveal } from "@/components/story";
export const metadata = { title: "Atlas" };
export default function Atlas() {
  const { places, events } = getContent();
  const data = places.filter((p) => p.coordinates).map((p) => {
    const ev = events.filter((e) => e.places.includes(p.id)).sort((a, b) => a.start.localeCompare(b.start))[0];
    return { id: p.id, slug: p.slug, name: p.name, type: p.placeType, lat: p.coordinates!.lat, lon: p.coordinates!.lon, summary: p.summary, classification: p.classification,
      earliest: ev ? parseInt(ev.start.slice(0, 4), 10) : null, earliestTitle: ev?.title ?? null, earliestSlug: ev?.slug ?? null };
  });
  return (<>
    <PageHero kicker="Atlas" title="Historical atlas" lead="The 20 dzongkhag outlines are present-day boundaries. No historical borders, trade or pilgrimage routes are drawn yet — reliable geographic evidence has not been sourced. Place positions are approximate." />
    <div className="px-[7vw] pb-28 max-w-[1700px]"><Reveal><AtlasLoader places={data} /></Reveal>
    <Reveal className="panel mt-10"><h2 className="font-display text-3xl">Places (text list)</h2>
    <ul className="list-disc pl-6">{data.map((p) => <li key={p.id}>{p.name} — {p.type}, approx. {p.lat.toFixed(3)}, {p.lon.toFixed(3)}{p.earliestSlug && <> · <Link className="link" href={`/archive/${p.earliestSlug}`}>{p.earliestTitle}</Link></>}</li>)}</ul></Reveal></div></>);
}
