import * as THREE from "three";
/** Rasterises an SVG at a given pixel width into a CanvasTexture. (SVGs with only a viewBox would otherwise load at 300×150.) */
export async function loadSvgTexture(url: string, width = 1600): Promise<{ tex: THREE.CanvasTexture; aspect: number }> {
  const txt = await (await fetch(url)).text();
  const vb = /viewBox="([\d.\s-]+)"/.exec(txt)?.[1].trim().split(/\s+/).map(Number) ?? [0, 0, 900, 500];
  const aspect = vb[2] / vb[3], height = Math.round(width / aspect);
  const sized = txt.replace(/<svg /, `<svg width="${width}" height="${height}" `);
  const blob = URL.createObjectURL(new Blob([sized], { type: "image/svg+xml" }));
  const img = new Image(); img.src = blob; await img.decode();
  const c = document.createElement("canvas"); c.width = width; c.height = height; c.getContext("2d")!.drawImage(img, 0, 0, width, height);
  URL.revokeObjectURL(blob);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8; tex.needsUpdate = true;
  return { tex, aspect };
}
