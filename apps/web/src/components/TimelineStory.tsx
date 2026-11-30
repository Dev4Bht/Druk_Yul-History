"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Reveal } from "./story";
export interface TLItem { id: string; slug: string; title: string; start: string; end: string | null; era: string; eraTitle: string; precision: string; summary: string; cls: string }
/** Sticky giant year on the left changes as each record scrolls to centre; the world behind flies through the eras. */
export default function TimelineStory({ items }: { items: TLItem[] }) {
  const [cur, setCur] = useState(0), big = useRef<HTMLDivElement>(null), rows = useRef<(HTMLElement | null)[]>([]);
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const sts = rows.current.map((r, i) => r && ScrollTrigger.create({ trigger: r, start: "top 55%", end: "bottom 55%", onToggle: (s) => { if (s.isActive) setCur(i); } }));
    return () => sts.forEach((s) => s && s.kill());
  }, [items.length]);
  useEffect(() => { if (big.current && !matchMedia("(prefers-reduced-motion: reduce)").matches) gsap.fromTo(big.current, { yPercent: 18, opacity: 0.2 }, { yPercent: 0, opacity: 1, duration: 0.7, ease: "power3.out" }); }, [cur]);
  const it = items[cur];
  return (
    <div className="grid md:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] gap-10 px-[7vw]">
      <div className="max-md:hidden"><div className="sticky top-[24vh]">
        <p className="label">{it.eraTitle}</p>
        <div ref={big} className="font-display text-[11vw] leading-none text-rubric">{it.start.slice(0, 4)}</div>
        <p className="label mt-2">{it.end ? `to ${it.end.slice(0, 4)} · ` : ""}{it.precision === "approximate" ? "approximate" : `precision: ${it.precision}`}</p>
      </div></div>
      <ol className="space-y-[18vh] pb-[20vh]">
        {items.map((e, i) => (
          <li key={e.id} ref={(el) => { rows.current[i] = el; }}>
            <Reveal className="panel" y={60}>
              <p className="label md:hidden">{e.start.slice(0, 4)} · {e.eraTitle}</p>
              <h2 className="font-display text-3xl md:text-4xl"><Link className="hover:underline underline-offset-4" href={`/archive/${e.slug}`}>{e.title}</Link></h2>
              <p className="my-3">{e.summary}</p>
              <p className="label italic">{e.cls}</p>
            </Reveal>
          </li>))}
      </ol>
    </div>
  );
}
