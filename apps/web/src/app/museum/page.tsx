/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { photoForPlace } from "@/lib/photos";
import { EXHIBITS } from "@/lib/museum";
import { PageHero, Reveal, Tilt } from "@/components/story";
export const metadata = { title: "Museum" };
export default function Museum() {
  return (<>
    <PageHero kicker="The Heritage Museum" title="Exhibits" lead={`Rotate and inspect provisional models of dzongs. Every model is generic massing, not a measured reconstruction — each exhibit says so and names what is still needed. ${EXHIBITS.length} exhibits so far.`} />
    <div className="px-[7vw] pb-28"><Reveal stagger={0.1} className="grid sm:grid-cols-3 gap-6">{EXHIBITS.map((e) => (
      <Tilt key={e.slug}><Link href={`/museum/${e.slug}`} className="group panel block !p-0 overflow-hidden hover:border-[color:var(--rule-strong)]">
        {(() => { const ph = photoForPlace(e.slug); return ph ? <div className="group aspect-[3/2] overflow-hidden border-b border-rule"><img src={ph.file} alt={`${e.name}, present-day photograph`} loading="lazy" className="w-full h-full object-cover transition-transform duration-[1400ms] ease-out group-hover:scale-110" /></div> : null; })()}
        <div className="p-5"><h2 className="font-display text-3xl">{e.name}</h2><p className="text-sm">{e.location} · provisional 3D</p></div></Link></Tilt>))}</Reveal></div></>);
}
