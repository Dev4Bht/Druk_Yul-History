import type { Role } from "./rbac";
import { can } from "./rbac";

export type Status = "extracted" | "draft" | "reviewed" | "published";
export interface LogEntry { at: string; user: string; role: Role; type: string; recordId?: string; from?: string; to?: string; note?: string; detail?: unknown }
export interface WorkRecord { id: string; editorialStatus: Status; classification: string[]; citations: { sourceId: string; pages: string | null }[]; dzongkha?: { verified: boolean } | null }
export interface Actor { user: string; role: Role }
const ORDER: Status[] = ["extracted", "draft", "reviewed", "published"];

/** Who moved this record to "reviewed" most recently (four-eyes principle). */
export const lastReviewer = (id: string, log: LogEntry[]) =>
  [...log].reverse().find((l) => l.type === "status" && l.recordId === id && l.to === "reviewed")?.user ?? null;

/** Pure gate: may `actor` move `rec` to `to`? Returns every blocking reason (empty = allowed). */
export function checkTransition(rec: WorkRecord, to: Status, actor: Actor, log: LogEntry[], note?: string): { ok: boolean; reasons: string[] } {
  const r: string[] = [], from = rec.editorialStatus, d = ORDER.indexOf(to) - ORDER.indexOf(from);
  if (from === to) return { ok: false, reasons: ["already in that status"] };
  if (d < 0) {
    if (!can(actor.role, "demote")) r.push("only a historian or admin may demote a record");
    if (!note || note.trim().length < 10) r.push("a demotion needs a written reason (≥10 characters)");
    return { ok: r.length === 0, reasons: r };
  }
  if (d !== 1) r.push("records move one step at a time (draft → reviewed → published)");
  if (to === "reviewed") {
    if (!can(actor.role, "review")) r.push("your role may not mark records as reviewed");
    if (rec.classification.includes("unverified")) r.push("classification still includes “unverified”");
    const missing = rec.citations.filter((c) => !c.pages || !c.pages.trim()).length;
    if (missing) r.push(`${missing} citation(s) have no verified page reference`);
  }
  if (to === "published") {
    if (!can(actor.role, "publish")) r.push("only a historian or admin may publish");
    const sources = new Set(rec.citations.map((c) => c.sourceId)).size;
    if (sources < 2 && !rec.classification.includes("primary-source-evidence")) r.push("needs ≥2 independent sources, or primary-source evidence");
    const rv = lastReviewer(rec.id, log);
    if (!rv) r.push("no recorded reviewer");
    else if (rv === actor.user) r.push("four-eyes rule: the publisher must differ from the reviewer");
  }
  return { ok: r.length === 0, reasons: r };
}
