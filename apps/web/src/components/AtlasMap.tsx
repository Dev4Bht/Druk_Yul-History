"use client";
import { useEffect, useRef, useState } from "react";
import * as maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";

// The bundler cannot resolve MapLibre's worker; serve its ES-module worker (+ shared chunk) from /public instead.
maplibregl.setWorkerUrl("/vendor/maplibre/maplibre-gl-worker.mjs");

export interface AtlasPlace { id: string; slug: string; name: string; type: string; lat: number; lon: number; summary: string; classification: string[]; earliest: number | null; earliestTitle: string | null; earliestSlug: string | null }

const ART: Record<string, string> = { "punakha-dzong": "/art/punakha-dzong.svg", "trongsa-dzong": "/art/trongsa-dzong.svg", "simtokha-dzong": "/art/simtokha-dzong.svg" };
/* eslint-disable-next-line @next/next/no-img-element */
export default function AtlasMap({ places }: { places: AtlasPlace[] }) {
  const el = useRef<HTMLDivElement>(null);
  const map = useRef<maplibregl.Map | null>(null);
  const [year, setYear] = useState(2010);
  const [sel, setSel] = useState<AtlasPlace | null>(null);
  const [ok, setOk] = useState(true);

  const visible = (y: number) => ({ type: "FeatureCollection" as const, features: places.filter((p) => p.earliest !== null && p.earliest <= y).map((p) => ({ type: "Feature" as const, properties: { id: p.id }, geometry: { type: "Point" as const, coordinates: [p.lon, p.lat] } })) });

  useEffect(() => {
    if (!el.current) return;
    let m: maplibregl.Map;
    try {
      m = new maplibregl.Map({
        container: el.current, center: [90.43, 27.45], zoom: 7.2, attributionControl: { compact: true, customAttribution: "Boundaries: Natural Earth (public domain), present-day, generalised" },
        style: { version: 8, sources: {}, layers: [{ id: "bg", type: "background", paint: { "background-color": "#0b0b10" } }] },
      });
    } catch { setOk(false); return; }
    map.current = m;
    m.addControl(new maplibregl.NavigationControl({ showCompass: false }), "top-right");
    m.on("load", () => {
      m.addSource("dz", { type: "geojson", data: "/data/dzongkhags.geojson" });
      m.addLayer({ id: "dz-fill", type: "fill", source: "dz", paint: { "fill-color": "#171720", "fill-opacity": 1 } });
      m.addLayer({ id: "dz-line", type: "line", source: "dz", paint: { "line-color": "#C5A059", "line-width": 1 } });
      m.addLayer({ id: "dz-label", type: "symbol", source: "dz", layout: { "text-field": ["get", "name"], "text-size": 11 }, paint: { "text-color": "#d9c9a3" } });
      m.addSource("pl", { type: "geojson", data: visible(2010) });
      m.addLayer({ id: "pl-pt", type: "circle", source: "pl", paint: { "circle-radius": 7, "circle-color": "#F4C430", "circle-stroke-color": "#07070a", "circle-stroke-width": 2 } });
      m.on("click", "pl-pt", (e) => { const id = e.features?.[0]?.properties?.id; setSel(places.find((p) => p.id === id) ?? null); });
      m.on("mouseenter", "pl-pt", () => (m.getCanvas().style.cursor = "pointer"));
      m.on("mouseleave", "pl-pt", () => (m.getCanvas().style.cursor = ""));
    });
    return () => { m.remove(); map.current = null; };
  }, [places]);

  useEffect(() => { (map.current?.getSource("pl") as maplibregl.GeoJSONSource | undefined)?.setData(visible(year)); if (sel && (sel.earliest ?? 9999) > year) setSel(null); }, [year]); // eslint-disable-line

  return (<div>
    <div ref={el} className="h-[60svh] w-full border border-gold/50" role="application" aria-label="Interactive map of Bhutan. A text list of places follows the map." />
    {!ok && <p>Map could not start (WebGL unavailable). Use the list below.</p>}
    <div className="my-4"><label htmlFor="yr" className="label">Time slider — places shown if first referenced in a record on or before <strong>{year}</strong></label>
      <input id="yr" type="range" min={600} max={2010} step={1} value={year} onChange={(e) => setYear(+e.target.value)} className="w-full accent-[#F4C430]" /></div>
    {sel && <aside className="border border-gold/60 p-4 my-4" aria-live="polite"><h3 className="font-display text-2xl">{sel.name}</h3>
      <p className="label">{sel.type} · {sel.lat.toFixed(3)}, {sel.lon.toFixed(3)} (approx.)</p>{ART[sel.slug] && <img src={ART[sel.slug]} alt={`Illustration of ${sel.name}`} className="max-w-sm w-full my-2" />}<p>{sel.summary}</p>
      {sel.earliestSlug && <p>Earliest linked record: <a className="link" href={`/archive/${sel.earliestSlug}`}>{sel.earliestTitle}</a> ({sel.earliest})</p>}</aside>}
  </div>);
}
