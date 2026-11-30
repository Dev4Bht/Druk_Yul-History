import Vibe from "@/components/backdrop/Vibe";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isMonochromeEra } from "@druk-yul/design-system";
import { ERA_META, eraBySlug, getContent } from "@/lib/content";
import { photoForEra, resetPhotoPicks } from "@/lib/photos";
import { PageHero, Reveal } from "@/components/story";
import ExploreProgress from "@/components/ExploreProgress";
import NextChapter from "@/components/NextChapter";
import { ClassBadges, StatusBadge } from "@/components/Badges";
const ERA_IDX: Record<string, number> = { I: 0, II: 1, III: 2, IV: 3, V: 4, VI: 5, VII: 6, VIII: 7, IX: 8 };
export function generateStaticParams() { return Object.values(ERA_META).map((m) => ({ era: m.slug })); }
export default async function Era({ params }: { params: Promise<{ era: string }> }) {
  const { era } = await params; const found = eraBySlug(era); if (!found) notFound();
  const [key, m] = found; const list = Object.entries(ERA_META).map(([k, v]) => ({ key: k, slug: v.slug, title: v.title, years: v.years })), i = list.findIndex((x) => x.key === key); const events = getContent().events.filter((e) => e.era === key);
  resetPhotoPicks(); const ph = photoForEra(key);
  return (<div className={isMonochromeEra(key) ? "theme-mono" : ""}>{isMonochromeEra(key) && <Vibe sat={0} />}
    <PageHero kicker={`Era ${key} · ${m.years}`} title={m.title} lead={m.blurb}
      photo={ph ? { file: ph.file, caption: ph.caption, credit: `Photo: ${ph.author ?? "unknown"} · ${ph.licence} via Wikimedia Commons` } : null} />
    <article className="px-[7vw] pb-28">
      {events.length === 0 && <Reveal className="panel italic">No records for this era have been researched yet. This is a documented research gap, not a claim that nothing happened.</Reveal>}
      <Reveal stagger={0.12} className="grid xl:grid-cols-2 2xl:grid-cols-3 gap-8">{events.map((e) => (
        <div key={e.id} className="panel grid md:grid-cols-[8rem_1fr] gap-x-8 gap-y-2">
          <p className="font-display text-4xl text-rubric md:text-right">{e.start.slice(0, 4)}{e.end ? <span className="text-xl">–{e.end.slice(0, 4)}</span> : null}</p>
          <div><h2 className="font-display text-3xl"><Link className="hover:underline underline-offset-4" href={`/archive/${e.slug}`}>{e.title}</Link></h2>
            <p className="my-2">{e.summary}</p><ClassBadges list={e.classification} /><StatusBadge s={e.editorialStatus} /></div></div>))}</Reveal>
      <NextChapter next={list[i + 1]} prev={list[i - 1]} /><ExploreProgress eras={list} />
    </article></div>);
}
