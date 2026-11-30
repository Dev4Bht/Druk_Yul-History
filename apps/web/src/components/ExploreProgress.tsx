"use client";
import Link from "next/link";
import { useExplored } from "@/lib/explore";
/** "Explored n of 9 chapters" — each chapter is a lit seal; clicking one opens it. */
export default function ExploreProgress({ eras }: { eras: { key: string; slug: string; title: string }[] }) {
  const done = useExplored(), n = eras.filter((e) => done.includes(e.slug)).length;
  return (<div className="mt-8" aria-label={`Explored ${n} of ${eras.length} chapters`}>
    <p className="label mb-3">{n === eras.length ? "You have walked the whole journey" : `Explored ${n} of ${eras.length} chapters`}</p>
    <ol className="flex flex-wrap gap-2">{eras.map((e) => { const on = done.includes(e.slug); return (
      <li key={e.key}><Link href={`/journey/${e.slug}`} title={e.title} className={`grid place-items-center w-11 h-11 border font-display text-sm transition-all duration-500 ${on ? "bg-[#F4C430] text-[#191612] border-[#F4C430] shadow-[0_0_18px_rgba(244,196,48,.55)]" : "border-[color:var(--rule-strong)] hover:bg-white/10"}`}><span className="sr-only">{on ? "Explored: " : ""}{e.title} · </span>{e.key}</Link></li>); })}</ol>
  </div>);
}
