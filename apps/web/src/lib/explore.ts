"use client";
import { useEffect, useState } from "react";
/** Per-visitor progress, kept only in this browser (localStorage). Never sent anywhere. */
const KEY = "druk.explored", LAST = "druk.last";
const read = (): string[] => { try { return JSON.parse(localStorage.getItem(KEY) ?? "[]"); } catch { return []; } };
export function markExplored(slug: string) { try { const s = new Set(read()); s.add(slug); localStorage.setItem(KEY, JSON.stringify([...s])); window.dispatchEvent(new Event("druk-explore")); } catch {} }
export function setLast(path: string, label: string) { try { localStorage.setItem(LAST, JSON.stringify({ path, label })); } catch {} }
export function getLast(): { path: string; label: string } | null { try { return JSON.parse(localStorage.getItem(LAST) ?? "null"); } catch { return null; } }
export function useExplored(): string[] {
  const [v, set] = useState<string[]>([]);
  useEffect(() => { const f = () => set(read()); f(); window.addEventListener("druk-explore", f); return () => window.removeEventListener("druk-explore", f); }, []);
  return v;
}
