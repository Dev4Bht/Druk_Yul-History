import Link from "next/link";
import { requirePerm } from "@/lib/session";
import { signOut } from "./actions";
export const dynamic = "force-dynamic";
export default async function Console({ children }: { children: React.ReactNode }) {
  const s = await requirePerm("view-admin");
  return (<div className="max-w-6xl mx-auto px-6 pt-10">
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-rule pb-3">
      <nav aria-label="Console" className="flex gap-5 label">{[["Dashboard", "/admin"], ["Records", "/admin/records"], ["Submissions", "/admin/submissions"], ["Candidates", "/admin/candidates"]].map(([n, h]) => <Link key={h} href={h} className="hover:underline underline-offset-4">{n}</Link>)}</nav>
      <form action={signOut} className="text-sm">Signed in as <strong>{s.user}</strong> ({s.role}) · <button className="link">Sign out</button></form></div>
    <div className="pt-8">{children}</div></div>);
}
