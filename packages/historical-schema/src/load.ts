import fs from "node:fs";
import path from "node:path";
import type { Bundle } from "./validate";

function readDir(dir: string): unknown[] {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir).filter((f) => f.endsWith(".json")).flatMap((f) => {
    const j = JSON.parse(fs.readFileSync(path.join(dir, f), "utf8"));
    return Array.isArray(j) ? j : [j];
  });
}
export function loadContent(root: string): Bundle {
  return {
    events: readDir(path.join(root, "events")),
    people: readDir(path.join(root, "people")),
    places: readDir(path.join(root, "places")),
    sources: readDir(path.join(root, "sources")),
  };
}
