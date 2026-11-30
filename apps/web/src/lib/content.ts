import path from "node:path";
import { loadContent, validateBundle, type EventRecordT, type PersonRecordT, type PlaceRecordT, type SourceRecordT } from "@druk-yul/historical-schema/src/load-all";

export const ERA_META: Record<string, { title: string; years: string; blurb: string; slug: string }> = {
  I: { slug: "before-recorded-history", title: "Before Recorded History", years: "Deep time – c. 600", blurb: "Geology, early habitation and pre-Buddhist belief. Evidence is limited; this era is not yet researched in this build." },
  II: { slug: "early-kingdoms-and-buddhism", title: "Early Kingdoms & the Arrival of Buddhism", years: "c. 600 – 900", blurb: "Traditional accounts of temple-building and of Guru Padmasambhava. Mostly religious tradition." },
  III: { slug: "medieval-bhutan", title: "Medieval Bhutan", years: "c. 900 – 1616", blurb: "Religious schools, Phajo Drugom Zhigpo, Pema Lingpa. Records pending." },
  IV: { slug: "zhabdrung-and-unification", title: "Zhabdrung & the Unification", years: "1616 – 1651 and after", blurb: "The arrival of Zhabdrung, the first dzongs, and the dual system of governance." },
  V: { slug: "before-the-monarchy", title: "Bhutan Before the Monarchy", years: "1651 – 1907", blurb: "Druk Desis, Penlops, the Duar War and the Treaty of Sinchula." },
  VI: { slug: "the-dragon-kings", title: "The Dragon Kings", years: "1907 – 2006", blurb: "From the first Druk Gyalpo to the abdication of the Fourth King." },
  VII: { slug: "democratic-bhutan", title: "Democratic Bhutan", years: "2006 –", blurb: "The Constitution and the transition to parliamentary democracy." },
  VIII: { slug: "living-bhutan", title: "Living Bhutan", years: "present", blurb: "Living culture. Not yet researched in this build." },
  IX: { slug: "bhutan-and-the-future", title: "Bhutan and the Future", years: "ongoing", blurb: "Verified contemporary developments. Not yet researched in this build." },
};

let cache: ReturnType<typeof build> | null = null;
function build() {
  const b = loadContent(process.env.DRUK_CONTENT_ROOT ?? path.resolve(process.cwd(), "../../content"));
  const errs = validateBundle(b);
  if (errs.length) throw new Error("Content validation failed:\n" + errs.join("\n"));
  return {
    events: (b.events as EventRecordT[]).sort((a, c) => a.start.localeCompare(c.start)),
    people: b.people as PersonRecordT[], places: b.places as PlaceRecordT[], sources: b.sources as SourceRecordT[],
  };
}
export const resetContentCache = () => { cache = null; };
export const getContent = () => (cache ??= build());
export const eraBySlug = (slug: string) => Object.entries(ERA_META).find(([, m]) => m.slug === slug);

/** Simple scored search over title/summary/description (BM25-lite stand-in until Postgres FTS in Phase 6). */
export function searchEvents(q: string) {
  const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
  if (!terms.length) return getContent().events;
  return getContent().events
    .map((e) => {
      const t = e.title.toLowerCase(), rest = (e.summary + " " + e.description).toLowerCase();
      const score = terms.reduce((s, w) => s + (t.includes(w) ? 3 : 0) + (rest.includes(w) ? 1 : 0), 0);
      return { e, score };
    })
    .filter((x) => x.score > 0).sort((a, b) => b.score - a.score).map((x) => x.e);
}
