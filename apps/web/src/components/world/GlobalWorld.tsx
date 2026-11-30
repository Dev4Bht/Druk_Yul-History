"use client";
import dynamic from "next/dynamic";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { recommendProfile, type Profile } from "@/components/journey/audio";
import { WORLD_CFG } from "@/components/journey/scene/WorldScene";
import { getEff, setWorldMode, useWorldMode, world } from "@/lib/world";
const WorldScene = dynamic(() => import("@/components/journey/scene/WorldScene"), { ssr: false });

/** The persistent living background (fixed, behind everything). Lives in the root layout so it survives navigation: pages feel like places in one world. */
export default function GlobalWorld() {
  const path = usePathname(), mode = useWorldMode();
  useEffect(() => {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches, saveData = (navigator as any).connection?.saveData === true;
    let gl2 = false; try { gl2 = !!document.createElement("canvas").getContext("webgl2"); } catch {}
    let saved: Profile = "auto"; try { saved = (localStorage.getItem("druk-profile") as Profile) || "auto"; } catch {}
    const e = saved === "auto" ? recommendProfile() : saved;
    setWorldMode(reduced || saveData || !gl2 || e === "lite" ? "reading" : "immersive", e === "balanced" ? "balanced" : "ultra");
  }, []);
  // Home: the same 3D valley, flown automatically (slow forward glide, then an endless gentle drift) so the front door is a place, not a picture.
  useEffect(() => {
    if (path !== "/" || mode !== "immersive") return;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches; let raf = 0; const t0 = performance.now();
    const loop = (now: number) => { const t = (now - t0) / 1000, glide = 1 - Math.exp(-t / 7); world.p = 0.575 + 0.03 * glide + 0.012 * Math.sin(t * 0.06) * (calm ? 0.2 : 1); raf = requestAnimationFrame(loop); };
    raf = requestAnimationFrame(loop); return () => cancelAnimationFrame(raf);
  }, [path, mode]);
  const show = path === "/journey" || path === "/";            // the valley belongs to the Journey alone; every other page has its own world (see Backdrop)
  const journey = true;
  if (!show) return null;                       // other pages have their own world (Backdrop); a solid layer here would hide it
  return (
    <div aria-hidden className="fixed inset-0 -z-10 bg-[#07070a]">
      {show && mode === "immersive" && <WorldScene state={world} cfg={WORLD_CFG[getEff()]} />}
      {show && mode === "reading" && <div className="absolute inset-0" style={{ background: "radial-gradient(ellipse at 70% 20%, #1c2336 0%, #07070a 70%)" }} />}
      {!journey && <div className="absolute inset-0" style={{ background: "linear-gradient(180deg, rgba(5,5,8,.6), rgba(5,5,8,.8))" }} />}
    </div>
  );
}
