import * as T from "three";
export const canvas = document.createElement("canvas");
canvas.width = 960;
canvas.height = 720;
const c = canvas.getContext("2d")!;
export const display = new T.CanvasTexture(canvas);
display.colorSpace = T.SRGBColorSpace;
const [cover, live, grid] = ["xm7.jpg", "xm8.png", "xm3.png"].map((src) => {
  const img = new Image();
  img.src = "/" + src;
  return img;
});
const photos = [
  [live, 0, 0, 1430, 819],
  [grid, 14, 0, 1215, 530],
  [grid, 10, 540, 394, 525],
  [grid, 1242, 533, 425, 708],
  [grid, 420, 1085, 1248, 551],
  [grid, 1250, 0, 416, 520],
  [grid, 8, 1080, 396, 550],
] as const;
const tracks = [
  "План эвакуации",
  "Борзая",
  "Традиции",
  "Шум",
  "Жертва",
  "Неуправляемый",
  "Катаракта",
  "Мираж",
  "ПВЗ",
  "Экспорт",
];
const lengths = [175, 162, 177, 197, 154, 261, 204, 205, 204, 297];
const time = (n: number) =>
  Math.floor(n / 60) + ":" + String(Math.floor(n % 60)).padStart(2, "0");
let page = 0,
  photo = 0,
  track = 0,
  position = 0,
  playing = false,
  last = performance.now();
export function home() {
  page = 0;
}
function skip(n: number) {
  track = (track + n + 10) % 10;
  position = 0;
}
type Hit = {
  x: number;
  y: number;
  w: number;
  h: number;
  action: (x: number) => void;
};
let hits: Hit[] = [];
export function click(x: number, y: number) {
  const hit = hits.find(
    (a) => x >= a.x && x < a.x + a.w && y >= a.y && y < a.y + a.h,
  );
  hit?.action(x);
}
const grain = document.createElement("canvas");
grain.width = grain.height = 256;
const g = grain.getContext("2d")!,
  noise = g.createImageData(256, 256);
for (let i = 0; i < noise.data.length; i += 4) {
  noise.data[i] = noise.data[i + 1] = noise.data[i + 2] = Math.random() * 255;
  noise.data[i + 3] = 255;
}
g.putImageData(noise, 0, 0);
document.documentElement.style.setProperty(
  "--grain",
  "url(" + grain.toDataURL() + ")",
);
const pink = "#f8bbcd";
function rect(x: number, y: number, w: number, h: number, color: string) {
  c.fillStyle = color;
  c.fillRect(x, y, w, h);
}
function label(s: string, x: number, y: number, size = 40, color = "#edf6eb") {
  c.font = "bold " + size + "px monospace";
  c.textAlign = "center";
  c.fillStyle = color;
  c.fillText(s, x, y);
}
export function draw(now: number) {
  if (playing) {
    position += (now - last) / 1000;
    if (position >= lengths[track]) skip(1);
  }
  last = now;
  hits = [];
  rect(0, 0, 960, 720, "#161419");
  if (!page) {
    if (cover.naturalWidth) c.drawImage(cover, 0, 0, 960, 720);
  } else {
    if (page === 1) {
      label("ХОХМА", 480, 245, 86, pink);
      [
        "Группа из Ярославля.",
        "В нашей музыке встречаются",
        "европейская панк-волна,",
        "брекзит-кор и ирония.",
      ].forEach((s, i) => label(s, 480, 340 + i * 57, 44));
    } else if (page === 2) {
      const [im, x, y, w, h] = photos[photo];
      const k = Math.min(800 / w, 456 / h);
      if (im.naturalWidth)
        c.drawImage(
          im,
          x,
          y,
          w,
          h,
          480 - (w * k) / 2,
          340 - (h * k) / 2,
          w * k,
          h * k,
        );
      label("‹", 85, 365, 80);
      label("›", 875, 365, 80);
      label(photo + 1 + " / " + photos.length, 480, 624);
      hits.push({
        x: 0,
        y: 110,
        w: 960,
        h: 465,
        action: (x) => (photo = (photo + (x < 480 ? 6 : 1)) % 7),
      });
    } else {
      label(
        "ШУМ   /   " + String(track + 1).padStart(2, "0") + " ИЗ 10",
        480,
        205,
        36,
        pink,
      );
      label(tracks[track], 480, 309, 68);
      if (track === 5) label("при уч. Дмитрия «Фео» Порубова", 480, 356, 30);
      rect(140, 403, 680, 10, "#746674");
      rect(140, 403, (680 * position) / lengths[track], 10, pink);
      hits.push({
        x: 140,
        y: 370,
        w: 680,
        h: 87,
        action: (x) => (position = ((x - 140) / 680) * lengths[track]),
      });
      label(time(position), 182, 460, 32);
      label(time(lengths[track]), 780, 460, 32);
      ["|◀", playing ? "Ⅱ" : "▶", "▶|"].forEach((s, i) => {
        label(s, 280 + i * 200, 553, 64);
        hits.push({
          x: 180 + i * 200,
          y: 470,
          w: 200,
          h: 116,
          action: () => {
            if (i === 1) playing = !playing;
            else skip(i - 1);
          },
        });
      });
      label("ДЕМО БЕЗ ЗВУКА", 480, 635, 29, pink);
    }
  }
  ["О ГРУППЕ", "ФОТО", "ПЛЕЕР"].forEach((s, i) => {
    const x = 204 + i * 276,
      y = page ? 74 : 620;
    rect(x - 132, y - 38, 264, 76, page === i + 1 ? pink : "#100f13dd");
    label(s, x, y + 14, 42, page === i + 1 ? "#161419" : "#fff");
    hits.push({
      x: x - 138,
      y: y - 52,
      w: 276,
      h: 104,
      action: () => (page = page === i + 1 ? 0 : i + 1),
    });
  });
  c.globalAlpha = 0.14;
  c.save();
  c.translate(-Math.random() * 255, -Math.random() * 255);
  c.fillStyle = c.createPattern(grain, "repeat")!;
  c.fillRect(0, 0, 1300, 1000);
  c.restore();
  c.globalAlpha = 1;
  for (let y = 0; y < 720; y += 5) rect(0, y, 960, 2, "#150f192a");
  rect(0, ((now * 0.06) % 790) - 70, 960, 64, "#edfff909");
  const edge = c.createRadialGradient(480, 360, 290, 480, 360, 589);
  edge.addColorStop(0, "#efffff06");
  edge.addColorStop(1, "#130c1caa");
  c.fillStyle = edge;
  c.fillRect(0, 0, 960, 720);
  display.needsUpdate = true;
}
