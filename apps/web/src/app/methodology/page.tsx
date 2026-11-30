import { getContent } from "@/lib/content";
import { PageHero, ScrubText, Counter, Reveal } from "@/components/story";
export const metadata = { title: "Methodology" };
export default function Methodology() {
  const { events, people, places, sources } = getContent();
  const stats: [number, string][] = [[events.length, "events"], [people.length, "people"], [places.length, "places"], [sources.length, "sources"], [0, "records reviewed"], [0, "page references verified"]];
  return (<>
    <PageHero kicker="Methodology" title="How we know what we say" lead="From a source, to a claim, to a human editor — and what that means today." />
    <div className="px-[7vw] pb-32 space-y-[16vh] [&>*]:max-w-3xl [&>*:nth-child(even)]:ml-auto">
      <ScrubText className="font-display text-3xl md:text-5xl leading-[1.2]" text="Every record carries a classification: archaeologically documented, historically documented, primary source, academic interpretation, religious tradition, oral history, legend, disputed, or unverified." />
      <Reveal stagger={0.1} className="grid sm:grid-cols-2 md:grid-cols-3 gap-4">{stats.map(([n, l]) => (
        <div key={l} className="panel"><div className="font-display text-6xl text-rubric"><Counter to={n} /></div><p className="label mt-1">{l}</p></div>))}</Reveal>
      <Reveal className="panel max-w-3xl space-y-4"><h2 className="font-display text-4xl">The pipeline</h2>
        <p>Source registry → polite retrieval (robots.txt, rate limits, SSRF guards) → extraction → candidate claims → human editorial review → publication. Nothing extracted is published automatically.</p>
        <p>Publishing needs a historian, at least two sources (or primary evidence), and a second person: the publisher cannot be the reviewer.</p></Reveal>
      <Reveal className="panel max-w-3xl"><h2 className="font-display text-4xl">Honest gaps</h2>
        <ul className="list-disc pl-6 mt-3 space-y-1"><li>All {events.length} event records are <strong>drafts</strong>; none has completed review.</li><li>Page references are not yet verified for any citation.</li><li>Dzongkha titles: none verified.</li><li>Eras I, III, VIII and IX have no records yet; contested modern topics are planned, not yet covered.</li><li>District histories have not been researched.</li></ul>
        <p className="mt-4">This archive does not claim to be a complete history of Bhutan.</p></Reveal>
    </div></>);
}
