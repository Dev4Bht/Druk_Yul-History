"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
const PRIMARY: [string, string][] = [["Journey", "/journey"], ["Timeline", "/timeline"], ["Archive", "/archive"], ["Atlas", "/atlas"], ["Museum", "/museum"]];
const ALL: [string, string, string][] = [["Journey", "/journey", "Fly through nine eras"], ["Timeline", "/timeline", "Dated records"], ["Archive", "/archive", "Search the sources"], ["Atlas", "/atlas", "Places and districts"], ["Museum", "/museum", "Inspect the dzongs"], ["Dzongkhags", "/dzongkhags", "The twenty districts"], ["Sources", "/sources", "Where it all comes from"], ["Methodology", "/methodology", "How we know"], ["Contribute", "/contribute", "Help us get it right"], ["About", "/about", "The project"]];
/** Floating bar on every page + a full-screen menu (ten links don't belong in a header). */
export default function Masthead() {
  const path = usePathname(), [open, setOpen] = useState(false), menu = useRef<HTMLDivElement>(null);
  useEffect(() => { setOpen(false); }, [path]);
  useEffect(() => {
    if (!menu.current) return;
    if (open) { document.body.style.overflow = "hidden"; gsap.fromTo(menu.current.querySelectorAll("[data-m]"), { yPercent: 60, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.8, ease: "power4.out", stagger: 0.05 }); }
    else document.body.style.overflow = "";
    const k = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false); window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k);
  }, [open]);
  return (<>
    <header className="stage fixed top-0 inset-x-0 z-50 flex items-center justify-between px-[4vw] py-4 text-fg" style={{ background: "linear-gradient(180deg, rgba(5,5,8,.75), rgba(5,5,8,0))" }}>
      <Link href="/" className="flex items-baseline gap-3"><span className="font-display text-2xl tracking-[0.35em] font-semibold">DRUK YUL</span><span lang="dz" className="dz text-lg text-rubric max-sm:hidden">འབྲུག་ཡུལ།</span></Link>
      <nav aria-label="Primary" className="flex items-center gap-6">
        <ul className="flex gap-6 label max-lg:hidden">{PRIMARY.map(([n, h]) => <li key={h}><Link href={h} aria-current={path === h ? "page" : undefined} className={`hover:underline underline-offset-4 ${path.startsWith(h) ? "!text-fg" : ""}`}>{n}</Link></li>)}</ul>
        <button onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="site-menu" className="label px-4 py-1.5 border border-[color:var(--rule-strong)] hover:bg-white/10">{open ? "Close" : "Menu"}</button>
      </nav>
    </header>
    <div ref={menu} id="site-menu" role="dialog" aria-modal="true" aria-label="Site menu" hidden={!open} className="stage fixed inset-0 z-40 overflow-y-auto px-[7vw] pt-28 pb-12 text-fg" style={{ background: "radial-gradient(ellipse at 80% 10%, rgba(35,76,131,.32), rgba(7,7,10,0) 60%), rgba(7,7,10,.93)", backdropFilter: "blur(6px)" }}>
      <ul className="grid md:grid-cols-2 gap-x-12">{ALL.map(([n, h, d], i) => (<li key={h} data-m className="py-2 border-b border-[color:var(--rule)]"><Link href={h} className="menu-link"><span className="text-base align-top mr-4 font-body opacity-60 tracking-widest">{String(i + 1).padStart(2, "0")}</span>{n}</Link><span className="label !text-fg/60 ml-12">{d}</span></li>))}</ul>
      <p className="mt-10 text-sm opacity-70 max-w-xl">A draft research edition: every record awaits editorial review. <Link className="link" href="/methodology">How records are made</Link>.</p>
    </div>
  </>);
}
