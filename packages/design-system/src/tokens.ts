/** Proposed digital colours; to be refined against authentic thangka/mural references (see docs/CULTURAL_DESIGN_SYSTEM.md). */
export const colors = {
  ink: "#191612", ivory: "#F2E8D5", maroon: "#791D2D", orange: "#FF6B00",
  royalYellow: "#F4C430", gold: "#C5A059", mineralBlue: "#234C83", forest: "#284E3B",
} as const;

export type EraKey = "I"|"II"|"III"|"IV"|"V"|"VI"|"VII"|"VIII"|"IX";
export const eraAccent: Record<EraKey, string> = {
  I: colors.forest, II: colors.mineralBlue, III: colors.orange, IV: colors.maroon, V: colors.orange,
  VI: colors.royalYellow, VII: colors.mineralBlue, VIII: colors.forest, IX: colors.gold,
};
export const classificationLabel: Record<string, string> = {
  "archaeologically-documented": "Archaeologically documented",
  "historically-documented": "Historically documented",
  "primary-source-evidence": "Primary-source evidence",
  "academic-interpretation": "Academic interpretation",
  "religious-tradition": "Religious tradition",
  "oral-history": "Oral history",
  "folklore-legend": "Folklore or legend",
  "historically-disputed": "Historically disputed",
  "unverified": "Unverified",
  "artistic-reconstruction": "Artistic reconstruction",
};

/** "Old days" are rendered black-and-white (archival-photograph feel). Colour begins with the monarchy (Era VI). */
export const MONOCHROME_ERAS: ReadonlySet<EraKey> = new Set<EraKey>(["I", "II", "III", "IV", "V"]);
export const isMonochromeEra = (e: string) => MONOCHROME_ERAS.has(e as EraKey);
