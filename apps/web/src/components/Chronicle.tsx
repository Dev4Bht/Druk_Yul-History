import Link from "next/link";
import { ClassBadges, StatusBadge } from "@/components/Badges";
import { Reveal } from "@/components/story";
import { STORY } from "@/lib/story";
import type { EventRecordT } from "@druk-yul/historical-schema";
const MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];
const whenLabel = (e: EventRecordT) => { const [y, m, d] = e.start.split("-"); if (e.datePrecision === "century") return "13th century"; if (e.datePrecision === "day" && m && d) return `${+d} ${MONTHS[+m - 1]}`; if (e.datePrecision === "month" && m) return MONTHS[+m - 1]; return e.end ? `to ${e.end.slice(0, 4)}` : e.datePrecision === "approximate" ? "approximately" : ""; };
const yearLabel = (e: EventRecordT) => (e.datePrecision === "century" ? "1200s" : e.start.slice(0, 4));
/** An era told as a story: lede, then each moment as prose beside its year, with provenance under every paragraph. */
export default function Chronicle({ era, events }: { era: string; events: EventRecordT[] }) {
  const s = STORY[era]; if (!s) return null;
  return (<div className="max-w-6xl">
    <Reveal><p className="dropcap font-display text-3xl md:text-5xl leading-[1.25] max-w-4xl">{s.lede}</p></Reveal>
    <div className="relative mt-20 md:pl-6">
      {s.beats.length > 0 && <span aria-hidden className="absolute left-0 top-2 bottom-2 w-px bg-[color:var(--rule-strong)] max-md:hidden" />}
      {s.beats.map((b) => { const e = events.find((x) => x.slug === b.slug); if (!e) return null; const tradition = e.classification.includes("religious-tradition"); return (
        <Reveal key={b.slug} className="grid md:grid-cols-[12rem_1fr] gap-x-12 gap-y-3 mb-24">
          <div className="md:sticky md:top-28 self-start">
            <p className="font-display text-6xl md:text-7xl text-rubric leading-none">{yearLabel(e)}</p>
            <p className="label mt-2">{whenLabel(e)}</p>
          </div>
          <div>
            {tradition && <p className="label mb-2">As tradition tells it</p>}
            <p className="text-xl md:text-2xl leading-[1.75] max-w-3xl">{b.text}</p>
            <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-1"><ClassBadges list={e.classification} /><StatusBadge s={e.editorialStatus} />
              <Link href={`/archive/${e.slug}`} className="link text-base">The record — {e.title} →</Link></div>
          </div></Reveal>); })}
    </div>
    <Reveal className="panel max-w-3xl"><p className="label">What we do not yet know</p><p className="mt-2 text-lg italic">{s.unknown}</p></Reveal>
  </div>);
}
