/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { DZONGKHAGS, artUrl } from "@/lib/dzongkhags";
export const metadata = { title: "Dzongkhags" };
export default function Dzongkhags() {
  const done = DZONGKHAGS.filter((d) => d.art).length;
  return (<div className="theme-mono"><div className="max-w-5xl mx-auto px-6 pt-16">
    <header className="text-center"><p className="label">Regional directory</p><h1 className="font-display text-6xl mt-2">The Twenty Dzongkhags</h1>
      <div className="ornament my-6"><i /></div>
      <p className="italic max-w-2xl mx-auto">Each district’s principal dzong, as listed in the project’s checklist. District histories have <strong>not yet been researched</strong>; this directory will grow only with sourced records. Artwork exists for {done} of 20.</p></header>
    <ul className="mt-12 grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {DZONGKHAGS.map((d) => (<li key={d.slug} className="border border-rule">
        <Link href={`/dzongkhags/${d.slug}`} className="block hover:bg-black/5">
          <div className="aspect-[3/2] flex items-center justify-center p-3 border-b border-rule">
            {d.art ? <img src={artUrl(d.art)} alt={`Study of ${d.building}`} loading="lazy" className="w-full h-full object-contain" /> : <span className="italic text-sm opacity-70">Artwork pending</span>}
          </div>
          <div className="p-4"><h2 className="font-display text-2xl">{d.name}</h2>
            <p className="text-sm">{d.building}{d.verify && <em className="block opacity-70">building to be verified</em>}</p></div>
        </Link></li>))}
    </ul></div></div>);
}
