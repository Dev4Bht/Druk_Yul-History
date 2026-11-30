import { describe, it, expect } from "vitest";
import { validateBundle } from "./validate";

const src = { id: "src-x", title: "X", type: "book", url: null, author: null, year: null, reuse: "metadata-and-summary-only", robotsProbe: "n/a" };
const ev = (over: any = {}) => ({
  id: "evt-a", slug: "a", kind: "event", title: "Test event", dzongkha: null, era: "IV",
  start: "1616", end: null, datePrecision: "year",
  summary: "A sufficiently long summary text.", description: "A sufficiently long description text for validation purposes only.",
  classification: ["historically-documented"], disputeNote: null, people: [], places: [], related: [],
  citations: [{ sourceId: "src-x", pages: null, url: null }],
  licence: { holder: "project", licence: "own-summary", reproduction: "full" },
  editorialStatus: "draft", lastVerified: null, ...over,
});
const b = (events: any[]) => ({ events, people: [], places: [], sources: [src] });

describe("validateBundle", () => {
  it("accepts a valid draft", () => expect(validateBundle(b([ev()]))).toEqual([]));
  it("rejects disputed without note", () => expect(validateBundle(b([ev({ classification: ["historically-disputed"] })])).length).toBeGreaterThan(0));
  it("rejects published without lastVerified", () => expect(validateBundle(b([ev({ editorialStatus: "published" })])).length).toBeGreaterThan(0));
  it("rejects unknown source and dangling refs", () => {
    const e = validateBundle(b([ev({ citations: [{ sourceId: "src-nope", pages: null, url: null }], related: ["evt-zzz"] })]));
    expect(e.join()).toMatch(/unknown source/); expect(e.join()).toMatch(/dangling/);
  });
  it("rejects verified Dzongkha without reviewer", () =>
    expect(validateBundle(b([ev({ dzongkha: { text: "འབྲུག", verified: true, reviewer: null } })])).length).toBeGreaterThan(0));
  it("rejects duplicate ids", () => expect(validateBundle(b([ev(), ev()])).join()).toMatch(/duplicate/));
});
