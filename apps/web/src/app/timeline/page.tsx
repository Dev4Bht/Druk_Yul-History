import { getContent, ERA_META } from "@/lib/content";
import { classificationLabel } from "@druk-yul/design-system";
import { PageHero } from "@/components/story";
import TimelineStory from "@/components/TimelineStory";
export const metadata = { title: "Timeline" };
export default function Timeline() {
  const { events } = getContent();
  const items = events.map((e) => ({ id: e.id, slug: e.slug, title: e.title, start: e.start, end: e.end, era: e.era, eraTitle: `Era ${e.era} · ${ERA_META[e.era].title}`, precision: e.datePrecision, summary: e.summary, cls: e.classification.map((c) => classificationLabel[c] ?? c).join(" · ") }));
  return (<>
    <PageHero kicker="Chronology" title="Fourteen centuries, in order" lead="Scroll to travel. The land behind you changes with every era, and each date shows the precision the sources support." />
    <TimelineStory items={items} />
  </>);
}
