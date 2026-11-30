import path from "node:path";
import { loadContent } from "./load";
import { validateBundle } from "./validate";
const root = path.resolve(process.cwd(), "../../content");
const b = loadContent(root);
const errs = validateBundle(b);
console.log(`events=${b.events.length} people=${b.people.length} places=${b.places.length} sources=${b.sources.length}`);
if (errs.length) { console.error(errs.join("\n")); process.exit(1); }
console.log("content OK");
