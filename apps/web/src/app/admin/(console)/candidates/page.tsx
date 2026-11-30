import { readCandidates, readLog } from "@/lib/editorial-store";
import { decideCandidate } from "../actions";
export const metadata = { robots: { index: false } };
export default function Cands() {
  const c = readCandidates(), dec = new Map(readLog().filter((l) => l.type === "candidate").map((l) => [l.recordId, l.to]));
  return (<div><h1 className="font-display text-5xl">Candidate sources</h1>
    <p className="my-3 text-sm max-w-3xl">From the research engine (Internet Archive metadata run, see <code>docs/RESEARCH_LOG.md</code>). “Shortlist” means <em>worth a permission/licence review</em> — it does not clear the item for reproduction. A missing licence is treated as restricted.</p>
    <table className="w-full text-left text-sm"><thead className="label"><tr><th className="py-2">Title</th><th>Creator</th><th>Year</th><th>Licence hint</th><th>Decision</th></tr></thead>
      <tbody>{c.map((x) => (<tr key={x.candidateId} className="border-t border-rule align-top"><td className="py-2"><a className="link" href={x.url} rel="noreferrer noopener">{x.title}</a></td><td>{x.creator}</td><td>{x.year}</td><td>{x.licenseUrl ? "URL present — verify" : "unknown (restricted)"}</td>
        <td><form action={decideCandidate} className="flex gap-1 items-center"><input type="hidden" name="id" value={x.candidateId} />{dec.get(x.candidateId) && <em className="mr-2">{dec.get(x.candidateId)}</em>}
          <button name="decision" value="shortlist" className="btn btn-ghost !py-0.5 !px-2 text-xs">shortlist</button><button name="decision" value="reject" className="btn btn-ghost !py-0.5 !px-2 text-xs">reject</button></form></td></tr>))}</tbody></table></div>);
}
