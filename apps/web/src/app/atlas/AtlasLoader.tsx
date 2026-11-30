"use client";
import dynamic from "next/dynamic";
const AtlasMap = dynamic(() => import("@/components/AtlasMap"), { ssr: false, loading: () => <p>Loading map…</p> });
export default function AtlasLoader(props: React.ComponentProps<typeof AtlasMap>) { return <AtlasMap {...props} />; }
