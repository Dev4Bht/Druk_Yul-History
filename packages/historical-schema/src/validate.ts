import { EventRecord, PersonRecord, PlaceRecord, SourceRecord } from "./schema";

export interface Bundle { events: unknown[]; people: unknown[]; places: unknown[]; sources: unknown[] }

/** Validates schema + referential integrity. Returns human-readable errors (empty = ok). */
export function validateBundle(b: Bundle): string[] {
  const errors: string[] = [];
  const parse = <T>(schema: { safeParse: (x: unknown) => any }, items: unknown[], label: string): T[] =>
    items.flatMap((it, i) => {
      const r = schema.safeParse(it);
      if (!r.success) { errors.push(`${label}[${i}] ${(it as any)?.id ?? ""}: ${r.error.issues.map((x: any) => `${x.path.join(".")}: ${x.message}`).join("; ")}`); return []; }
      return [r.data as T];
    });
  const sources = parse<any>(SourceRecord, b.sources, "source");
  const events = parse<any>(EventRecord, b.events, "event");
  const people = parse<any>(PersonRecord, b.people, "person");
  const places = parse<any>(PlaceRecord, b.places, "place");

  const ids = new Map<string, string>();
  for (const r of [...sources, ...events, ...people, ...places]) {
    if (ids.has(r.id)) errors.push(`duplicate id ${r.id}`);
    ids.set(r.id, r.id);
  }
  const srcIds = new Set(sources.map((s) => s.id));
  for (const r of [...events, ...people, ...places]) {
    for (const c of r.citations) if (!srcIds.has(c.sourceId)) errors.push(`${r.id}: unknown source ${c.sourceId}`);
    for (const ref of [...(r.people ?? []), ...(r.places ?? []), ...(r.related ?? [])])
      if (!ids.has(ref)) errors.push(`${r.id}: dangling reference ${ref}`);
    if (r.dzongkha?.verified === false && r.editorialStatus === "published") errors.push(`${r.id}: published with unverified Dzongkha`);
  }
  return errors;
}
