import ImmersiveJourney from "@/components/journey/ImmersiveJourney";
import EraContents from "@/components/journey/EraContents";
import { ERA_META, getContent } from "@/lib/content";
import { classificationLabel } from "@druk-yul/design-system";
import { photoForEra, resetPhotoPicks } from "@/lib/photos";
export const metadata = { title: "Journey" };
export default function Journey() {
  const { events } = getContent();
  resetPhotoPicks();
  const eras = Object.entries(ERA_META).map(([key, m]) => ({ photo: photoForEra(key),
    key, slug: m.slug, title: m.title, years: m.years, blurb: m.blurb,
    records: events.filter((e) => e.era === key).slice(0, 3).map((e) => ({ title: e.title, start: e.start, slug: e.slug, cls: classificationLabel[e.classification[0]] ?? e.classification[0] })),
  }));
  return (<>
    <ImmersiveJourney eras={eras} fallback={<EraContents />} />
    <noscript><EraContents /></noscript>
  </>);
}
