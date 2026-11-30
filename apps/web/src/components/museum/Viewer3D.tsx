"use client";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import { useRef, useState } from "react";
import DzongModel from "./DzongModel";
import type { Exhibit, Hotspot } from "@/lib/museum";

/** Projects each hotspot's 3D point to screen space every frame and moves the matching real DOM button (accessible, no drei <Html>). */
function Projector({ hotspots, btns }: { hotspots: Hotspot[]; btns: React.MutableRefObject<(HTMLButtonElement | null)[]> }) {
  const v = useRef(new THREE.Vector3());
  useFrame(({ camera, size }) => {
    hotspots.forEach((h, i) => {
      const b = btns.current[i]; if (!b) return;
      v.current.set(...h.at).project(camera);
      const visible = v.current.z < 1 && Math.abs(v.current.x) < 1.05 && Math.abs(v.current.y) < 1.05;
      b.style.visibility = visible ? "visible" : "hidden";
      b.style.transform = `translate(${((v.current.x * 0.5 + 0.5) * size.width).toFixed(1)}px, ${((-v.current.y * 0.5 + 0.5) * size.height).toFixed(1)}px) translate(-50%,-50%)`;
    });
  });
  return null;
}

export default function Viewer3D({ exhibit }: { exhibit: Exhibit }) {
  const [active, setActive] = useState<string | null>(null);
  const [spin, setSpin] = useState(true);
  const btns = useRef<(HTMLButtonElement | null)[]>([]);
  const cur = exhibit.hotspots.find((h) => h.id === active);
  return (
    <div className="relative h-[62svh] min-h-[380px] border border-rule bg-[#1a1713] overflow-hidden">
      <Canvas shadows camera={{ position: [17, 9.5, 21], fov: 36 }} dpr={[1, 1.75]} aria-label={`Interactive 3D provisional massing model of ${exhibit.name}. Drag to rotate, scroll to zoom. A text list of features follows the viewer.`}>
        <color attach="background" args={["#1a1713"]} />
        <hemisphereLight args={["#dfe6f0", "#6b5c44", 1.5]} />
        <directionalLight position={[-9, 5, -4]} intensity={0.7} color="#ffd9a8" />
        <directionalLight position={[8, 12, 6]} intensity={2.4} castShadow shadow-mapSize={[1024, 1024]} shadow-camera-left={-14} shadow-camera-right={14} shadow-camera-top={14} shadow-camera-bottom={-14} />
        <DzongModel blocks={exhibit.blocks} />
        <Projector hotspots={exhibit.hotspots} btns={btns} />
        <OrbitControls autoRotate={spin && !active} autoRotateSpeed={0.7} enableDamping dampingFactor={0.08} minDistance={9} maxDistance={40} maxPolarAngle={Math.PI / 2.05} target={[0, 2.6, 0]} />
      </Canvas>
      {exhibit.hotspots.map((h, i) => (
        <button key={h.id} ref={(el) => { btns.current[i] = el; }} onClick={() => setActive(active === h.id ? null : h.id)} aria-pressed={active === h.id} aria-label={h.label}
          style={{ position: "absolute", left: 0, top: 0, visibility: "hidden" }}
          className={`w-7 h-7 rounded-full border-2 border-[#F4C430] text-xs font-bold ${active === h.id ? "bg-[#F4C430] text-black" : "bg-black/70 text-[#F4C430]"}`}>i</button>))}
      <div className="absolute top-3 left-3 flex gap-2 text-xs">
        <button onClick={() => setSpin(!spin)} aria-pressed={spin} className="px-3 py-1 bg-black/60 text-[#F2E8D5] shadow-[inset_0_0_0_1px_rgba(197,160,89,.7)]">Auto-rotate: {spin ? "on" : "off"}</button>
        <span className="px-3 py-1 bg-black/60 text-[#F2E8D5]">Drag · scroll · tap i</span>
      </div>
      <p className="absolute bottom-3 left-3 text-xs px-2 py-1 bg-black/60 text-[#F4C430]">PROVISIONAL MODEL — not measured, not a reconstruction</p>
      {cur && <aside className="absolute bottom-3 right-3 max-w-xs bg-[#F2E8D5] text-[#191612] p-3 text-sm" aria-live="polite"><strong className="font-display text-lg block">{cur.label}</strong>{cur.text}</aside>}
    </div>
  );
}
