"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useWorldMode } from "@/lib/world";

const DURATION = 14; // seconds; see docs/ANIMATION_STORYBOARD.md
const ease = (x: number) => x * x * (3 - 2 * x);
const clamp = (x: number) => Math.min(1, Math.max(0, x));
const seg = (t: number, a: number, b: number) => ease(clamp((t - a) / (b - a)));

/** Smooth layered ridgeline: sum of seeded sinusoids -> soft, believable mountain massing (not random spikes). */
function ridgeY(seed: number, u: number) {
  const p = (n: number) => ((seed * 9301 + n * 49297) % 233280) / 233280 * Math.PI * 2;
  return 0.5 * Math.sin(u * 3.1 + p(1)) + 0.3 * Math.sin(u * 7.3 + p(2)) + 0.14 * Math.sin(u * 17 + p(3)) + 0.06 * Math.sin(u * 41 + p(4));
}
const RIDGES = [11, 23, 37, 51, 67];

export default function OpeningScene() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [t, setT] = useState(0);
  const [skipped, setSkipped] = useState(false);
  const [sound, setSound] = useState(false);
  const audio = useRef<{ ctx: AudioContext; gain: GainNode } | null>(null);
  const [ready, setReady] = useState(false);
  const reduced = useRef(false), wm = useWorldMode(), live3d = wm === "immersive";

  useEffect(() => {
    reduced.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced.current) { setT(DURATION); setSkipped(true); }
    setReady(true);
  }, []);

  // animation clock — single rAF, paused when hidden/offscreen/skipped
  useEffect(() => {
    if (!ready) return;
    // The intro plays on EVERY visit; afterwards the scene keeps drifting (the clock never stops). Reduced-motion: jump to the end, drift slowly.
    let raf = 0, last = performance.now(), el = reduced.current ? DURATION : 0;
    const loop = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000); last = now;
      if (jump.current) { el = Math.max(el, DURATION); jump.current = false; }
      el += dt * (reduced.current ? 0.25 : 1.6); setT(el);
      if (el >= DURATION && !marked.current) { marked.current = true; finish(); }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [ready]);

  const jump = useRef(false), marked = useRef(false);
  function finish() { try { localStorage.setItem("druk-intro-seen", "1"); } catch {} setSkipped(true); }
  const skip = () => { jump.current = true; };

  // draw
  useEffect(() => {
    const c = canvas.current; if (!c || live3d) return; const ctx = c.getContext("2d"); if (!ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = (c.width = c.clientWidth * dpr), h = (c.height = c.clientHeight * dpr);
    const tt = t;
    const sun = seg(tt, 5, 8.5), mount = seg(tt, 2, 5), fade = seg(tt, 0, 2), drift = tt * 12;
    ctx.fillStyle = "#0b0a08"; ctx.fillRect(0, 0, w, h);
    // sky
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, mix("#0b0a08", "#1b3558", sun * fade)); g.addColorStop(0.6, mix("#0b0a08", "#b5583a", sun * fade)); g.addColorStop(1, mix("#0b0a08", "#F4C430", sun * 0.9 * fade));
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    // sun glow
    const sy = h * (0.75 - 0.18 * sun);
    const rg = ctx.createRadialGradient(w * (0.62 + 0.015 * Math.sin(tt * 0.3)), sy, 0, w * 0.62, sy, h * (0.6 + 0.04 * Math.sin(tt * 0.9)));
    rg.addColorStop(0, `rgba(255,214,120,${0.75 * sun})`); rg.addColorStop(1, "rgba(255,214,120,0)");
    ctx.fillStyle = rg; ctx.fillRect(0, 0, w, h);
    // ridgelines back→front: far = tall, pale, hazy; near = low, dark
    RIDGES.forEach((seed, k) => {
      const base = h * (0.50 + k * 0.085) + Math.sin(tt * 0.35 + k * 1.3) * h * 0.006 * mount, amp = h * (0.20 - k * 0.022), a = mount * (0.45 + k * 0.14);
      ctx.beginPath(); ctx.moveTo(0, h);
      for (let i = 0; i <= 160; i++) { const u = i / 160; ctx.lineTo(u * w, base - amp * (0.55 + 0.5 * ridgeY(seed, u)) * mount); }
      ctx.lineTo(w, h); ctx.closePath();
      const gr = ctx.createLinearGradient(0, base - amp, 0, h);
      gr.addColorStop(0, mix("#0b0a08", ["#56648a", "#46547a", "#34405f", "#232c44", "#141a29"][k], a));
      gr.addColorStop(1, mix("#0b0a08", ["#2d3956", "#252f4a", "#1b2338", "#121828", "#0b0f19"][k], a));
      ctx.fillStyle = gr; ctx.fill();
      // soft mist between ridges: elliptical radial gradients, no rectangular edges
      if (k < 4) for (let j = 0; j < 2; j++) {
        const cx = ((drift * (0.8 + k * 0.3) + (k * 2 + j) * w * 0.55) % (w * 1.6)) - w * 0.3, cy = base + h * 0.03, r = h * 0.1;
        ctx.save(); ctx.translate(cx, cy); ctx.scale(4.5, 1);
        const mg = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
        mg.addColorStop(0, `rgba(242,226,200,${0.16 * mount * fade})`); mg.addColorStop(1, "rgba(242,226,200,0)");
        ctx.fillStyle = mg; ctx.fillRect(-r, -r, r * 2, r * 2); ctx.restore();
      }
    });
  }, [t, skipped, live3d]);

  function toggleSound() {
    if (!audio.current) {
      const ctx = new AudioContext(); const len = ctx.sampleRate * 4, buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
      let last = 0; for (let i = 0; i < len; i++) { last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02; d[i] = last * 3.5; } // brown noise "wind"
      const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true;
      const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 500;
      const gain = ctx.createGain(); gain.gain.value = 0; src.connect(lp).connect(gain).connect(ctx.destination); src.start();
      audio.current = { ctx, gain };
    }
    const a = audio.current, on = !sound; a.ctx.resume(); a.gain.gain.linearRampToValueAtTime(on ? 0.25 : 0, a.ctx.currentTime + 0.8); setSound(on);
  }
  useEffect(() => () => { audio.current?.ctx.close(); }, []);

  const titleIn = live3d ? seg(t, 2.4, 5) : seg(t, 5.2, 7.6), dzongIn = 0; // title arrives with the sun, not before it
  // Dragon: sweeps in large, then settles small in the upper right so it never covers the title.
  const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
  const dragonIn = skipped ? 1 : seg(t, 7.5, 10.5), settle = skipped ? 1 : seg(t, 10.8, 13);
  const dragonX = skipped ? 0 : (1 - dragonIn) * -30;
  return (
    <section className={`stage relative h-svh overflow-hidden text-fg ${live3d ? "" : "bg-bg"}`} aria-label="Opening">
      {live3d && <div aria-hidden className="absolute inset-0 pointer-events-none" style={{ background: "linear-gradient(180deg, rgba(5,5,8,.15) 0%, rgba(5,5,8,.05) 35%, rgba(5,5,8,.72) 100%)" }} />}
      <canvas ref={canvas} style={{ display: live3d ? "none" : "block" }} className="absolute inset-0 w-full h-full" role="img" aria-label="Animated Himalayan sunrise with layered mountains, mist and a distant dzong" />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <div className="absolute inset-0 flex flex-col items-center justify-end pb-[10svh] px-6 text-center" style={{ opacity: titleIn }}>
        <h1 className="font-display text-6xl md:text-8xl tracking-[0.25em] font-semibold">DRUK YUL</h1>
        <p lang="dz" className="dz text-3xl md:text-4xl mt-2 text-[#F4C430]">འབྲུག་ཡུལ།</p>
        <p className="font-display text-2xl md:text-3xl tracking-widest mt-1">Through the Ages</p>
        <div className="ornament w-72 my-5"><i /></div>
        <p className="max-w-xl">Discover the land, the legends and the legacy of the Thunder Dragon Kingdom.</p>
        <div className="flex flex-wrap gap-4 justify-center mt-7">
          <Link href="/journey" className="btn !bg-[#F2E8D5] !text-[#191612] hover:!bg-[#F4C430]">Begin the Journey</Link>
          <Link href="/archive" className="btn btn-ghost">Explore the Archive</Link>
        </div>
      </div>
      <div className="absolute top-8 right-8 flex gap-2 text-sm">
        <button onClick={toggleSound} aria-pressed={sound} className="px-3 py-1 text-sm bg-black/50 shadow-[inset_0_0_0_1px_rgba(197,160,89,.7)]">Sound: {sound ? "on" : "off"}</button>
        {t < DURATION && <button onClick={skip} className="px-3 py-1 text-sm bg-black/50 shadow-[inset_0_0_0_1px_rgba(197,160,89,.7)]">Skip intro</button>}
      </div>
      {live3d && <p aria-hidden className="absolute bottom-5 left-1/2 -translate-x-1/2 label !text-fg/60 animate-[introIn_1.6s_4.5s_both]">Move your cursor to stir the land</p>}
      <div aria-hidden className="absolute inset-4 pointer-events-none shadow-[inset_0_0_0_1px_rgba(197,160,89,.6)]" />
      
    </section>
  );
}
function mix(a: string, b: string, t: number) { const pa = hex(a), pb = hex(b); return `rgb(${pa.map((v, i) => Math.round(v + (pb[i] - v) * t)).join(",")})`; }
function hex(s: string) { return [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16)); }
