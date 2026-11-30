import { getContent } from "@/lib/content";
export const metadata = { title: "Methodology" };
export default function Methodology() {
  const { events, people, places, sources } = getContent();
  return (<div className="max-w-3xl mx-auto px-6 pt-14 space-y-4"><p className="label">Methodology</p><h1 className="font-display text-5xl">How records are made</h1>
    <p>Every record is classified (archaeological, documented, primary-source, academic interpretation, religious tradition, oral history, legend, disputed, unverified, artistic reconstruction). Legends and religious accounts are never presented as established fact.</p>
    <p>Pipeline: source registry → polite retrieval (robots.txt, rate limits, SSRF guards) → extraction → candidate claims → human editorial review → publication. Nothing extracted is published automatically.</p>
    <h2 className="font-display text-2xl">Current coverage (honest numbers)</h2>
    <ul className="list-disc pl-6"><li>{events.length} event records, {people.length} people, {places.length} places, {sources.length} sources</li>
      <li>All records are <strong>draft</strong>; none has completed editorial review.</li>
      <li>Page references: not yet verified for any citation.</li>
      <li>Dzongkha titles: none verified.</li>
      <li>Eras I, III, VIII, IX: no records yet. Contested modern topics are planned, not yet covered.</li></ul>
    <p>This archive does not claim to be a complete history of Bhutan.</p></div>);
}
