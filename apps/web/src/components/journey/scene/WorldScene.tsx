"use client";
import * as THREE from "three";
import { Canvas, useFrame } from "@react-three/fiber";
import { EffectComposer, Bloom, ChromaticAberration, Noise, Vignette } from "@react-three/postprocessing";
import { BlendFunction } from "postprocessing";
import { useEffect, useMemo, useRef, useState } from "react";
import { eraFloat, paletteAt, plateState, saturation, smooth, lerp } from "../engine";
import { loadSvgTexture } from "./svgTexture";
import { MISTSHEET_FRAG, MISTSHEET_VERT, POINTS_FRAG, POINTS_VERT, SKY_FRAG, SKY_VERT, SPRITE_FRAG, SPRITE_VERT, TERRAIN_FRAG, TERRAIN_VERT } from "./glsl";

export interface WorldCfg { points: number; segW: number; segL: number; fx: boolean; bloom: number; dpr: number }
export const WORLD_CFG: Record<"ultra" | "balanced", WorldCfg> = {
  ultra: { points: 260000, segW: 200, segL: 280, fx: true, bloom: 1.0, dpr: 1.6 },
  balanced: { points: 90000, segW: 120, segL: 160, fx: false, bloom: 0.7, dpr: 1.1 },
};
const N = 9, ERA_LEN = 44, W = 300, L = 340;
const W400 = (Math.PI * 2) / 400; // keep in sync with glsl.ts (periodic valley)
const valleyX = (z: number) => Math.sin(z * W400) * 20 + Math.sin(z * W400 * 2 + 1.3) * 7;
const camZAt = (e: number) => -e * ERA_LEN;
/** Supplied architectural studies stand in the valley and rise out of the ground in their era. Stylised, not surveyed. */
const PLATES: { era: number; src: string; side: number; w: number }[] = []; // in-world flat plates removed 2026-11-30 (owner: they floated like a raft and broke the 3D illusion). Photographs appear as framed DOM panels instead.
const DRAGON_AT: number[] = []; // dragon removed (2026-11-30): the supplied Druk illustration was rejected; reinstate only with an approved model/artwork
const col = (c: THREE.Color, rgb: [number, number, number]) => c.setRGB(rgb[0] / 255, rgb[1] / 255, rgb[2] / 255, THREE.SRGBColorSpace);

function World({ state, cfg }: { state: { p: number }; cfg: WorldCfg }) {
  const U = useMemo(() => ({
    uTime: { value: 0 }, uCamX: { value: 0 }, uCamZ: { value: 0 }, uW: { value: W }, uL: { value: L }, uPx: { value: 1 }, uSat: { value: 0 }, uExp: { value: 1 },
    uMouse: { value: new THREE.Vector2(9999, 9999) }, uBot: { value: new THREE.Color() }, uTop: { value: new THREE.Color() }, uSun: { value: new THREE.Color() },
    uFog: { value: new THREE.Color() }, uFogLight: { value: new THREE.Color() }, uSunDir: { value: new THREE.Vector3(0, .3, -1) }, uCam: { value: new THREE.Vector3() },
    uCellX: { value: W / cfg.segW }, uCellZ: { value: L / cfg.segL },
  }), [cfg.segW, cfg.segL]);
  const pointsGeo = useMemo(() => {
    const g = new THREE.BufferGeometry(), seed = new Float32Array(cfg.points * 3); let s = 1;
    const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < seed.length; i++) seed[i] = r();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(cfg.points * 3), 3)); g.setAttribute("aSeed", new THREE.BufferAttribute(seed, 3)); return g;
  }, [cfg.points]);
  // Materials are built imperatively so every one shares the SAME live uniform objects (JSX `uniforms={U}` does not: numbers froze at 0).
  const skyMat = useMemo(() => new THREE.ShaderMaterial({ vertexShader: SKY_VERT, fragmentShader: SKY_FRAG, uniforms: U, side: THREE.BackSide, depthWrite: false }), [U]);
  const terrainMat = useMemo(() => new THREE.ShaderMaterial({ vertexShader: TERRAIN_VERT, fragmentShader: TERRAIN_FRAG, uniforms: U }), [U]);
  const pointsMat = useMemo(() => new THREE.ShaderMaterial({ vertexShader: POINTS_VERT, fragmentShader: POINTS_FRAG, uniforms: U, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }), [U]);
  const mistMats = useMemo(() => [[0.02, 0.5], [0.012, 0.38], [0.008, 0.28]].map(([sc, den]) => new THREE.ShaderMaterial({ vertexShader: MISTSHEET_VERT, fragmentShader: MISTSHEET_FRAG, transparent: true, depthWrite: false,
    uniforms: { uTime: U.uTime, uSat: U.uSat, uExp: U.uExp, uCam: U.uCam, uCol: U.uFogLight, uCamX: U.uCamX, uCamZ: U.uCamZ, uScale: { value: sc }, uDensity: { value: den } } })), [U]);
  const [tex, setTex] = useState<Record<string, { tex: THREE.CanvasTexture; aspect: number }>>({});
  useEffect(() => { let on = true; (async () => { const out: typeof tex = {}; for (const u of PLATES.map((p) => p.src)) out[u] = await loadSvgTexture(u, u.includes("druk") ? 1800 : 1400); if (on) setTex(out); })(); return () => { on = false; }; }, []);

  const sky = useRef<THREE.Mesh>(null), mist = useRef<THREE.Group>(null), dragon = useRef<THREE.Mesh>(null), plateRefs = useRef<(THREE.Mesh | null)[]>([]);
  const plane = useMemo(() => new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), []), hit = useMemo(() => new THREE.Vector3(), []), look = useMemo(() => new THREE.Vector3(), []);
  const ca = useRef<any>(null), lastP = useRef(0), vel = useRef(0);
  const plateMats = useMemo(() => PLATES.map(() => new THREE.ShaderMaterial({ vertexShader: SPRITE_VERT, fragmentShader: SPRITE_FRAG, transparent: true, depthWrite: false,
    uniforms: { uMap: { value: null }, uSat: U.uSat, uAlpha: { value: 0 }, uReveal: { value: 0 }, uTint: { value: new THREE.Color(1, 1, 1) } } })), [U]);
  const dragonMat = useMemo(() => new THREE.ShaderMaterial({ vertexShader: SPRITE_VERT, fragmentShader: SPRITE_FRAG, transparent: true, depthWrite: false, depthTest: false,
    uniforms: { uMap: { value: null }, uSat: U.uSat, uAlpha: { value: 0 }, uReveal: { value: 1.01 }, uTint: { value: new THREE.Color(1.15, 1.1, 1) } } }), [U]);
  useEffect(() => { PLATES.forEach((p, i) => { if (tex[p.src]) plateMats[i].uniforms.uMap.value = tex[p.src].tex; }); if (tex["/art/druk-gold.svg"]) dragonMat.uniforms.uMap.value = tex["/art/druk-gold.svg"].tex; }, [tex, plateMats, dragonMat]);

  useFrame(({ camera, clock, pointer, raycaster, size, gl }, dt) => {
    const t = clock.elapsedTime, p = state.p, e = eraFloat(p, N), pal = paletteAt(e), sat = saturation(e);
    // scroll velocity (drives lens distortion + FOV push)
    vel.current = lerp(vel.current, Math.min(Math.abs(p - lastP.current) / Math.max(dt, 1e-3), 1.2), 0.15); lastP.current = p;
    // camera flies down the valley on a path driven only by scroll progress
    const z = camZAt(e), vcx = valleyX(z), cy = 8.5 + Math.sin(e * 0.9) * 2.5 + pointer.y * 1.2;
    // Camera stays at the origin (sway only); the world slides past in camera-relative coordinates. Noise uses the virtual (vcx, z).
    camera.position.set(pointer.x * 3.2, cy, 0); look.set(valleyX(z - 46) - vcx + pointer.x * 4, 4.2 + Math.sin(e * 0.9 + 1) * 1.6 + pointer.y * 2, -46); camera.lookAt(look);
    const pc = camera as THREE.PerspectiveCamera; pc.fov = 55 + Math.min(vel.current * 22, 14); pc.updateProjectionMatrix();
    // palette → shared uniforms
    col(U.uTop.value, pal.top); col(U.uBot.value, pal.bottom); col(U.uSun.value, pal.sun);
    U.uFog.value.copy(U.uBot.value).lerp(U.uTop.value, 0.35).multiplyScalar(0.5); U.uFogLight.value.copy(U.uFog.value).multiplyScalar(1.7).lerp(U.uSun.value, 0.12);
    const bright = (pal.bottom[0] * 0.3 + pal.bottom[1] * 0.59 + pal.bottom[2] * 0.11) / 255; U.uExp.value = 1 - 0.62 * smooth((bright - 0.3) / 0.5);
    U.uSat.value = sat; U.uTime.value = t; U.uCamX.value = vcx; U.uCamZ.value = z; U.uCam.value.set(0, 0, 0);
    U.uPx.value = (size.height / 900) * Math.min(gl.getPixelRatio(), 2) * 1.5;
    U.uSunDir.value.set(lerp(0.6, -0.6, p), (1 - pal.sunY) * 0.7 + 0.02, -1);
    // cursor → ground ripple
    raycaster.setFromCamera(pointer, camera); U.uMouse.value.set(...(raycaster.ray.intersectPlane(plane, hit) && hit.distanceTo(camera.position) < 220 ? [hit.x + vcx, hit.z + z] : [9999, 9999]) as [number, number]);
    sky.current?.position.copy(camera.position);
    mist.current?.position.set(0, 0, 0);
    // supplied dzongs rise out of the ground (clip from the top) when their era is current
    PLATES.forEach((pl, i) => { const m = plateRefs.current[i]; if (!m || !tex[pl.src]) return;
      const { reveal, alpha } = plateState(e, pl.era), zc = camZAt(pl.era + 0.5) - 42; m.position.set(valleyX(zc) + pl.side * 8 - vcx, -0.2 + (tex[pl.src].aspect ? pl.w / tex[pl.src].aspect / 2 : 7), zc - z);
      m.scale.set(pl.w, pl.w / tex[pl.src].aspect, 1); plateMats[i].uniforms.uReveal.value = reveal; plateMats[i].uniforms.uAlpha.value = reveal > 0.001 ? alpha : 0;
      const d = camera.position.distanceTo(m.position), f = Math.min(1, d / 160); plateMats[i].uniforms.uTint.value.setRGB(1 - f * 0.45, 1 - f * 0.4, 1 - f * 0.3); });
    // the Druk crosses the sky at the boundaries into Era IV and Era VI
    const dr = dragon.current; if (dr && tex["/art/druk-gold.svg"]) { let a = 0, u2 = 0; for (const b of DRAGON_AT) { const u = (e - (b - 0.45)) / 0.9; if (u > 0 && u < 1) { a = Math.sin(Math.PI * u); u2 = u; } }
      dr.visible = a > 0.01; dragonMat.uniforms.uAlpha.value = a * 0.95;
      dr.position.set(lerp(-46, 46, smooth(u2)), cy + 6 + Math.sin(t * 1.2) * 1.2, -55); dr.rotation.z = Math.sin(t * 0.8) * 0.04; const w = 34; dr.scale.set(w, w / tex["/art/druk-gold.svg"].aspect, 1); }
    if (ca.current) ca.current.offset.set(Math.min(vel.current * 0.004, 0.007), Math.min(vel.current * 0.002, 0.004));
  });

  return (<>
    <mesh ref={sky} frustumCulled={false} renderOrder={-10} material={skyMat}><sphereGeometry args={[800, 32, 16]} /></mesh>
    <mesh frustumCulled={false} material={terrainMat}><planeGeometry args={[W, L, cfg.segW, cfg.segL]} /></mesh>
    <points geometry={pointsGeo} frustumCulled={false} material={pointsMat} />
    <group ref={mist}>{[4, 12, 22].map((y, i) => (
      <mesh key={i} rotation-x={-Math.PI / 2} position={[0, y, 0]} frustumCulled={false} renderOrder={5} material={mistMats[i]}><planeGeometry args={[760, 760]} /></mesh>))}</group>
    {PLATES.map((p, i) => <mesh key={p.src} ref={(m) => { plateRefs.current[i] = m; }} renderOrder={8} frustumCulled={false} material={plateMats[i]}><planeGeometry args={[1, 1]} /></mesh>)}
    <mesh ref={dragon} renderOrder={20} frustumCulled={false} material={dragonMat} visible={false}><planeGeometry args={[1, 1]} /></mesh>
    <EffectComposer multisampling={0}>
      <Bloom intensity={cfg.bloom * 0.8} luminanceThreshold={0.55} luminanceSmoothing={0.3} mipmapBlur />
      {cfg.fx ? <ChromaticAberration ref={ca} offset={new THREE.Vector2(0.0006, 0.0003)} radialModulation={false} modulationOffset={0} /> : <></>}
      {cfg.fx ? <Noise opacity={0.07} blendFunction={BlendFunction.SOFT_LIGHT} /> : <></>}
      <Vignette eskil={false} offset={0.25} darkness={0.8} />
    </EffectComposer>
  </>);
}

export default function WorldScene({ state, cfg }: { state: { p: number }; cfg: WorldCfg }) {
  return (<Canvas flat dpr={[1, cfg.dpr]} camera={{ fov: 55, near: 0.5, far: 1200, position: [0, 8, 0] }} gl={{ antialias: false, powerPreference: "high-performance" }}
    aria-label="Scroll-driven 3D Himalayan valley that you fly through, changing through nine eras of Bhutanese history" style={{ position: "absolute", inset: 0 }}><World state={state} cfg={cfg} /></Canvas>);
}
