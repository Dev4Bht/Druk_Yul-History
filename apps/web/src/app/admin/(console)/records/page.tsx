import Link from "next/link";
import { allRecords } from "@/lib/editorial-store";
export default async function Records({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const { status } = await searchParams; const recs = allRecords().filter((r) => !status || r.editorialStatus === status);
  return (<div><h1 className="font-display text-5xl">Records</h1>
    <p className="my-3 text-sm">Filter: {["all", "draft", "reviewed", "published"].map((s) => <Link key={s} className="link mr-3" href={s === "all" ? "/admin/records" : `/admin/records?status=${s}`}>{s}</Link>)}</p>
    <table className="w-full text-left text-sm"><thead className="label"><tr><th className="py-2">ID</th><th>Title</th><th>Kind</th><th>Status</th><th>Pages verified</th></tr></thead>
      <tbody>{recs.map((r) => { const ok = r.citations.filter((c: any) => c.pages).length; return (<tr key={r.id} className="border-t border-rule"><td className="py-2"><Link className="link" href={`/admin/records/${r.id}`}>{r.id}</Link></td><td>{r.title ?? r.name}</td><td>{r._kind}</td><td>{r.editorialStatus}</td><td>{ok}/{r.citations.length}</td></tr>); })}</tbody></table></div>);
}
