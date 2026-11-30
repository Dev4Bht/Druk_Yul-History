import { describe, it, expect } from "vitest";
import { checkTransition, type WorkRecord, type LogEntry } from "./workflow";
import { can } from "./rbac";
const rec = (o: Partial<WorkRecord> = {}): WorkRecord => ({ id: "evt-a", editorialStatus: "draft", classification: ["historically-documented"], citations: [{ sourceId: "src-a", pages: "12-14" }, { sourceId: "src-b", pages: "3" }], ...o });
const ed = { user: "ed", role: "editor" as const }, hi = { user: "hi", role: "historian" as const };
const reviewedBy = (u: string): LogEntry[] => [{ at: "t", user: u, role: "editor", type: "status", recordId: "evt-a", from: "draft", to: "reviewed" }];
describe("rbac", () => {
  it("contributors have no console access", () => expect(can("contributor", "view-admin")).toBe(false));
  it("editors cannot publish; historians can", () => { expect(can("editor", "publish")).toBe(false); expect(can("historian", "publish")).toBe(true); });
});
describe("workflow gate", () => {
  it("allows draft→reviewed with verified pages", () => expect(checkTransition(rec(), "reviewed", ed, []).ok).toBe(true));
  it("blocks review when page refs are missing", () => expect(checkTransition(rec({ citations: [{ sourceId: "src-a", pages: null }] }), "reviewed", ed, []).reasons.join()).toMatch(/page reference/));
  it("blocks review of unverified claims", () => expect(checkTransition(rec({ classification: ["unverified"] }), "reviewed", ed, []).ok).toBe(false));
  it("editors cannot publish", () => expect(checkTransition(rec({ editorialStatus: "reviewed" }), "published", ed, reviewedBy("x")).ok).toBe(false));
  it("four-eyes: reviewer cannot also publish", () => expect(checkTransition(rec({ editorialStatus: "reviewed" }), "published", hi, reviewedBy("hi")).reasons.join()).toMatch(/four-eyes/));
  it("publishes with a different historian and two sources", () => expect(checkTransition(rec({ editorialStatus: "reviewed" }), "published", hi, reviewedBy("ed")).ok).toBe(true));
  it("single source without primary evidence cannot publish", () => expect(checkTransition(rec({ editorialStatus: "reviewed", citations: [{ sourceId: "src-a", pages: "1" }] }), "published", hi, reviewedBy("ed")).ok).toBe(false));
  it("cannot skip steps", () => expect(checkTransition(rec(), "published", hi, []).reasons.join()).toMatch(/one step/));
  it("demotion needs a reason and a historian", () => {
    expect(checkTransition(rec({ editorialStatus: "published" }), "draft", ed, []).ok).toBe(false);
    expect(checkTransition(rec({ editorialStatus: "published" }), "draft", hi, [], "found an error in the date").ok).toBe(true);
  });
});
