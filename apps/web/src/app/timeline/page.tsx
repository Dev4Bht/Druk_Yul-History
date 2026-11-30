import Link from "next/link";
import { getContent } from "@/lib/content";
import { ClassBadges } from "@/components/Badges";
export const metadata = { title: "Timeline" };
export default function Timeline() {
  const { events } = getContent();
  return (<div className="max-w-3xl mx-auto px-6 pt-16">
    <header className="text-center"><p className="label">Chronology</p><h1 className="font-display text-6xl mt-2">Dated Records</h1>
      <div className="ornament my-6"><i /></div><p className="italic">Dates carry the precision the sources support; traditional dates are approximate.</p></header>
    <ol className="mt-12">{events.map((e) => (<li key={e.id} className="grid grid-cols-[7.5rem_1fr] gap-6 py-5 border-t border-rule">
      <p className="font-display text-2xl text-rubric text-right">{e.start}{e.end ? `–${e.end.slice(0, 4)}` : ""}<span className="block label text-sm">{e.datePrecision === "approximate" ? "approx." : ""}</span></p>
      <div><Link href={`/archive/${e.slug}`} className="font-display text-2xl hover:underline underline-offset-4">{e.title}</Link><ClassBadges list={e.classification} /></div></li>))}</ol></div>);
}
