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

/** Commons category per dzongkhag (only districts that have a credited local photo get an image; others stay text-only). */
const DZ_CATEGORY: Record<string, string> = { bumthang: "Jakar Dzong", gasa: "Gasa Dzong", lhuentse: "Lhuntse Dzong", paro: "Rinpung Dzong", punakha: "Punakha Dzong", thimphu: "Tashichho Dzong", trashigang: "Trashigang Dzong", trongsa: "Trongsa Dzong", "wangdue-phodrang": "Wangdue Phodrang Dzong" };
const PLACE_CATEGORY: Record<string, string> = { "punakha-dzong": "Punakha Dzong", "trongsa-dzong": "Trongsa Dzong", "simtokha-dzong": "Simtokha Dzong", "jakar-dzong": "Jakar Dzong", "tashichho-dzong": "Tashichho Dzong", "rinpung-dzong": "Rinpung Dzong" };
const best = (c?: string) => (c ? all.filter((x) => x.category === c).sort((a, b) => b.width * b.height - a.width * a.height)[0] ?? null : null);
export const photoForDzongkhag = (slug: string) => best(DZ_CATEGORY[slug]);
/** Hand-picked covers where the largest photo is not the best one (e.g. Simtokha: a signboard was the biggest file). */
const PICK: Record<string, string> = { "simtokha-dzong": "simtokha-dzong-339b88ff" };
export const photoForPlace = (slug: string) => (PICK[slug] ? all.find((x) => x.file.includes(PICK[slug])) ?? null : null) ?? best(PLACE_CATEGORY[slug]);
