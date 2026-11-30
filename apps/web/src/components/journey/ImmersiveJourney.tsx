"use client";
/* eslint-disable @next/next/no-img-element */
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { createAmbience, type Ambience, type Profile } from "./audio";
import { clamp, eraFloat, panelOpacity, smooth } from "./engine";
import { world, useWorldMode } from "@/lib/world";
export interface JourneyPhoto { file: string; title: string; pageUrl: string; author: string | null; licence: string; caption: string; width: number; height: number }
export interface JourneyEra { photo?: JourneyPhoto | null; key: string; slug: string; title: string; years: string; blurb: string; records: { title: string; start: string; slug: string; cls: string }[] }

/** GSAP/ScrollTrigger is the single scroll controller. It owns `state.p`; the WebGL world and the DOM layers only read it. */
export default function ImmersiveJourney({ eras, fallback }: { eras: JourneyEra[]; fallback: React.ReactNode }) {
  const N = eras.length;
  const wrap = useRef<HTMLDivElement>(null), flags = useRef<HTMLImageElement>(null);
  const intro = useRef<HTMLDivElement>(null), photoEls = useRef<(HTMLElement | null)[]>([]), cursor = useRef<HTMLDivElement>(null), panels = useRef<(HTMLDivElement | null)[]>([]), railDots = useRef<(HTMLButtonElement | null)[]>([]);
  const state = world;                                   // shared with the persistent WebGL scene in the root layout
  const mode = useWorldMode();
  const [profile, setProfile] = useState<Profile>("auto"), [sound, setSound] = useState(false);
  const amb = useRef<Ambience | null>(null), soundOn = useRef(false);

  useEffect(() => { try { setProfile((localStorage.getItem("druk-profile") as Profile) || "auto"); } catch {} }, []);
  const pick = (p: Profile) => { try { localStorage.setItem("druk-profile", p); } catch {} location.reload(); };
  const toggleSound = () => { if (!amb.current) amb.current = createAmbience(); const on = !soundOn.current; soundOn.current = on; amb.current.setOn(on); setSound(on); };
  useEffect(() => () => { amb.current?.dispose(); }, []);

  useEffect(() => {
    if (mode !== "immersive") return;
    gsap.registerPlugin(ScrollTrigger);
    const st = ScrollTrigger.create({ trigger: wrap.current!, start: "top top", end: "bottom bottom",
      onUpdate: (self) => { gsap.to(state, { p: self.progress, duration: 1.1, ease: "power3.out", overwrite: true }); } });
    state.p = st.progress;
    const mouse = { x: -200, y: -200, cx: -200, cy: -200 }; const mv = (ev: PointerEvent) => { mouse.x = ev.clientX; mouse.y = ev.clientY; }; window.addEventListener("pointermove", mv);
    // word-masked headings: each word slides up out of an overflow mask, staggered, as its era arrives
    const words = panels.current.map((el) => el ? [...el.querySelectorAll<HTMLElement>("[data-w]")] : []);
    const tick = (time: number) => {
      const e = eraFloat(state.p, N); if (intro.current) intro.current.style.opacity = String(1 - smooth(e / 0.38));
      const ra = smooth((e - 2.7) / 0.5) * (1 - smooth((e - 5.2) / 0.5));
      amb.current?.update(0.3 + 0.7 * Math.abs(Math.sin(e * 1.3)) * (e > 3.6 && e < 5.2 ? 1.2 : 0.7), ra);
      panels.current.forEach((el, i) => { if (!el) return; const o = panelOpacity(e, i), d = e - (i + 0.5);
        el.style.opacity = String(Math.min(1, o * 1.6)); el.style.pointerEvents = o > 0.6 ? "auto" : "none"; el.setAttribute("aria-hidden", o > 0.15 ? "false" : "true");
        el.style.transform = `translate3d(0,${(-d * 60).toFixed(1)}px,0)`;
        words[i].forEach((w, k) => { const r = clamp(o * 2.6 - k * 0.1); w.style.transform = `translate3d(0,${((1 - smooth(r)) * 115).toFixed(1)}%,0)`; });
        el.querySelectorAll<HTMLElement>("[data-fade]").forEach((f, k) => { f.style.opacity = String(clamp(o * 1.6 - 0.25 - k * 0.06)); }); });
      eras.forEach((_, i) => { const el = photoEls.current[i]; if (!el) return; const o = panelOpacity(e, i), d = e - (i + 0.5), sat = smooth((e - 5) / 0.8);
        el.style.opacity = String(Math.min(1, o * 1.5)); el.style.transform = `translate3d(${(d * 90).toFixed(1)}px,${(-d * 120).toFixed(1)}px,0) rotate(${(d * 2).toFixed(2)}deg)`;
        const im = el.querySelector("img") as HTMLElement | null; if (im) { im.style.transform = `scale(${(1.14 - Math.min(1, Math.max(0, o)) * 0.08 + Math.sin(time * 0.15 + i) * 0.01).toFixed(3)}) translate3d(${(-d * 30).toFixed(1)}px,0,0)`; im.style.filter = `grayscale(${(1 - sat).toFixed(2)}) contrast(1.05)`; } });
      const cu = cursor.current; if (cu) { cu.style.transform = `translate3d(${mouse.cx.toFixed(1)}px,${mouse.cy.toFixed(1)}px,0) translate(-50%,-50%)`; mouse.cx += (mouse.x - mouse.cx) * 0.14; mouse.cy += (mouse.y - mouse.cy) * 0.14; }
      const fl = flags.current; if (fl) { const a = smooth((e - 7.1) / 0.4) * (1 - smooth((e - 7.95) / 0.3)); fl.style.opacity = String(a * 0.9); fl.style.transform = `translate(-50%,0) skewX(${Math.sin(time * 1.1) * 1.4}deg) translateY(${Math.sin(time * 1.7) * 3}px)`; }
      const cur = clamp(Math.floor(e), 0, N - 1); railDots.current.forEach((b, i) => { if (b) b.dataset.active = String(i === cur); });
    };
    gsap.ticker.add(tick); ScrollTrigger.refresh();
    return () => { gsap.ticker.remove(tick); st.kill(); window.removeEventListener("pointermove", mv); };
  }, [mode, N, state]);

  const goTo = (i: number) => { const el = wrap.current; if (!el) return; const total = el.offsetHeight - window.innerHeight; window.scrollTo({ top: el.offsetTop + ((i + 0.5) / N) * total, behavior: "smooth" }); };
  if (mode === "reading") return <>{fallback}<p className="text-center text-sm my-8">Lite / reduced-motion view. <button className="link" onClick={() => pick("auto")}>Switch to the immersive journey</button></p></>;
  return (
    <div ref={wrap} style={{ height: `${N * 190 + 100}vh` }} className="relative">
      <div className="stage sticky top-0 h-svh overflow-hidden text-fg">
        <img ref={flags} src="/art/bg/prayer-flag-sky.svg" alt="" aria-hidden className="absolute top-0 left-1/2 w-[110vw] max-w-none pointer-events-none"
          style={{ opacity: 0, clipPath: "inset(0 0 70% 0)", WebkitMaskImage: "linear-gradient(to bottom,#000 14%,transparent 29%)", maskImage: "linear-gradient(to bottom,#000 14%,transparent 29%)" }} />
        <div aria-hidden className="absolute inset-0 pointer-events-none" style={{ background: "linear-gradient(90deg, rgba(5,5,8,.58) 0%, rgba(5,5,8,.22) 38%, transparent 62%)" }} />
        <div ref={intro} aria-hidden className="absolute inset-0 z-[3] flex flex-col items-center justify-center text-center px-6 pointer-events-none">
          <p className="label !text-[#F4C430] animate-[introIn_1.4s_.2s_both]">Through the Ages</p>
          <p className="font-display text-6xl md:text-9xl tracking-[0.3em] mt-3 animate-[introIn_1.6s_.4s_both]" style={{ textShadow: "0 4px 60px rgba(0,0,0,.8)" }}>DRUK YUL</p>
          <p lang="dz" className="dz text-3xl md:text-5xl text-[#F4C430] mt-2 animate-[introIn_1.6s_.8s_both]">འབྲུག་ཡུལ།</p>
          <p className="mt-10 text-base md:text-lg max-w-md animate-[introIn_1.6s_1.2s_both]" style={{ textShadow: "0 1px 14px rgba(0,0,0,.8)" }}>Nine chapters, from the earliest traces to a living nation. Scroll to begin.</p>
          <span className="mt-8 block w-px h-14 bg-[#F4C430] origin-top animate-[introLine_1.8s_1.6s_infinite]" />
        </div>
        {eras.map((e, i) => (
          <div key={e.key} ref={(el) => { panels.current[i] = el; }} className="absolute inset-0 flex items-center px-[7vw]" style={{ opacity: i === 0 ? 1 : 0 }}>
            {e.photo && <figure ref={(el) => { photoEls.current[i] = el; }} className="absolute right-[7vw] top-1/2 -mt-[19vh] w-[34vw] max-w-[540px] max-md:hidden will-change-transform" style={{ opacity: 0 }}>
              <div className="overflow-hidden border border-[#C5A059]/70 p-2 bg-black/40 shadow-[0_30px_80px_rgba(0,0,0,.6)]"><div className="overflow-hidden aspect-[4/3]"><img src={e.photo.file} alt={e.photo.caption} loading="lazy" className="w-full h-full object-cover will-change-transform" /></div></div>
              <figcaption className="mt-2 text-[11px] leading-snug text-[#F2E8D5]/85">{e.photo.caption}. Photo: {e.photo.author ?? "unknown"} · <a className="underline" href={e.photo.pageUrl} rel="noreferrer noopener">{e.photo.licence}</a> via Wikimedia Commons</figcaption></figure>}
            <section className="max-w-xl" aria-labelledby={`era-${e.key}`}>
              <p data-fade className="label !text-[#F4C430]">Era {e.key} · {e.years}</p>
              <h2 id={`era-${e.key}`} className="font-display text-5xl md:text-7xl mt-2 leading-[1.02]" style={{ textShadow: "0 2px 28px rgba(0,0,0,.55)" }}>
                {e.title.split(" ").map((w, k) => <span key={k} className="inline-block overflow-hidden align-bottom pr-[.25em] pb-[.08em]"><span data-w className="inline-block will-change-transform">{w}</span></span>)}</h2>
              <div data-fade className="ornament !justify-start my-5 !text-[#F4C430]"><i /></div>
              <p data-fade className="text-lg md:text-xl" style={{ textShadow: "0 1px 14px rgba(0,0,0,.7)" }}>{e.blurb}</p>
              {e.records.length > 0 && <ul data-fade className="mt-5 space-y-1 text-base">
                {e.records.map((r) => <li key={r.slug}><a className="underline underline-offset-4 decoration-[#F4C430]/70 hover:decoration-[#F4C430]" href={`/archive/${r.slug}`}><span className="font-display text-xl text-[#F4C430] mr-2">{r.start.slice(0, 4)}</span>{r.title}</a> <em className="opacity-70 text-sm">· {r.cls}</em></li>)}</ul>}
              <p data-fade className="mt-6"><a className="btn btn-ghost !py-2 !px-5 text-sm" href={`/journey/${e.slug}`}>Read this chapter</a></p>
            </section>
          </div>))}
        <div ref={cursor} aria-hidden className="pointer-events-none fixed left-0 top-0 z-20 w-40 h-40 rounded-full mix-blend-screen max-md:hidden" style={{ background: "radial-gradient(circle, rgba(244,196,48,.22) 0%, rgba(244,196,48,0) 65%)" }} />
        <nav aria-label="Eras" className="absolute right-4 top-1/2 -translate-y-1/2 flex flex-col gap-1.5 z-10 max-md:right-auto max-md:left-1/2 max-md:-translate-x-1/2 max-md:top-auto max-md:bottom-14 max-md:translate-y-0 max-md:flex-row max-md:gap-1">
          {eras.map((e, i) => <button key={e.key} ref={(el) => { railDots.current[i] = el; }} onClick={() => goTo(i)} aria-label={`Go to Era ${e.key}: ${e.title}`}
            className="font-display text-sm w-8 h-8 max-md:w-9 max-md:h-9 max-md:text-[11px] border border-[#C5A059]/60 text-[#F2E8D5] data-[active=true]:bg-[#F2E8D5] data-[active=true]:text-[#191612]">{e.key}</button>)}
        </nav>
        <p aria-hidden className="absolute bottom-5 left-1/2 -translate-x-1/2 max-md:hidden label !text-[#F2E8D5]/80 animate-pulse">Scroll to fly through time · move the cursor to stir the land</p>
        <div className="absolute bottom-4 right-5 flex flex-wrap items-center gap-3 text-xs z-10">
          <button onClick={toggleSound} aria-pressed={sound} className="px-3 py-1 bg-black/50 shadow-[inset_0_0_0_1px_rgba(197,160,89,.7)]">Sound: {sound ? "on" : "off"}</button>
          <label className="flex items-center gap-1">Quality
            <select value={profile} onChange={(e) => pick(e.target.value as Profile)} className="bg-black/60 border border-[#C5A059]/70 px-1 py-0.5">
              <option value="auto">Auto</option><option value="ultra">Ultra</option><option value="balanced">Balanced</option><option value="lite">Lite (reading)</option></select></label>
          <a className="underline opacity-80" href="/journey/contents">Read as contents</a></div>
      </div>
    </div>
  );
}
