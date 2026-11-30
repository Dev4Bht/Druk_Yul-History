/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { EXHIBITS } from "@/lib/museum";
export const metadata = { title: "Museum" };
export default function Museum() {
  return (<div className="max-w-5xl mx-auto px-6 pt-16">
    <header className="text-center"><p className="label">The Heritage Museum</p><h1 className="font-display text-6xl mt-2">Exhibits</h1><div className="ornament my-6"><i /></div>
      <p className="italic max-w-2xl mx-auto">Rotate and inspect provisional models of dzongs. Every model is <strong>generic massing</strong>, not a measured reconstruction; each exhibit states this and names what is still needed. {EXHIBITS.length} exhibits so far; the full brief lists many more (see the museum plan in the docs).</p></header>
    <ul className="mt-12 grid sm:grid-cols-3 gap-6">{EXHIBITS.map((e) => (<li key={e.slug} className="border border-rule">
      <Link href={`/museum/${e.slug}`} className="block hover:bg-black/5"><div className="aspect-[3/2] p-3 border-b border-rule flex items-center"><img src={e.art} alt="" className="w-full" /></div>
        <div className="p-4"><h2 className="font-display text-2xl">{e.name}</h2><p className="text-sm">{e.location} · provisional 3D</p></div></Link></li>))}</ul>
  </div>);
}
