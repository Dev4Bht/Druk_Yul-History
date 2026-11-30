"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
const NAV: [string, string][] = [["Journey", "/journey"], ["Timeline", "/timeline"], ["Archive", "/archive"], ["Atlas", "/atlas"], ["Museum", "/museum"], ["Dzongkhags", "/dzongkhags"], ["Sources", "/sources"], ["Methodology", "/methodology"], ["Contribute", "/contribute"], ["About", "/about"]];
const MONO = ["before-recorded-history","early-kingdoms-and-buddhism","medieval-bhutan","zhabdrung-and-unification","before-the-monarchy"]; // keep in sync with MONOCHROME_ERAS
export default function Masthead() {
  const path = usePathname(); const home = path === "/"; const journey = path === "/journey";
  const mono = MONO.some((m) => path === `/journey/${m}`) || path.startsWith("/dzongkhags");
  return (
    <header className={`${home || journey ? "stage" : ""} ${journey ? "fixed top-0 inset-x-0 z-50 !bg-transparent bg-gradient-to-b from-black/60 to-transparent" : ""} ${mono ? "theme-mono" : ""} bg-bg text-fg px-6 pt-5 pb-3`}>
      <div className={`text-center ${home || journey ? "sr-only" : ""}`}>
        <Link href="/" className="font-display text-3xl tracking-[0.4em] font-semibold">DRUK YUL</Link>
        <p className="dz text-lg text-rubric leading-normal mt-2" lang="dz">འབྲུག་ཡུལ།</p>
      </div>
      <hr className="hr-double mt-4" />
      <nav aria-label="Primary" className="mt-2"><ul className="flex flex-wrap justify-center gap-x-7 gap-y-1 label">
        {NAV.map(([n, h]) => <li key={h}><Link href={h} className="hover:underline underline-offset-4">{n}</Link></li>)}
      </ul></nav>
    </header>
  );
}
