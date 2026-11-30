/**
 * Museum exhibits. Historical facts come ONLY from the validated archive records (by id).
 * Models are provisional parametric massing — proportions are NOT measured.
 * Hotspot texts describe general features of dzong architecture and are draft pending expert review.
 */
export interface Block { x: number; z: number; w: number; d: number; h: number; tiers?: number; tower?: boolean; windows?: number }
export interface Hotspot { id: string; label: string; at: [number, number, number]; text: string }
export interface Exhibit {
  slug: string; name: string; placeId: string; eventIds: string[]; art: string; blocks: Block[]; hotspots: Hotspot[];
  location: string; locationNote: string;
}
const GENERAL: Record<string, Omit<Hotspot, "at">> = {
  utse: { id: "utse", label: "Utse (central tower)", text: "Dzongs are typically organised around a tall central tower, the utse, which rises above the surrounding courtyard buildings. (General feature; draft, pending expert review.)" },
  khemar: { id: "khemar", label: "Khemar (red band)", text: "A broad red-brown band is painted beneath the roofline of many Bhutanese religious and administrative buildings. (General feature; draft, pending expert review.)" },
  battered: { id: "battered", label: "Sloping whitewashed walls", text: "The thick whitewashed outer walls taper slightly inward as they rise, giving dzongs their fortress-like massing. (General feature; draft, pending expert review.)" },
  windows: { id: "windows", label: "Timber windows", text: "Upper floors are pierced by timber-framed windows, in contrast to the largely blank lower walls. The ornate carved window type (rabsel) is not modelled here. (General feature; draft, pending expert review.)" },
};
const hs = (key: keyof typeof GENERAL, at: [number, number, number]): Hotspot => ({ ...GENERAL[key], at });
export const EXHIBITS: Exhibit[] = [
  { slug: "punakha-dzong", name: "Punakha Dzong", placeId: "plc-punakha-dzong", eventIds: ["evt-punakha-dzong-1637"], art: "/art/dzongs/punakha-dzong.svg",
    location: "Punakha", locationNote: "Archive place record: confluence of the Pho Chhu and Mo Chhu rivers.",
    blocks: [{ x: 0, z: 0, w: 12, d: 4.2, h: 3, windows: 9 }, { x: -1, z: -3.2, w: 3.6, d: 3.6, h: 6.2, tiers: 3, tower: true, windows: 3 }, { x: -6.5, z: 0.4, w: 4, d: 3.4, h: 2.4, windows: 3 }, { x: 6.8, z: 0.2, w: 4.4, d: 3.4, h: 2.6, windows: 3 }],
    hotspots: [hs("utse", [-1, 7.4, -3.2]), hs("khemar", [3, 2.6, 2.2]), hs("battered", [-3, 1.2, 2.3]), hs("windows", [4.5, 2.2, 2.2])] },
  { slug: "trongsa-dzong", name: "Trongsa Dzong", placeId: "plc-trongsa-dzong", eventIds: ["evt-monarchy-established-1907"], art: "/art/dzongs/trongsa-dzong.svg",
    location: "Trongsa", locationNote: "Archive place record: historically the seat of the Trongsa Penlop.",
    blocks: [{ x: -6, z: 0, w: 4.4, d: 3.2, h: 2, windows: 3 }, { x: -2.6, z: -0.4, w: 5, d: 3.4, h: 3, windows: 4 }, { x: 2, z: -0.8, w: 5, d: 3.6, h: 4, windows: 4 }, { x: 6.6, z: -1.2, w: 4.2, d: 3.6, h: 5.4, tiers: 3, tower: true, windows: 3 }],
    hotspots: [hs("utse", [6.6, 6.6, -1.2]), hs("khemar", [-2.4, 3.2, 1.4]), hs("battered", [2, 1.4, 1.2]), hs("windows", [-2.6, 2.4, 1.4])] },
  { slug: "simtokha-dzong", name: "Simtokha Dzong", placeId: "plc-simtokha-dzong", eventIds: ["evt-simtokha-dzong-1629"], art: "/art/dzongs/simtokha-dzong.svg",
    location: "Thimphu", locationNote: "Archive place record: near Thimphu.",
    blocks: [{ x: 0, z: 0, w: 10, d: 5, h: 3.4, windows: 6 }, { x: 0, z: -0.5, w: 3.2, d: 3.2, h: 5.2, tiers: 2, tower: true, windows: 2 }],
    hotspots: [hs("utse", [0, 6.3, -0.5]), hs("battered", [-3.5, 1.4, 2.6]), hs("khemar", [3, 3.1, 2.6]), hs("windows", [3, 2.4, 2.6])] },
];
export const exhibitBySlug = (s: string) => EXHIBITS.find((e) => e.slug === s);
export const ACCURACY = "Provisional parametric massing model generated in code. Proportions, window counts and layout are generic and NOT measured from the building; this is not a reconstruction. Replace with a model built from survey data and reviewed by Bhutanese architects.";
export const CREDITS = "Model: Druk Yul project (procedural, original). Facade study plate: supplied artwork, author/licence to be confirmed.";
