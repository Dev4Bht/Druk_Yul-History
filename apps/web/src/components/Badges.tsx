import { classificationLabel } from "@druk-yul/design-system";
export function ClassBadges({ list }: { list: string[] }) {
  return <p className="label italic" aria-label="Historical classification">{list.map((c) => classificationLabel[c] ?? c).join(" · ")}</p>;
}
export function StatusBadge({ s }: { s: string }) {
  return <p className="text-sm italic opacity-75" title="Editorial status">{s === "draft" ? "Draft — awaiting editorial review" : s}</p>;
}
