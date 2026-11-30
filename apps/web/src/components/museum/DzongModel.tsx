"use client";
import * as THREE from "three";
import { useMemo } from "react";
import type { Block } from "@/lib/museum";

const WHITE = "#EFE7D2", RED = "#9A4332", ROOF = "#6B4332", GOLD = "#C5A059", WOOD = "#4A3426";
/** Square frustum (taper) of footprint w×d: bottom full size, top inset by `taper`. */
function Frustum({ w, d, h, taper = 0, y = 0, color, rough = 0.9 }: { w: number; d: number; h: number; taper?: number; y?: number; color: string; rough?: number }) {
  const geo = useMemo(() => {
    const g = new THREE.CylinderGeometry(0.5 * Math.SQRT2 * (1 - taper), 0.5 * Math.SQRT2, h, 4, 1);
    g.rotateY(Math.PI / 4); g.scale(w, 1, d); return g;
  }, [w, d, h, taper]);
  return <mesh geometry={geo} position={[0, y + h / 2, 0]} castShadow receiveShadow><meshStandardMaterial color={color} roughness={rough} flatShading /></mesh>;
}
function Building({ b }: { b: Block }) {
  const wallTaper = 0.05, tiers = b.tiers ?? 1;
  const wins = useMemo(() => Array.from({ length: b.windows ?? 0 }, (_, i) => (i + 0.5) / (b.windows ?? 1)), [b.windows]);
  return (
    <group position={[b.x, 0, b.z]}>
      <Frustum w={b.w} d={b.d} h={b.h} taper={wallTaper} color={WHITE} />
      {/* khemar: red band under the roof */}
      <Frustum w={b.w * (1 - wallTaper) * 1.005} d={b.d * (1 - wallTaper) * 1.005} h={b.h * 0.16} y={b.h * 0.8} color={RED} />
      {/* timber windows on the +z face (upper storeys) */}
      {wins.map((u, i) => (<mesh key={i} position={[(u - 0.5) * b.w * 0.8, b.h * 0.55, b.d / 2 * (1 - wallTaper * 0.5) + 0.02]}>
        <boxGeometry args={[Math.min(0.5, b.w / (b.windows! * 2.4)), b.h * 0.18, 0.05]} /><meshStandardMaterial color={WOOD} roughness={0.8} /></mesh>))}
      {/* stacked hip roofs; tower roofs are gilded */}
      {Array.from({ length: tiers }, (_, t) => {
        const s = 1 - t * 0.22, y = b.h + t * 1.02;
        return (<group key={t}>
          <Frustum w={b.w * 1.1 * s} d={b.d * 1.1 * s} h={0.62} taper={0.5} y={y} color={b.tower && t === tiers - 1 ? GOLD : ROOF} rough={b.tower && t === tiers - 1 ? 0.35 : 0.8} />
          {t < tiers - 1 && <Frustum w={b.w * 0.86 * s} d={b.d * 0.86 * s} h={0.4} y={y + 0.62} color={WHITE} taper={0.03} />}
        </group>);
      })}
    </group>
  );
}
export default function DzongModel({ blocks }: { blocks: Block[] }) {
  return (<group>
    <mesh rotation-x={-Math.PI / 2} position={[0, -0.01, 0]} receiveShadow><circleGeometry args={[18, 64]} /><meshStandardMaterial color="#7d7b5e" roughness={1} /></mesh>
    {blocks.map((b, i) => <Building key={i} b={b} />)}
  </group>);
}
