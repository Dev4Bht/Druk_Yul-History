import Link from "next/link";
import { getContent } from "@/lib/content";
import AtlasLoader from "./AtlasLoader";
export const metadata = { title: "Atlas" };
export default function Atlas() {
  const { places, events } = getContent();
  const data = places.filter((p) => p.coordinates).map((p) => {
    const ev = events.filter((e) => e.places.includes(p.id)).sort((a, b) => a.start.localeCompare(b.start))[0];
    return { id: p.id, slug: p.slug, name: p.name, type: p.placeType, lat: p.coordinates!.lat, lon: p.coordinates!.lon, summary: p.summary, classification: p.classification,
      earliest: ev ? parseInt(ev.start.slice(0, 4), 10) : null, earliestTitle: ev?.title ?? null, earliestSlug: ev?.slug ?? null };
  });
  return (<div className="max-w-5xl mx-auto px-6 pt-14"><p className="label">Atlas</p><h1 className="font-display text-5xl">Historical atlas (early build)</h1>
    <p className="my-3 max-w-3xl">The 20 dzongkhag outlines are <strong>present-day</strong> boundaries. No historical borders, trade or pilgrimage routes are drawn yet because reliable geographic evidence has not been sourced. Place positions are approximate.</p>
    <AtlasLoader places={data} />
    <h2 className="font-display text-2xl mt-8">Places (text list)</h2>
    <ul className="list-disc pl-6">{data.map((p) => <li key={p.id}>{p.name} — {p.type}, approx. {p.lat.toFixed(3)}, {p.lon.toFixed(3)}{p.earliestSlug && <> · <Link className="link" href={`/archive/${p.earliestSlug}`}>{p.earliestTitle}</Link></>}</li>)}</ul></div>);
}
