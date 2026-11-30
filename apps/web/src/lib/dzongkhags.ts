/**
 * The 20 dzongkhags. Buildings and artwork status come from the project owner's `district-checklist.csv`
 * (Drive library). `verify` = the owner flagged the intended building as unconfirmed.
 * No district history is stored here: none has been researched or sourced yet.
 */
export interface Dzongkhag { slug: string; name: string; building: string; verify?: boolean; art: string | null; naturalEarth?: string }
export const DZONGKHAGS: Dzongkhag[] = [
  { slug: "bumthang", name: "Bumthang", building: "Jakar Dzong", art: "jakar" },
  { slug: "chhukha", name: "Chhukha", building: "Chhukha Dzong", art: null },
  { slug: "dagana", name: "Dagana", building: "Daga Dzong", art: null },
  { slug: "gasa", name: "Gasa", building: "Gasa Dzong", art: "gasa" },
  { slug: "haa", name: "Haa", building: "Haa Dzong / Wangchuk Lo Dzong", verify: true, art: null },
  { slug: "lhuentse", name: "Lhuentse", building: "Lhuentse Dzong", art: "lhuentse" },
  { slug: "mongar", name: "Mongar", building: "Mongar Dzong", art: null },
  { slug: "paro", name: "Paro", building: "Rinpung Dzong", art: "rinpung" },
  { slug: "pemagatshel", name: "Pemagatshel", building: "Druk Migyur Dechen Dzong (Denchi)", art: "pemagatshel" },
  { slug: "punakha", name: "Punakha", building: "Punakha Dzong", art: "punakha" },
  { slug: "samdrup-jongkhar", name: "Samdrup Jongkhar", building: "Samdrup Jongkhar Dzong", art: "samdrup-jongkhar" },
  { slug: "samtse", name: "Samtse", building: "District administration (new dzong status to verify)", verify: true, art: "samtse-administration" },
  { slug: "sarpang", name: "Sarpang", building: "New Sarpang Dzong", art: null },
  { slug: "thimphu", name: "Thimphu", building: "Tashichho Dzong", art: "tashichho" },
  { slug: "trashigang", name: "Trashigang", building: "Trashigang Dzong", art: "trashigang" },
  { slug: "trashiyangtse", name: "Trashiyangtse", building: "Trashiyangtse Dzong", art: "trashiyangtse" },
  { slug: "trongsa", name: "Trongsa", building: "Trongsa Dzong", art: "trongsa" },
  { slug: "tsirang", name: "Tsirang", building: "Tsirang Dzong", art: null },
  { slug: "wangdue-phodrang", name: "Wangdue Phodrang", building: "Reconstructed Wangdue Phodrang Dzong", art: "wangdue-phodrang" },
  { slug: "zhemgang", name: "Zhemgang", building: "Zhemgang Dzong", art: null },
];
/** Which dzongkhag a seeded place lies in (well-established present-day geography). */
export const PLACE_DZONGKHAG: Record<string, string> = {
  "punakha-dzong": "punakha", "simtokha-dzong": "thimphu", "paro-taktsang": "paro",
  "kyichu-lhakhang": "paro", "jambay-lhakhang": "bumthang", "trongsa-dzong": "trongsa",
};
export const artUrl = (a: string) => `/art/bw/${a}.svg`;
export const DZ_CAPTION = "Reference-based study from supplied artwork — not a surveyed elevation or exact tracing.";
