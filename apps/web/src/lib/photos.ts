import data from "@/data/photos.json";
export interface Photo { file: string; category: string; title: string; pageUrl: string; author: string | null; licence: string; width: number; height: number }
const all = data as Photo[];
/** Which Commons category best illustrates which era. These are PRESENT-DAY photographs: captions say so and never present them as period images. */
const PREFS: Record<string, string[]> = {
  II: ["Kyichu Lhakhang", "Paro Taktsang"], IV: ["Punakha Dzong", "Simtokha Dzong"], V: ["Trongsa Dzong"], VI: ["Tashichho Dzong", "Trongsa Dzong"],
  VII: ["Tashichho Dzong"], VIII: ["Tshechu", "Landscapes of Bhutan", "Jakar Dzong"], IX: ["Landscapes of Bhutan"],
};
const used = new Set<string>();
export function photoForEra(key: string): (Photo & { caption: string }) | null {
  for (const c of PREFS[key] ?? []) {
    const p = all.filter((x) => x.category === c && !used.has(x.file)).sort((a, b) => b.width * b.height - a.width * a.height)[0];
    if (p) { used.add(p.file); return { ...p, caption: `${c} — present-day photograph` }; }
  }
  return null;
}
export const resetPhotoPicks = () => used.clear();
