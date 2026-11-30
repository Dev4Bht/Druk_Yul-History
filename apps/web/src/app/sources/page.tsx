import { getContent } from "@/lib/content";
export const metadata = { title: "Source registry" };
export default function Sources() {
  const { sources } = getContent();
  return (<div className="max-w-4xl mx-auto px-6 pt-14"><p className="label">Source registry</p><h1 className="font-display text-5xl">Where the records come from</h1>
    <p className="my-4">Reuse status says what we may reproduce. “Metadata and summary only” means we link and write our own summaries; we do not copy text.</p>
    <table className="w-full text-left text-sm"><caption className="sr-only">Source registry</caption>
      <thead><tr className="label"><th className="py-2">Source</th><th>Type</th><th>Reuse</th><th>Probe</th></tr></thead>
      <tbody>{sources.map((s) => (<tr key={s.id} className="border-t border-rule align-top"><td className="py-2">{s.url ? <a className="link" href={s.url}>{s.title}</a> : s.title}{s.author && <span className="opacity-70"> — {s.author}{s.year ? `, ${s.year}` : ""}</span>}</td><td>{s.type}</td><td>{s.reuse}</td><td>{s.robotsProbe}</td></tr>))}</tbody></table></div>);
}
