import { seatWidth } from "./stool";
import * as T from "three";

export function lace() {
  const tile = document.createElement("canvas");
  tile.width = tile.height = 256;
  const ctx = tile.getContext("2d")!;
  ctx.translate(128, 128);
  ctx.strokeStyle = "#fff";
  function loop(x: number, y: number, w: number, h: number, thread: number) {
    ctx.beginPath();
    ctx.ellipse(x, y, w, h, 0, 0, Math.PI * 2);
    ctx.lineWidth = thread;
    ctx.stroke();
  }
  for (let i = 0; i < 8; i++) {
    ctx.rotate(Math.PI / 4);
    loop(0, 53, 15, 34, 9);
    loop(0, 97, 36, 29, 5);
    loop(0, 111, 18, 14, 5);
    if (i % 2 === 0) loop(0, 143, 24, 27, 7);
  }
  for (const r of [9, 21, 89, 96]) loop(0, 0, r, r, 6);
  const map = new T.CanvasTexture(tile);
  map.wrapS = map.wrapT = T.RepeatWrapping;
  map.repeat.set(8, 8);
  map.anisotropy = 4;
  const span = seatWidth + 0.58;
  const geo = new T.PlaneGeometry(span, span, 180, 180);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i),
      z = pos.getY(i);
    const dx = Math.max(0, Math.abs(x) - seatWidth / 2),
      dz = Math.max(0, Math.abs(z) - seatWidth / 2);
    const d = Math.hypot(dx, dz);
    if (!d) {
      pos.setXYZ(i, x, 2.733, z);
      continue;
    }
    const ripple =
      0.08 * Math.sin(15 * (x + z)) + 0.05 * Math.sin(22 * (x - z));
    const fall =
      0.84 +
      (0.14 *
        (dx * Math.cos((8 * Math.PI * z) / (span / 2)) +
          dz * Math.cos((8 * Math.PI * x) / (span / 2)))) /
        (dx + dz);
    const fold = 0.065 * (1 - Math.exp(-d * 15)) + d * (0.14 + ripple);
    pos.setXYZ(
      i,
      x + Math.sign(x) * dx * (fold / d - 1),
      2.733 - d * fall * (1 - Math.exp(-d * 23)),
      z + Math.sign(z) * dz * (fold / d - 1),
    );
  }
  geo.computeVertexNormals();
  const material = new T.MeshStandardMaterial({
    map,
    alphaTest: 0.32,
    alphaToCoverage: true,
    side: T.DoubleSide,
    color: 0xffe5bd,
    roughness: 1,
  });
  const cloth = new T.Mesh(geo, material);
  cloth.castShadow = cloth.receiveShadow = true;
  return cloth;
}
