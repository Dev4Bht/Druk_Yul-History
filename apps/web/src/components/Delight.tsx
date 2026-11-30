"use client";
import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { markExplored, setLast } from "@/lib/explore";
/** Site-wide feel: gold scroll-progress line, a soft light that follows the cursor (mouse only), and silent progress tracking. */
export default function Delight() {
  const bar = useRef<HTMLDivElement>(null), glow = useRef<HTMLDivElement>(null), path = usePathname();
  useEffect(() => {
    const m = path.match(/^\/journey\/(?!contents)([^/]+)/); if (m) markExplored(m[1]);
    if (path !== "/") setLast(path, document.title.replace(" · DRUK YUL", "") || path);
  }, [path]);
  useEffect(() => {
    let raf = 0, tx = innerWidth / 2, ty = innerHeight / 2, x = tx, y = ty;
    const fine = matchMedia("(pointer: fine)").matches;
    const sc = () => { const h = document.documentElement.scrollHeight - innerHeight; if (bar.current) bar.current.style.transform = `scaleX(${h > 0 ? Math.min(1, scrollY / h) : 0})`; };
    const mv = (e: PointerEvent) => { tx = e.clientX; ty = e.clientY; if (glow.current) glow.current.style.opacity = "1"; };
    const loop = () => { raf = requestAnimationFrame(loop); x += (tx - x) * 0.12; y += (ty - y) * 0.12; if (glow.current) glow.current.style.transform = `translate3d(${x - 220}px,${y - 220}px,0)`; };
    addEventListener("scroll", sc, { passive: true }); addEventListener("resize", sc); sc();
    if (fine) { addEventListener("pointermove", mv); loop(); }
    return () => { cancelAnimationFrame(raf); removeEventListener("scroll", sc); removeEventListener("resize", sc); removeEventListener("pointermove", mv); };
  }, [path]);
  return (<>
    <div aria-hidden className="fixed top-0 left-0 right-0 h-[2px] z-[60] pointer-events-none"><div ref={bar} className="h-full origin-left bg-[#F4C430]" style={{ transform: "scaleX(0)", boxShadow: "0 0 12px #F4C430" }} /></div>
    <div aria-hidden ref={glow} className="fixed top-0 left-0 w-[440px] h-[440px] rounded-full pointer-events-none z-[5] opacity-0 transition-opacity duration-700 max-md:hidden" style={{ background: "radial-gradient(circle, rgba(244,196,48,.13), rgba(244,196,48,0) 62%)", mixBlendMode: "screen" }} />
  </>);
}
