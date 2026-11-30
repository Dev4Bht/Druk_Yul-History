"use client";
import * as THREE from "three";
import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { FRAG, VERT, kindForPath, type Kind } from "./shaders";
import { getEff, useWorldMode } from "@/lib/world";
import { vibe } from "@/lib/vibe";

/** One lightweight renderer for every page that isn't the Journey. It swaps between nine distinct shader worlds by route (cross-faded), reads scroll + pointer, and pauses when hidden. */
export default function Backdrop() {
  const path = usePathname(), kind = kindForPath(path), mode = useWorldMode();
  const cv = useRef<HTMLCanvasElement>(null), api = useRef<{ set: (k: Kind | null) => void } | null>(null);
  useEffect(() => {
    if (mode !== "immersive" || !cv.current) return;
    const canvas = cv.current, r = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: "high-performance" });
    const scene = new THREE.Scene(), cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), geo = new THREE.PlaneGeometry(2, 2);
    const U = { uTime: { value: 0 }, uScroll: { value: 0 }, uSat: { value: 1 }, uRes: { value: new THREE.Vector2(1, 1) }, uMouse: { value: new THREE.Vector2(0.5, 0.5) } };
    const mats = new Map<Kind, THREE.ShaderMaterial>(), mesh = new THREE.Mesh(geo, undefined); scene.add(mesh); mesh.frustumCulled = false;
    const matFor = (k: Kind) => { let m = mats.get(k); if (!m) { m = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG[k], uniforms: U, depthTest: false, depthWrite: false }); mats.set(k, m); } return m; };
    const small = innerWidth < 768 || matchMedia("(pointer: coarse)").matches, still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const scale = getEff() === "balanced" || small ? 0.5 : 0.75; // phones: half resolution, ~30fps
    const size = () => { const w = Math.max(2, Math.floor(innerWidth * scale)), h = Math.max(2, Math.floor(innerHeight * scale)); r.setPixelRatio(1); r.setSize(w, h, false); U.uRes.value.set(w, h); };
    size(); addEventListener("resize", size);
    const mouse = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5 }; const mv = (e: PointerEvent) => { mouse.tx = e.clientX / innerWidth; mouse.ty = 1 - e.clientY / innerHeight; }; addEventListener("pointermove", mv);
    let raf = 0, on = true, cur: Kind | null = null;
    const set = (k: Kind | null) => { if (k === cur) return; canvas.style.opacity = "0"; setTimeout(() => { cur = k; if (k) mesh.material = matFor(k); canvas.style.opacity = k ? "1" : "0"; }, 380); };
    api.current = { set };
    let last = 0; const t0 = performance.now(); const loop = () => {
      raf = requestAnimationFrame(loop); if (!on || !cur) return;
      const now = performance.now(); if (small && now - last < 33) return; last = now;
      const sy = scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight);
      mouse.x += (mouse.tx - mouse.x) * 0.06; mouse.y += (mouse.ty - mouse.y) * 0.06;
      U.uTime.value = ((performance.now() - t0) / 1000) * (still ? 0.35 : 1); // reduce-motion: keep a gentle drift, never freeze U.uScroll.value += (sy - U.uScroll.value) * 0.08; U.uSat.value += (vibe.sat - U.uSat.value) * 0.06; U.uMouse.value.set(mouse.x, mouse.y);
      r.render(scene, cam);
    };
    loop(); const vis = () => { on = !document.hidden; }; document.addEventListener("visibilitychange", vis);
    set(kindForPath(location.pathname));
    return () => { cancelAnimationFrame(raf); removeEventListener("resize", size); removeEventListener("pointermove", mv); document.removeEventListener("visibilitychange", vis); mats.forEach((m) => m.dispose()); geo.dispose(); r.dispose(); api.current = null; };
  }, [mode]);
  useEffect(() => { api.current?.set(kind); }, [kind]);
  return (<>
    <canvas ref={cv} aria-hidden className="fixed inset-0 -z-20 w-full h-full transition-opacity duration-500" style={{ opacity: 0, display: kind ? "block" : "none" }} />
    {kind && mode === "reading" && <div aria-hidden className="fixed inset-0 -z-20" style={{ background: "radial-gradient(ellipse at 70% 20%, #1c2336 0%, #07070a 70%)" }} />}
    {kind && <div aria-hidden className="fixed inset-0 -z-10 pointer-events-none" style={{ background: "linear-gradient(180deg, rgba(5,5,8,.26), rgba(5,5,8,.5))" }} />}
  </>);
}
