"use client";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/**
 * Reusable scroll engine: GSAP/ScrollTrigger is the ONLY thing animating these elements.
 * Content is server-rendered and visible by default; animation only enhances (no-JS and
 * reduced-motion visitors see everything immediately).
 *  - [data-reveal]  fades/rises into view as it enters
 *  - [data-line]    a vertical rule that draws as the chapter is scrolled
 */
export default function ScrollReveal({ children, className }: { children: React.ReactNode; className?: string }) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((el) =>
        gsap.from(el, { opacity: 0, y: 40, duration: 0.9, ease: "power2.out",
          scrollTrigger: { trigger: el, start: "top 85%", toggleActions: "play none none none" } }));
      const line = root.current?.querySelector<HTMLElement>("[data-line]");
      if (line) gsap.fromTo(line, { scaleY: 0 }, { scaleY: 1, ease: "none", transformOrigin: "top",
        scrollTrigger: { trigger: root.current, start: "top 70%", end: "bottom 80%", scrub: true } });
    }, root);
    return () => ctx.revert();
  }, []);
  return <div ref={root} className={`relative ${className ?? ""}`}>{children}</div>;
}
