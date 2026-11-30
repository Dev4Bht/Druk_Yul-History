import { z } from "zod";

export const CLASSIFICATIONS = [
  "archaeologically-documented",
  "historically-documented",
  "primary-source-evidence",
  "academic-interpretation",
  "religious-tradition",
  "oral-history",
  "folklore-legend",
  "historically-disputed",
  "unverified",
  "artistic-reconstruction",
] as const;
export const Classification = z.enum(CLASSIFICATIONS);

export const DATE_PRECISIONS = ["day", "month", "year", "decade", "century", "approximate"] as const;
export const EDITORIAL_STATUSES = ["extracted", "draft", "reviewed", "published"] as const;
export const ERAS = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX"] as const;

/** Allowed: YYYY, YYYY-MM, YYYY-MM-DD, optionally negative-free (BCE not needed yet). */
const isoPartial = z.string().regex(/^\d{3,4}(-\d{2}(-\d{2})?)?$/, "date must be YYYY, YYYY-MM or YYYY-MM-DD");

export const Citation = z.object({
  sourceId: z.string().regex(/^src-/),
  pages: z.string().nullable(), // null = not yet checked. NEVER guess.
  url: z.string().url().nullable(),
  note: z.string().optional(),
});

export const Dzongkha = z.object({
  text: z.string(),
  verified: z.boolean(),
  reviewer: z.string().nullable(),
});

export const Licence = z.object({
  holder: z.string(),
  licence: z.string(), // e.g. "own-summary", "CC-BY-4.0", "all-rights-reserved (metadata only)"
  reproduction: z.enum(["full", "summary-only", "metadata-only"]),
});

export const EventRecord = z
  .object({
    id: z.string().regex(/^evt-[a-z0-9-]+$/),
    slug: z.string().regex(/^[a-z0-9-]+$/),
    kind: z.literal("event"),
    title: z.string().min(3),
    dzongkha: Dzongkha.nullable(),
    era: z.enum(ERAS),
    start: isoPartial,
    end: isoPartial.nullable(),
    datePrecision: z.enum(DATE_PRECISIONS),
    summary: z.string().min(20), // independently written
    description: z.string().min(40),
    classification: z.array(Classification).min(1),
    disputeNote: z.string().nullable(),
    people: z.array(z.string().regex(/^per-/)),
    places: z.array(z.string().regex(/^plc-/)),
    related: z.array(z.string().regex(/^(evt|per|plc)-/)),
    citations: z.array(Citation).min(1),
    licence: Licence,
    editorialStatus: z.enum(EDITORIAL_STATUSES),
    lastVerified: z.string().nullable(),
  })
  .superRefine((r, ctx) => {
    if (r.classification.includes("historically-disputed") && !r.disputeNote)
      ctx.addIssue({ code: "custom", message: "disputed records require disputeNote", path: ["disputeNote"] });
    if (r.dzongkha && r.dzongkha.verified && !r.dzongkha.reviewer)
      ctx.addIssue({ code: "custom", message: "verified Dzongkha requires a named reviewer", path: ["dzongkha"] });
    if (r.editorialStatus === "published" && !r.lastVerified)
      ctx.addIssue({ code: "custom", message: "published records require lastVerified", path: ["lastVerified"] });
    if (r.end && r.end < r.start)
      ctx.addIssue({ code: "custom", message: "end before start", path: ["end"] });
  });

export const PersonRecord = z.object({
  id: z.string().regex(/^per-[a-z0-9-]+$/),
  slug: z.string(),
  kind: z.literal("person"),
  name: z.string(),
  dzongkha: Dzongkha.nullable(),
  role: z.string(),
  born: isoPartial.nullable(),
  died: isoPartial.nullable(),
  datePrecision: z.enum(DATE_PRECISIONS),
  summary: z.string().min(20),
  classification: z.array(Classification).min(1),
  citations: z.array(Citation).min(1),
  licence: Licence,
  editorialStatus: z.enum(EDITORIAL_STATUSES),
  lastVerified: z.string().nullable(),
});

export const PlaceRecord = z.object({
  id: z.string().regex(/^plc-[a-z0-9-]+$/),
  slug: z.string(),
  kind: z.literal("place"),
  name: z.string(),
  dzongkha: Dzongkha.nullable(),
  placeType: z.enum(["dzong", "lhakhang", "dzongkhag", "region", "other"]),
  /** WGS84, approximate to ~1 km unless noted. null when not yet sourced. */
  coordinates: z.object({ lat: z.number().min(26).max(29), lon: z.number().min(88).max(93), accuracy: z.string() }).nullable(),
  summary: z.string().min(20),
  classification: z.array(Classification).min(1),
  citations: z.array(Citation).min(1),
  licence: Licence,
  editorialStatus: z.enum(EDITORIAL_STATUSES),
  lastVerified: z.string().nullable(),
});

export const SourceRecord = z.object({
  id: z.string().regex(/^src-[a-z0-9]+$/),
  title: z.string(),
  type: z.enum(["institution", "archive", "book", "journal", "media", "government"]),
  url: z.string().url().nullable(),
  author: z.string().nullable(),
  year: z.number().int().nullable(),
  reuse: z.enum(["to-verify", "per-item-licence", "metadata-and-summary-only", "open"]),
  robotsProbe: z.string(), // e.g. "200 on 2026-11-27", "unreachable on 2026-11-27", "n/a"
  notes: z.string().optional(),
});

export type EventRecordT = z.infer<typeof EventRecord>;
export type PersonRecordT = z.infer<typeof PersonRecord>;
export type PlaceRecordT = z.infer<typeof PlaceRecord>;
export type SourceRecordT = z.infer<typeof SourceRecord>;
export type ClassificationT = z.infer<typeof Classification>;
