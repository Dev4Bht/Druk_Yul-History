"use client";
import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { world } from "@/lib/world";
/** Binds this page's scroll to the shared world: `era` is where the camera starts (0..9, 0.5 = centre of Era I), `span` how many eras it travels over the page. */
export default function PageScroll({ era = 1, span = 0.8 }: { era?: number; span?: number }) {
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const st = ScrollTrigger.create({ start: 0, end: "max", onUpdate: (self) => { gsap.to(world, { p: (era + self.progress * span) / 9, duration: 1.2, ease: "power3.out", overwrite: true }); } });
    gsap.to(world, { p: (era + st.progress * span) / 9, duration: 1.6, ease: "power2.inOut", overwrite: true });   // glide to this page's place in the world
    return () => st.kill();
  }, [era, span]);
  return null;
}
