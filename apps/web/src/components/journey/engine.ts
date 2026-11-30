/** Pure maths + palettes for the immersive journey. No DOM here, so it is unit-testable. */
export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const smooth = (x: number) => { x = clamp(x); return x * x * (3 - 2 * x); };
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export type RGB = [number, number, number];
export const hex = (s: string): RGB => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16)) as RGB;
export const mix = (a: RGB, b: RGB, t: number): RGB => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
export const css = (c: RGB, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
/** Desaturate towards luminance: sat 0 = black-and-white (the old days), 1 = full colour. */
export const desat = (c: RGB, sat: number): RGB => { const g = c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11; return mix([g, g, g], c, sat); };

export const COLOUR_STARTS_AT_ERA_INDEX = 5; // Era VI (the monarchy). Eras I–V (index 0–4) are monochrome.
export const saturation = (e: number) => smooth((e - COLOUR_STARTS_AT_ERA_INDEX) / 0.8);

export interface Pal { top: RGB; bottom: RGB; sun: RGB; sunY: number; fog: number }
const P = (top: string, bottom: string, sun: string, sunY: number, fog: number): Pal => ({ top: hex(top), bottom: hex(bottom), sun: hex(sun), sunY, fog });
export const PAL: Pal[] = [
  P("#05060a", "#1c2336", "#cfd6e6", 0.80, 0.10), // I   deep time, starlit
  P("#1b2540", "#c98a5a", "#ffd9a0", 0.68, 0.22), // II  dawn, cloud
  P("#27406a", "#8fa6c4", "#fff2d0", 0.46, 0.12), // III day
  P("#2c4666", "#a58f6c", "#ffe0a0", 0.54, 0.10), // IV  valley morning
  P("#2a2540", "#b8654a", "#ff9a5a", 0.72, 0.18), // V   dusk
  P("#7a5420", "#f7cf5a", "#fff3b8", 0.58, 0.10), // VI  gold — colour blooms
  P("#1d4276", "#8db4d4", "#fffbe8", 0.40, 0.07), // VII clear day
  P("#2a4a3a", "#c98a52", "#ffd9a0", 0.62, 0.10), // VIII late afternoon
  P("#0e1a33", "#6fa3c9", "#e8f4ff", 0.68, 0.14), // IX  future dawn
];
/** Palette centred on each era's middle (e = i + 0.5), blending across boundaries. */
export function paletteAt(e: number): Pal {
  const c = Math.max(0, e - 0.5), i = Math.min(PAL.length - 1, Math.floor(c)), j = Math.min(PAL.length - 1, i + 1), t = smooth(c - i);
  const a = PAL[i], b = PAL[j];
  return { top: mix(a.top, b.top, t), bottom: mix(a.bottom, b.bottom, t), sun: mix(a.sun, b.sun, t), sunY: lerp(a.sunY, b.sunY, t), fog: lerp(a.fog, b.fog, t) };
}
export const eraFloat = (p: number, n: number) => clamp(p) * n;
export const panelOpacity = (e: number, i: number) => clamp(1 - Math.abs(e - (i + 0.5)) * 2.4);
/** Plate rises from the ground (clip from the top) while its era is current. Returns {reveal, alpha}. */
export function plateState(e: number, i: number) {
  return { reveal: smooth((e - i) / 0.5), alpha: 1 - smooth((e - (i + 0.95)) / 0.25) };
}
export function ridgeY(seed: number, u: number) {
  const p = (n: number) => ((seed * 9301 + n * 49297) % 233280) / 233280 * Math.PI * 2;
  return 0.5 * Math.sin(u * 3.1 + p(1)) + 0.3 * Math.sin(u * 7.3 + p(2)) + 0.14 * Math.sin(u * 17 + p(3)) + 0.06 * Math.sin(u * 41 + p(4));
}
