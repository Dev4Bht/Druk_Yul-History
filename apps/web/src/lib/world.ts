"use client";
import { useSyncExternalStore } from "react";
/** One shared world for the whole site. Whoever owns the scroll (the journey, or a page via <PageScroll/>) writes `world.p` (0..1 across the nine eras);
 *  the single persistent WebGL scene only reads it. */
export const world = { p: 0 };
type Mode = "pending" | "immersive" | "reading";
let mode: Mode = "pending", eff: "ultra" | "balanced" = "ultra";
const subs = new Set<() => void>();
export const setWorldMode = (m: Mode, e: "ultra" | "balanced") => { mode = m; eff = e; subs.forEach((f) => f()); };
export const getEff = () => eff;
export const useWorldMode = (): Mode => useSyncExternalStore((cb) => { subs.add(cb); return () => { subs.delete(cb); }; }, () => mode, () => "pending");
