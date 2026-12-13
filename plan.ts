import * as T from "three";
import { seatLift } from "./stool";

export function evacuationPlan() {
  const canvas = document.createElement("canvas");
  canvas.width = 1080;
  canvas.height = 760;
  const c = canvas.getContext("2d")!;
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 8;
  const ink = "#34342b",
    green = "#235843",
    red = "#922c1a";
  function printPlan(version: number) {
    c.fillStyle = "#d9c998";
    c.fillRect(0, 0, 1080, 760);
    c.strokeStyle = green;
    c.lineWidth = 7;
    c.strokeRect(36, 35, 1008, 690);
    c.fillStyle = ink;
    c.font = "bold 66px Arial";
    c.fillText("ПЛАН ЭВАКУАЦИИ", 87, 129);
    c.font = "bold 24px monospace";
    c.fillText("ЭТАЖ  0" + ((version % 3) + 1), 835, 119);
    c.fillRect(72, 158, 935, 3);
    c.strokeStyle = ink;
    c.lineWidth = 9;
    const left = version % 2 === 0;
    const exitX = left ? 93 : 986;
    c.strokeRect(93, 219, 893, 354);
    for (let row = 0; row < 2; row++) {
      let x = 93;
      for (let j = 0; j < 5; j++) {
        const w =
          j === 4 ? 986 - x : 140 + ((j * 31 + version * 53 + row * 82) % 82);
        const y = row ? 446 : 219;
        c.strokeRect(x, y, w, 127);
        c.fillStyle = "#d9c998";
        c.fillRect(x + 24, row ? 438 : 338, 35, 17);
        c.fillStyle = ink;
        c.font = "22px monospace";
        c.fillText(String(101 + j + row * 5), x + w / 2 - 21, y + 68);
        x += w;
      }
    }
    c.fillStyle = green;
    c.fillRect(exitX - 46, 366, 92, 59);
    c.fillStyle = "#e8e1bc";
    c.font = "bold 22px Arial";
    c.fillText("ВЫХОД", exitX - 40, 404);
    c.strokeStyle = green;
    c.lineWidth = 7;
    c.setLineDash([17, 9]);
    c.beginPath();
    c.moveTo(520, 395);
    c.lineTo(exitX + (left ? 55 : -55), 395);
    c.stroke();
    c.setLineDash([]);
    c.fillStyle = red;
    c.beginPath();
    c.arc(520, 395, 14, 0, Math.PI * 2);
    c.fill();
    c.save();
    c.translate(525, 393);
    c.rotate(-0.15);
    c.strokeStyle = red;
    c.lineWidth = 4;
    for (let i = 0; i < 2; i++) {
      c.beginPath();
      c.ellipse(0, 0, 84 - i * 7, 50 + i * 4, 0.18 * i, 0, 2 * Math.PI);
      c.stroke();
    }
    c.beginPath();
    c.moveTo(73, 28);
    c.quadraticCurveTo(167, 62, 202, 235);
    c.stroke();
    c.font = "italic bold 55px serif";
    c.fillText("М.  22:14", 150, 291);
    c.restore();
    c.fillStyle = ink;
    c.font = "bold 29px monospace";
    c.fillText("●   ВЫ ЗДЕСЬ", 96, 661);
    for (const [x, y] of [
      [530, 0],
      [0, 370],
    ]) {
      const g = c.createLinearGradient(
        x - 35,
        y - 35,
        x ? x + 35 : -35,
        y ? y + 35 : -35,
      );
      g.addColorStop(0, "#432e1400");
      g.addColorStop(0.48, "#371e0f44");
      g.addColorStop(0.52, "#fffcdc99");
      g.addColorStop(1, "#432e1400");
      c.fillStyle = g;
      c.fillRect(0, 0, 1080, 760);
    }
    for (let j = 0; j < 35000; j++) {
      c.fillStyle = j % 2 ? "#42230c26" : "#fffbd842";
      c.fillRect(
        Math.random() * 1080,
        Math.random() * 760,
        Math.random() * 4,
        2,
      );
    }
    map.needsUpdate = true;
  }
  printPlan(0);
  const geo = new T.PlaneGeometry(1.24, 0.87, 50, 36),
    p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      y = p.getY(i);
    const fold = Math.max(0, x - y - 0.73);
    const lift =
      0.012 +
      0.043 * Math.exp(-Math.abs(x) * 18) +
      0.032 * Math.exp(-Math.abs(y) * 19) +
      0.008 * Math.sin(28 * x + 13 * y) +
      fold * fold * 2.3;
    p.setXYZ(i, x - fold * fold * 2, y + fold * fold * 2, lift);
  }
  geo.computeVertexNormals();
  const sheet = new T.Mesh(
    geo,
    new T.MeshStandardMaterial({ map, side: T.DoubleSide, roughness: 1 }),
  );
  sheet.rotation.order = "YXZ";
  sheet.rotation.x = -Math.PI / 2;
  sheet.rotation.y = -0.34;
  sheet.position.set(2.04, -seatLift, 1.15);
  sheet.castShadow = sheet.receiveShadow = true;
  const dialog = document.createElement("dialog");
  dialog.className = "plan";
  dialog.setAttribute("aria-label", "План эвакуации");
  const close = document.createElement("button");
  close.textContent = "Свернуть  ×";
  dialog.append(canvas, close);
  document.body.append(dialog);
  dialog.onclick = () => dialog.close();
  dialog.onkeydown = (e) => e.stopPropagation();
  let version = 0;
  return {
    sheet,
    dialog,
    open() {
      printPlan(version++);
      dialog.showModal();
    },
  };
}
