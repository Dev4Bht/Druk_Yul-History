import "server-only";
import fs from "node:fs";
import path from "node:path";
import { loadContent, validateBundle } from "@druk-yul/historical-schema/src/load-all";
import { resetContentCache } from "./content";
import type { LogEntry } from "./workflow";

const ROOT = process.env.DRUK_CONTENT_ROOT ?? path.resolve(process.cwd(), "../../content");
const ED = path.join(ROOT, "_editorial");
const LOG = path.join(ED, "log.jsonl"), SUBS = path.join(ED, "submissions.json");
fs.mkdirSync(ED, { recursive: true });

export const readLog = (): LogEntry[] => fs.existsSync(LOG) ? fs.readFileSync(LOG, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l)) : [];
export const appendLog = (e: Omit<LogEntry, "at">) => fs.appendFileSync(LOG, JSON.stringify({ at: new Date().toISOString(), ...e }) + "\n");

type Rec = Record<string, any>;
export type Kind = "events" | "people" | "places";
export function allRecords(): (Rec & { _kind: Kind })[] {
  const b = loadContent(ROOT);
  return [...(b.events as Rec[]).map((r) => ({ ...r, _kind: "events" as Kind })), ...(b.people as Rec[]).map((r) => ({ ...r, _kind: "people" as Kind })), ...(b.places as Rec[]).map((r) => ({ ...r, _kind: "places" as Kind }))];
}
export const findRecord = (id: string) => allRecords().find((r) => r.id === id);

/** Edits one record in place in its JSON file. The whole content bundle must still validate, otherwise the change is rolled back. */
export function updateRecord(id: string, mutate: (r: Rec) => void): { ok: true } | { ok: false; errors: string[] } {
  for (const kind of ["events", "people", "places"] as Kind[]) {
    const dir = path.join(ROOT, kind);
    for (const f of fs.readdirSync(dir).filter((x) => x.endsWith(".json"))) {
      const file = path.join(dir, f), original = fs.readFileSync(file, "utf8"), arr = JSON.parse(original);
      const list: Rec[] = Array.isArray(arr) ? arr : [arr], target = list.find((r) => r.id === id);
      if (!target) continue;
      mutate(target);
      fs.writeFileSync(file, JSON.stringify(Array.isArray(arr) ? list : list[0], null, 1));
      const errs = validateBundle(loadContent(ROOT));
      if (errs.length) { fs.writeFileSync(file, original); return { ok: false, errors: errs }; }
      resetContentCache(); return { ok: true };
    }
  }
  return { ok: false, errors: ["record not found"] };
}

export interface Submission { id: string; at: string; type: string; recordSlug: string | null; message: string; contact: string | null; status: "new" | "triaged" | "accepted" | "rejected"; note?: string }
export const readSubs = (): Submission[] => fs.existsSync(SUBS) ? JSON.parse(fs.readFileSync(SUBS, "utf8")) : [];
export const writeSubs = (s: Submission[]) => fs.writeFileSync(SUBS, JSON.stringify(s, null, 1));
export function readCandidates(): { candidateId: string; title: string | null; creator: string | null; year: string | null; url: string; licenseUrl: string | null; reuseHint: string }[] {
  const f = path.resolve(process.cwd(), "../../services/research-engine/data/candidates/ia-bhutan.json");
  return fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, "utf8")).candidates : [];
}
