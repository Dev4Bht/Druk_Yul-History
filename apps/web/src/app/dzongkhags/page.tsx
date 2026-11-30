/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { DZONGKHAGS } from "@/lib/dzongkhags";
import { photoForDzongkhag } from "@/lib/photos";
import { PageHero, Reveal, Tilt } from "@/components/story";
export const metadata = { title: "Dzongkhags" };
export default function Dzongkhags() {
  return (<div>
    <PageHero kicker="Regional directory" title="The Twenty Dzongkhags" lead={`Each district’s principal dzong, as listed in the project’s checklist. District histories have not yet been researched.`} />
    <div className="px-[7vw] pb-28"><Reveal stagger={0.06} className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">{DZONGKHAGS.map((d) => (
      <Tilt key={d.slug}><Link href={`/dzongkhags/${d.slug}`} className="group panel block !p-0 overflow-hidden hover:border-[color:var(--rule-strong)]">
        {(() => { const ph = photoForDzongkhag(d.slug); return ph ? <div className="group aspect-[3/2] overflow-hidden border-b border-rule"><img src={ph.file} alt={`${d.building}, present-day photograph`} loading="lazy" className="w-full h-full object-cover transition-transform duration-[1400ms] ease-out group-hover:scale-110" /></div> : null; })()}
        <div className="p-5"><h2 className="font-display text-3xl">{d.name}</h2><p className="text-sm">{d.building}{d.verify && <em className="block opacity-70">building to be verified</em>}</p></div></Link></Tilt>))}</Reveal></div></div>);
}
