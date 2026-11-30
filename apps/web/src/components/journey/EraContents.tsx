import Link from "next/link";
import { isMonochromeEra } from "@druk-yul/design-system";
import { ERA_META, getContent } from "@/lib/content";
import { PageHero, Reveal } from "@/components/story";
export default function EraContents() {
  const { events } = getContent();
  return (<><PageHero kicker="The Journey" title="Contents" lead="Nine eras of Bhutanese history, as readable text." />
    <div className="px-[7vw] pb-24 max-w-4xl"><Reveal stagger={0.08}><ol>
      {Object.entries(ERA_META).map(([k, m]) => { const n = events.filter((e) => e.era === k).length; return (
        <li key={k} className="grid grid-cols-[4.5rem_1fr_auto] gap-4 items-baseline py-5 border-t border-rule">
          <span className={`font-display text-4xl ${isMonochromeEra(k) ? "" : "text-rubric"}`}>{k}</span>
          <div><h2 className="font-display text-3xl"><Link className="hover:underline underline-offset-4" href={`/journey/${m.slug}`}>{m.title}</Link></h2>
            <p className="italic opacity-80">{m.blurb}</p></div>
          <span className="label whitespace-nowrap text-right">{m.years}<br />{n} record{n === 1 ? "" : "s"}</span>
        </li>); })}
    </ol></Reveal></div></>);
}
