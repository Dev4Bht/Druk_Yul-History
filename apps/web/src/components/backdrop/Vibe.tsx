"use client";
import { useEffect } from "react";
import { vibe } from "@/lib/vibe";
/** Render on a page to set its backdrop saturation (0 = monochrome for Eras I–V). */
export default function Vibe({ sat = 1 }: { sat?: number }) { useEffect(() => { vibe.sat = sat; return () => { vibe.sat = 1; }; }, [sat]); return null; }
