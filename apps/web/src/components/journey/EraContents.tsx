import Link from "next/link";
import { isMonochromeEra } from "@druk-yul/design-system";
import { ERA_META, getContent } from "@/lib/content";
export default function EraContents() {
  const { events } = getContent();
  return (<div className="max-w-3xl mx-auto px-6 pt-16">
    <header className="text-center"><p className="label">The Journey</p><h1 className="font-display text-6xl mt-2">Contents</h1>
      <div className="ornament my-6"><i /></div><p className="italic">Nine eras of Bhutanese history</p></header>
    <ol className="mt-12">
      {Object.entries(ERA_META).map(([k, m]) => { const n = events.filter((e) => e.era === k).length; return (
        <li key={k} className="grid grid-cols-[4.5rem_1fr_auto] gap-4 items-baseline py-5 border-t border-rule">
          <span className={`font-display text-4xl ${isMonochromeEra(k) ? "" : "text-rubric"}`}>{k}</span>
          <div><h2 className="font-display text-3xl"><Link className="hover:underline underline-offset-4" href={`/journey/${m.slug}`}>{m.title}</Link></h2>
            <p className="italic opacity-80">{m.blurb}</p></div>
          <span className="label whitespace-nowrap text-right">{m.years}<br />{n} record{n === 1 ? "" : "s"}</span>
        </li>); })}
    </ol></div>);
}
