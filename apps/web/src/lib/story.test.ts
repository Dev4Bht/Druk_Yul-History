import { describe, expect, it } from "vitest";
import { getContent } from "./content";
import { STORY } from "./story";
describe("era story", () => {
  it("only narrates records that exist, in the right era", () => {
    const ev = getContent().events;
    for (const [era, s] of Object.entries(STORY)) for (const b of s.beats) { const e = ev.find((x) => x.slug === b.slug); expect(e, `${era}:${b.slug}`).toBeTruthy(); expect(e!.era).toBe(era); }
  });
  it("narrates every record at least once (no record is left out of the story)", () => {
    const told = new Set(Object.values(STORY).flatMap((s) => s.beats.map((b) => b.slug)));
    expect(getContent().events.filter((e) => !told.has(e.slug)).map((e) => e.slug)).toEqual([]);
  });
});
