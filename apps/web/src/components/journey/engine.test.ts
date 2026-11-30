import { describe, it, expect } from "vitest";
import { saturation, paletteAt, PAL, panelOpacity, plateState, eraFloat } from "./engine";
describe("journey engine", () => {
  it("old days are black-and-white; colour blooms at Era VI", () => {
    expect(saturation(0.5)).toBe(0); expect(saturation(4.9)).toBe(0); expect(saturation(5.0)).toBe(0);
    expect(saturation(5.8)).toBe(1); expect(saturation(7)).toBe(1);
  });
  it("palette equals the era palette at each era centre", () => {
    for (let i = 0; i < PAL.length; i++) expect(paletteAt(i + 0.5).top).toEqual(PAL[i].top);
  });
  it("only the current era's panel is visible at its centre", () => {
    expect(panelOpacity(3.5, 3)).toBe(1); expect(panelOpacity(3.5, 2)).toBe(0); expect(panelOpacity(3.5, 4)).toBe(0);
  });
  it("plate rises then holds then leaves", () => {
    expect(plateState(3.0, 3).reveal).toBe(0); expect(plateState(3.6, 3).reveal).toBe(1);
    expect(plateState(3.6, 3).alpha).toBe(1); expect(plateState(4.3, 3).alpha).toBe(0);
  });
  it("maps progress to era float", () => expect(eraFloat(0.5, 9)).toBe(4.5));
});
