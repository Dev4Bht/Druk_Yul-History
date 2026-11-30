"use client";
import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import type { Exhibit } from "@/lib/museum";
const Viewer3D = dynamic(() => import("./Viewer3D"), { ssr: false, loading: () => <p className="italic p-6">Loading 3D viewer…</p> });
/** 3D is progressive enhancement: without WebGL2, or in Lite/reduced-data mode, show the static plate instead. */
export default function ViewerLoader({ exhibit }: { exhibit: Exhibit }) {
  const [ok, setOk] = useState<boolean | null>(null);
  useEffect(() => {
    let gl2 = false; try { gl2 = !!document.createElement("canvas").getContext("webgl2"); } catch {}
    let lite = false; try { lite = localStorage.getItem("druk-profile") === "lite"; } catch {}
    setOk(gl2 && !lite && (navigator as any).connection?.saveData !== true);
  }, []);
  if (ok === null) return <p className="italic p-6">Preparing viewer…</p>;
  if (!ok) return (<p className="border border-rule p-4 italic text-sm">3D view unavailable (no WebGL2, Lite profile or data-saver). The details below remain available.</p>);
  return <Viewer3D exhibit={exhibit} />;
}
