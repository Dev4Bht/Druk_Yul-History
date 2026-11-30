import Link from "next/link";
/** End-of-chapter hook: the next era, pulled forward so the visitor always has one more thing to open. */
export default function NextChapter({ next, prev }: { next?: { key: string; slug: string; title: string; years: string }; prev?: { key: string; slug: string; title: string } }) {
  return (<nav aria-label="Chapters" className="mt-20">
    {next && <Link href={`/journey/${next.slug}`} className="group block panel !p-0 overflow-hidden">
      <div className="p-8 md:p-12 relative">
        <p className="label">Next chapter · Era {next.key} · {next.years}</p>
        <p className="font-display text-4xl md:text-6xl mt-2 transition-transform duration-500 group-hover:translate-x-3">{next.title} <span aria-hidden className="text-rubric">→</span></p>
        <span aria-hidden className="absolute left-0 bottom-0 h-[2px] w-0 bg-[#F4C430] transition-all duration-700 group-hover:w-full" />
      </div></Link>}
    {prev && <Link href={`/journey/${prev.slug}`} className="inline-block mt-6 label hover:underline underline-offset-4">← Era {prev.key} · {prev.title}</Link>}
  </nav>);
}
