/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { DZONGKHAGS, artUrl } from "@/lib/dzongkhags";
import { PageHero, Reveal, Tilt } from "@/components/story";
export const metadata = { title: "Dzongkhags" };
export default function Dzongkhags() {
  const done = DZONGKHAGS.filter((d) => d.art).length;
  return (<div className="theme-mono">
    <PageHero kicker="Regional directory" title="The Twenty Dzongkhags" lead={`Each district’s principal dzong, as listed in the project’s checklist. District histories have not yet been researched. Artwork exists for ${done} of 20.`} />
    <div className="px-[7vw] pb-28"><Reveal stagger={0.06} className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">{DZONGKHAGS.map((d) => (
      <Tilt key={d.slug}><Link href={`/dzongkhags/${d.slug}`} className="panel block !p-0 overflow-hidden hover:border-[color:var(--rule-strong)]">
        {d.art ? <div className="aspect-[3/2] flex items-center justify-center p-4 border-b border-rule"><img src={artUrl(d.art)} alt={`Study of ${d.building}`} loading="lazy" className="w-full h-full object-contain" /></div>
          : <div className="flex items-center justify-between px-5 pt-4 label !text-fg/60"><span>No. {String(DZONGKHAGS.indexOf(d) + 1).padStart(2, "0")}</span><span>Study to come</span></div>}
        <div className="p-5 min-h-24"><h2 className="font-display text-3xl">{d.name}</h2><p className="text-sm">{d.building}{d.verify && <em className="block opacity-70">building to be verified</em>}</p></div></Link></Tilt>))}</Reveal></div></div>);
}
