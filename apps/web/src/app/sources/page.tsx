import { getContent } from "@/lib/content";
import { PageHero, Reveal } from "@/components/story";
export const metadata = { title: "Source registry" };
export default function Sources() {
  const { sources } = getContent();
  return (<>
    <PageHero kicker="Source registry" title="Where the records come from" lead="“Metadata and summary only” means we link and write our own summaries; we never copy text we have no right to reproduce." />
    <div className="px-[7vw] pb-24"><Reveal stagger={0.05} className="grid xl:grid-cols-2 2xl:grid-cols-3 gap-3">{sources.map((s) => (
      <div key={s.id} className="panel !p-5 grid md:grid-cols-[1fr_auto] gap-2"><div><p className="font-display text-2xl">{s.url ? <a className="link" href={s.url} rel="noreferrer noopener">{s.title}</a> : s.title}</p>
        <p className="text-sm opacity-80">{s.author ? `${s.author}${s.year ? `, ${s.year}` : ""} · ` : ""}{s.type}</p></div>
        <div className="text-sm md:text-right"><p className="label">{s.reuse}</p><p className="opacity-70">{s.robotsProbe}</p></div></div>))}</Reveal></div></>);
}
