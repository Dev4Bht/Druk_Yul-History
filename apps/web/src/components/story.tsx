"use client";
/** Shared storytelling pieces. GSAP/ScrollTrigger only; content is in the DOM and readable without JS or with reduced motion. */
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
const reduced = () => typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Fades/rises its children into view as they scroll in; `stagger` animates direct children one after another. */
export function Reveal({ children, className = "", y = 40, stagger = 0, delay = 0, as: As = "div" }: { children: React.ReactNode; className?: string; y?: number; stagger?: number; delay?: number; as?: any }) {
  const el = useRef<HTMLElement>(null);
  useEffect(() => {
    if (reduced() || !el.current) return; gsap.registerPlugin(ScrollTrigger);
    let kids = Array.from(el.current.children); if (kids.length === 1 && /^(OL|UL)$/.test(kids[0].tagName)) kids = Array.from(kids[0].children);
    const t = stagger ? kids : el.current;
    const tw = gsap.fromTo(t, { opacity: 0, y }, { opacity: 1, y: 0, duration: 1, ease: "power3.out", stagger, delay, scrollTrigger: { trigger: el.current, start: "top 88%", once: true } });
    return () => { tw.scrollTrigger?.kill(); tw.kill(); };
  }, [y, stagger, delay]);
  return <As ref={el} className={className}>{children}</As>;
}

/** Heading whose words slide up out of a mask on load. */
export function WordTitle({ text, className = "" }: { text: string; className?: string }) {
  const el = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (reduced() || !el.current) return;
    const tw = gsap.fromTo(el.current.querySelectorAll("[data-w]"), { yPercent: 115 }, { yPercent: 0, duration: 1.2, ease: "power4.out", stagger: 0.09, delay: 0.15 });
    return () => { tw.kill(); };
  }, [text]);
  return <h1 ref={el} className={className}>{text.split(" ").map((w, i) => <span key={i} className="inline-block overflow-hidden align-bottom pr-[.25em] pb-[.1em]"><span data-w className="inline-block will-change-transform">{w}</span></span>)}</h1>;
}

/** A statement whose words brighten one by one as you scroll through it (scrubbed). */
export function ScrubText({ text, className = "" }: { text: string; className?: string }) {
  const el = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    if (reduced() || !el.current) return; gsap.registerPlugin(ScrollTrigger);
    const w = el.current.querySelectorAll("[data-s]");
    const tw = gsap.fromTo(w, { opacity: 0.14 }, { opacity: 1, stagger: 0.12, ease: "none", scrollTrigger: { trigger: el.current, start: "top 82%", end: "bottom 38%", scrub: true } });
    return () => { tw.scrollTrigger?.kill(); tw.kill(); };
  }, [text]);
  return <p ref={el} className={className}>{text.split(" ").map((w, i) => <span key={i} data-s className="inline-block mr-[.28em]">{w}</span>)}</p>;
}

/** Number that counts up when it scrolls into view. */
export function Counter({ to, className = "" }: { to: number; className?: string }) {
  const el = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (!el.current) return; if (reduced()) { el.current.textContent = String(to); return; } gsap.registerPlugin(ScrollTrigger);
    const o = { v: 0 }; const tw = gsap.to(o, { v: to, duration: 1.6, ease: "power2.out", scrollTrigger: { trigger: el.current, start: "top 90%", once: true }, onUpdate: () => { if (el.current) el.current.textContent = String(Math.round(o.v)); } });
    return () => { tw.scrollTrigger?.kill(); tw.kill(); };
  }, [to]);
  return <span ref={el} className={className}>{to}</span>;
}

/** Card that tilts toward the pointer. */
export function Tilt({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const el = useRef<HTMLDivElement>(null);
  const move = (e: React.PointerEvent) => { const r = el.current!.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5; el.current!.style.transform = `perspective(900px) rotateY(${x * 9}deg) rotateX(${-y * 9}deg) translateZ(0)`; };
  const leave = () => { if (el.current) el.current.style.transform = ""; };
  return <div ref={el} onPointerMove={reduced() ? undefined : move} onPointerLeave={leave} className={`transition-transform duration-300 ease-out will-change-transform ${className}`}>{children}</div>;
}

/** Full-height opening for a page: kicker, masked title, ornament, lead, scroll cue. Optional background photo with parallax. */
export function PageHero({ kicker, title, lead, photo, children }: { kicker: string; title: string; lead?: string; photo?: { file: string; caption: string; credit: string } | null; children?: React.ReactNode }) {
  const bg = useRef<HTMLImageElement>(null);
  useEffect(() => {
    if (reduced() || !bg.current) return; gsap.registerPlugin(ScrollTrigger);
    const tw = gsap.to(bg.current, { yPercent: 14, scale: 1.14, ease: "none", scrollTrigger: { trigger: bg.current.parentElement, start: "top top", end: "bottom top", scrub: true } });
    return () => { tw.scrollTrigger?.kill(); tw.kill(); };
  }, []);
  return (
    <header className="relative min-h-[78svh] flex items-end overflow-hidden px-[7vw] pb-[9vh] pt-36">
      {photo && <div aria-hidden className="absolute inset-0 -z-0"><img ref={bg} src={photo.file} alt="" className="w-full h-full object-cover opacity-45" /><div className="absolute inset-0" style={{ background: "linear-gradient(180deg, rgba(5,5,8,.5), rgba(5,5,8,.92))" }} /></div>}
      <div className="relative max-w-4xl">
        <p className="label !text-[color:var(--rubric)]">{kicker}</p>
        <WordTitle text={title} className="font-display text-6xl md:text-8xl leading-[1.02] mt-3" />
        <div className="ornament !justify-start my-6 !text-[color:var(--rubric)]"><i /></div>
        {lead && <p className="text-xl md:text-2xl max-w-2xl opacity-90">{lead}</p>}
        {children}
      </div>
      {photo && <p className="absolute bottom-3 right-4 text-[11px] opacity-70 max-w-md text-right">{photo.caption}. {photo.credit}</p>}
      <p aria-hidden className="absolute bottom-4 left-1/2 -translate-x-1/2 label animate-pulse max-md:hidden">Scroll</p>
    </header>
  );
}
export const Panel = ({ children, className = "" }: { children: React.ReactNode; className?: string }) => <section className={`panel ${className}`}>{children}</section>;
