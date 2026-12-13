import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

export const seatWidth = 2.66;
export const seatLift = 0.29;

function surface(wood: boolean, seed: number, edge = false, wearScale = 1) {
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = wood ? 1024 : edge ? 32 : 512;
  const c = canvas.getContext("2d")!;
  c.fillStyle = wood ? "#88522f" : "#ded3bb";
  c.fillRect(0, 0, 512, canvas.height);
  for (let i = 0; i < (edge ? 1100 : 18000); i++) {
    c.fillStyle = i % 2 ? "#fff0bd1a" : "#2d15091c";
    c.fillRect(
      random() * 512,
      random() * canvas.height,
      1 + random() * 3,
      wood ? random() * 66 : 3,
    );
  }
  if (wood) {
    const wear = c.createLinearGradient(0, 880, 0, 1024);
    wear.addColorStop(0, "#ceab8000");
    wear.addColorStop(1, "#d3ae8344");
    c.fillStyle = wear;
    c.fillRect(0, 880, 512, 144);
  }
  const h = canvas.height;
  // Small chips along the exposed laminate edges.
  if (!wood)
    for (let i = 0; i < 5; i++) {
      const x = 12 + random() * 488,
        y = random() < 0.5 ? 0 : h;
      const w = 3 + random() * 7;
      for (let j = 0; j < 45; j++) {
        const u = random() * 2 - 1;
        c.fillStyle = ["#885e3e", "#ad855c", "#704c36"][j % 3];
        c.fillRect(
          x + u * w,
          y + (random() - 0.5) * (1 - u * u) * w * wearScale,
          1.5,
          1.4,
        );
      }
    }
  for (let i = 0; i < (edge ? 5 : 12); i++) {
    const x = random() * 512,
      y = random() * h;
    c.strokeStyle = i % 3 ? "#321c1055" : "#fcedcaa8";
    c.lineWidth = 0.4 + random() * 0.7;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(
      x + (random() - 0.5) * (wood ? 32 : 94),
      y + (random() - 0.5) * (edge ? 14 : 110),
    );
    c.stroke();
  }
  if (wood) {
    c.fillStyle = "#291a1040";
    c.fillRect(0, h - 22, 512, 22);
  }
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  return new T.MeshStandardMaterial({
    map,
    bumpMap: map,
    bumpScale: 0.007,
    roughness: wood ? 0.65 : 0.84,
  });
}

export function stool() {
  const frame = new T.Group();
  const topCoat = surface(false, 231);
  const seat = new T.Mesh(
    new RoundedBoxGeometry(seatWidth, 0.158, seatWidth, 3, 0.016),
    [
      surface(false, 74, true),
      surface(false, 193, true),
      topCoat,
      topCoat,
      surface(false, 392, true, 0.72),
      surface(false, 44, true),
    ],
  );
  seat.position.y = 2.641;
  frame.add(seat);

  const vertical = new T.Vector3(0, 1, 0);
  for (const x of [-1, 1])
    for (const z of [-1, 1]) {
      const top = new T.Vector3(0.85 * x, 2.59, 0.85 * z);
      const foot = new T.Vector3(1.18 * x, 0.015 - seatLift, 1.18 * z);
      const axis = top.clone().sub(foot);
      const leg = new T.Mesh(
        new T.CylinderGeometry(0.135, 0.082, axis.length(), 32),
        surface(true, 170 + x * 26 + z * 49),
      );
      leg.position.lerpVectors(top, foot, 0.5);
      leg.quaternion.setFromUnitVectors(vertical, axis.normalize());
      leg.rotateY(x + 2 * z);
      frame.add(leg);
    }
  frame.children.forEach((part) => {
    part.castShadow = part.receiveShadow = true;
  });
  return frame;
}
