/** Synthesised ambience (no samples, so no licensing question): mountain wind + river water. Off until the user opts in. */
export interface Ambience { setOn(on: boolean): void; update(wind: number, water: number): void; dispose(): void }
export function createAmbience(): Ambience {
  const ctx = new AudioContext();
  const master = ctx.createGain(); master.gain.value = 0; master.connect(ctx.destination);
  const noise = (type: "brown" | "white") => {
    const len = ctx.sampleRate * 4, buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0); let last = 0;
    for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1; if (type === "white") d[i] = w * 0.5; else { last = (last + 0.02 * w) / 1.02; d[i] = last * 3.5; } }
    const s = ctx.createBufferSource(); s.buffer = buf; s.loop = true; s.start(); return s;
  };
  // wind: brown noise, low-passed, with a slow gust LFO
  const windG = ctx.createGain(), windF = ctx.createBiquadFilter(); windF.type = "lowpass"; windF.frequency.value = 420;
  noise("brown").connect(windF).connect(windG).connect(master);
  const lfo = ctx.createOscillator(), lfoG = ctx.createGain(); lfo.frequency.value = 0.12; lfoG.gain.value = 140; lfo.connect(lfoG).connect(windF.frequency); lfo.start();
  // river: band-passed white noise
  const riverG = ctx.createGain(), riverF = ctx.createBiquadFilter(); riverF.type = "bandpass"; riverF.frequency.value = 900; riverF.Q.value = 0.6;
  noise("white").connect(riverF).connect(riverG).connect(master);
  let on = false;
  return {
    setOn(v) { on = v; ctx.resume(); master.gain.setTargetAtTime(v ? 0.6 : 0, ctx.currentTime, 0.4); },
    update(wind, water) { if (!on) return; windG.gain.setTargetAtTime(0.25 + wind * 0.5, ctx.currentTime, 0.3); riverG.gain.setTargetAtTime(water * 0.12, ctx.currentTime, 0.3); },
    dispose() { ctx.close(); },
  };
}
export type Profile = "auto" | "ultra" | "balanced" | "lite";
export const PROFILE_CFG = { ultra: { dpr: 1.5, motes: 70, mist: 2 }, balanced: { dpr: 1, motes: 30, mist: 1 } } as const;
/** Auto-recommend a profile from device capability (brief §18). */
export function recommendProfile(): "ultra" | "balanced" | "lite" {
  const n = navigator as any, cores = n.hardwareConcurrency ?? 4, mem = n.deviceMemory ?? 4, small = window.innerWidth < 700;
  if (n.connection?.saveData || mem <= 1) return "lite";
  if (small || cores <= 4 || mem <= 2) return "balanced";
  return "ultra";
}
