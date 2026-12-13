/// <reference types="vite/client" />
import { beam, powered, detent, switchPower } from "./receiver";
import { stories } from "./stories";
import { catalog } from "./catalog";
import * as T from "three";
export const canvas = document.createElement("canvas");
canvas.width = 960;
canvas.height = 720;
const c = canvas.getContext("2d")!;
export const display = new T.CanvasTexture(canvas);
display.colorSpace = T.SRGBColorSpace;
const [cover, poster, grid] = ["xm7.jpg", "borzaya.jpg", "xm3.png"].map(
  (src) => {
    const img = new Image();
    img.src = "/" + src;
    return img;
  },
);
const local = import.meta.glob<string>("./audio/*.{mp3,m4a,ogg,wav,flac}", {
  eager: true,
  query: "?url",
  import: "default",
});
const songs = catalog.map((song, i) => {
  const prefix = "./audio/" + String(i + 1).padStart(2, "0") + ".";
  const file = Object.entries(local).find(([key]) =>
    key.startsWith(prefix),
  )?.[1];
  return { ...song, source: file || song.preview, full: !!file };
});
const audio = new Audio();
audio.preload = "metadata";
let failure = false;
function loadSong() {
  failure = false;
  audio.src = songs[track].source;
}
async function play() {
  if (failure) loadSong();
  try {
    await audio.play();
  } catch (e) {
    if (!(e instanceof DOMException && e.name === "AbortError")) failure = true;
  }
}
audio.onerror = () => {
  failure = true;
};
audio.onended = () => skip(1, true);
const time = (n: number) =>
  Math.floor(n / 60) + ":" + String(Math.floor(n % 60)).padStart(2, "0");
let page = 0,
  track = 0;
export const controls = ["ШУМ", "ЯРКОСТЬ", "КОНТРАСТ", "КАНАЛЫ"];
const channels = ["ШУМ", "О ГРУППЕ", "КЛИП", "ПЛЕЕР"];
const levels = [1, 1, 1, 0];

// Apply the controls in display space, independently of Canvas 2D filter support.
const pictureSettings = new T.Vector2(1, 1);
export function screenMaterial() {
  const material = new T.MeshBasicMaterial({ map: display });
  material.onBeforeCompile = (shader) => {
    shader.uniforms.pictureSettings = { value: pictureSettings };
    shader.fragmentShader =
      "uniform vec2 pictureSettings;\n" +
      shader.fragmentShader.replace(
        "#include <colorspace_fragment>",
        `#include <colorspace_fragment>
       vec3 lit = gl_FragColor.rgb * pictureSettings.x;
       gl_FragColor.rgb = clamp((lit - 0.5) * pictureSettings.y + 0.5, 0.0, 1.0);`,
      );
  };
  return material;
}
let changed = -5000,
  flash = -5000,
  message = "";
let reading: number | null = null;
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
let offset = 0,
  limit = 0,
  auto = false,
  resumeAt = 0,
  lastFrame = 0;
export function isReading() {
  return reading !== null;
}
export function scrollStory(delta: number) {
  offset = T.MathUtils.clamp(offset + delta, 0, limit);
  resumeAt = performance.now() + 4500;
}
function showStory(index: number | null) {
  offset = 0;
  auto = !reducedMotion.matches;
  resumeAt = performance.now() + 1000;
  reading = index;
  hits = [];
  flash = performance.now();
  message = "";
}
let interference = 0;
export function signal(noise: number) {
  interference = noise;
  if (powered) {
    message = "СИГНАЛ   " + Math.round(100 * (1 - noise)) + "%";
    changed = performance.now();
  }
}
export function power() {
  switchPower();
  if (!powered) {
    audio.pause();
    closeClip();
    hits = [];
  } else home();
}
export function tune(channel: number, sound = true) {
  if (!powered) return;
  if (sound) detent();
  reading = null;
  closeClip();
  if (channel === 2) audio.pause();
  if (channel === 3 && !audio.src) loadSong();
  hits = [];
  page = levels[3] = channel;
  if (channel === 1) broadcastStart = performance.now();
  flash = changed = performance.now();
  message = "КАНАЛ 0" + (page + 1) + "  " + channels[page];
}
export function home() {
  audio.pause();
  audio.currentTime = 0;
  levels.fill(1);
  tune(0, false);
  message = "";
}
export function dialAngle(i: number) {
  return i === 3 ? 1.2 - levels[i] * 0.8 : 1 - levels[i];
}
export function adjust(i: number) {
  if (i === 3) {
    tune((page + 1) % 4);
    return;
  }
  detent();
  levels[i] = (levels[i] + 1) % 3;
  changed = performance.now();
  message = controls[i] + "  " + ["Ⅰ", "Ⅱ", "Ⅲ"][levels[i]];
}
function skip(n: number, resume = !audio.paused) {
  track = (track + n + songs.length) % songs.length;
  loadSong();
  if (resume) void play();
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
  if (hit) hit.action(x);
  else if (!isReading()) adjust(3);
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
const storyLayouts = new Map<
  number,
  { rows: { text: string; y: number }[]; height: number }
>();
function layoutStory(index: number) {
  const cached = storyLayouts.get(index);
  if (cached) return cached;
  const rows: { text: string; y: number }[] = [];
  let y = 0;
  for (const paragraph of stories[index][1]) {
    if (!paragraph) {
      y += 14;
      continue;
    }
    let line = "";
    for (const word of paragraph.split(/\s+/)) {
      const candidate = line ? line + " " + word : word;
      if (line && c.measureText(candidate).width > 743) {
        rows.push({ text: line, y });
        y += 58;
        line = word;
      } else line = candidate;
    }
    rows.push({ text: line, y });
    y += 76;
  }
  const layout = { rows, height: y - 18 };
  storyLayouts.set(index, layout);
  return layout;
}
function teletext(index: number, now: number) {
  const [kind] = stories[index];
  const mint = "#b5e8cd";
  const number = String(index + 1).padStart(2, "0");
  label("ТТ 1" + number + "   /   " + kind, 480, 104, 35, mint);
  rect(103, 126, 754, 3, mint);
  label(songs[index].name, 480, 193, 54, pink);
  c.save();
  c.beginPath();
  c.rect(98, 216, 754, 328);
  c.clip();
  c.font = "bold 43px monospace";
  c.textAlign = "left";
  c.fillStyle = "#f2eee3";
  const { rows, height } = layoutStory(index);
  limit = Math.max(0, height - 240);
  if (auto && now > resumeAt)
    offset = Math.min(limit, offset + Math.min(120, now - lastFrame) * 0.027);
  lastFrame = now;
  for (const row of rows) {
    const y = 338 + row.y - offset;
    if (y < 202) continue;
    if (y > 600) break;
    c.fillText(row.text, 106, y, 743);
  }
  c.restore();
  rect(863, 216, 4, 328, "#484444");
  const thumb = (328 * 328) / (328 + limit);
  rect(863, 216 + (offset * 328) / (328 + limit), 4, thumb, mint);
  rect(103, 573, 754, 3, mint);
  label("‹ ПЛЕЕР", 245, 634, 38, mint);
  label(
    offset >= limit ? "СНАЧАЛА" : auto ? "Ⅱ ПАУЗА" : "▶ ЧИТАТЬ",
    690,
    634,
    34,
    mint,
  );
  hits.push({
    x: 0,
    y: 565,
    w: 960,
    h: 155,
    action: (x) => {
      if (x < 480) showStory(null);
      else if (offset >= limit) {
        offset = 0;
        auto = true;
        resumeAt = performance.now() + 1500;
      } else {
        auto = !auto;
        resumeAt = 0;
      }
    },
  });
}
let watching = false;
export function isClip() {
  return page === 2 && watching;
}
export function closeClip() {
  watching = false;
}
export const clipId = "SbJm6Pl7yGw";
function clipPoster() {
  if (watching) {
    rect(0, 0, 960, 720, "#090909");
    label("БОРЗАЯ    /    03", 480, 70, 30, pink);
    label("YOUTUBE ↗", 480, 670, 30);
    hits.push({
      x: 240,
      y: 605,
      w: 480,
      h: 115,
      action: () =>
        window.open(
          "https://www.youtube.com/watch?v=" + clipId,
          "_blank",
          "noopener,noreferrer",
        ),
    });
    return;
  }
  if (poster.naturalWidth) {
    const width = poster.naturalWidth,
      height = poster.naturalHeight;
    c.drawImage(
      poster,
      width * 0.036,
      0,
      width * 0.928,
      height,
      -48,
      0,
      1056,
      640,
    );
  }
  const fade = c.createLinearGradient(0, 310, 0, 668);
  fade.addColorStop(0, "#10100e00");
  fade.addColorStop(1, "#0d0d0b");
  c.fillStyle = fade;
  c.fillRect(0, 310, 960, 410);
  c.save();
  c.shadowColor = "#050504";
  c.shadowBlur = 12;
  label("Б О Р З А Я", 480, 502, 77, pink);
  label("▶  СМОТРЕТЬ КЛИП", 480, 592, 39);
  c.restore();
  hits.push({
    x: 0,
    y: 0,
    w: 960,
    h: 720,
    action: () => {
      watching = true;
    },
  });
}
const emblem = document.createElement("canvas");
emblem.width = 486;
emblem.height = 260;
const logo = new Image();
logo.onload = () => {
  const ctx = emblem.getContext("2d")!;
  ctx.drawImage(logo, 0, 0, 486, 260);
  ctx.globalCompositeOperation = "source-in";
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, 486, 260);
};
logo.src = "/xm1.png";

// Four shots from the band's live contact sheet, revealed in sequence.
const portraits = [
  [30, 567, 323, 500],
  [490, 8, 350, 514],
  [1284, 543, 337, 540],
  [1255, 5, 311, 472],
] as const;
let broadcastStart = 0;
function about(now: number) {
  const elapsed = Math.max(0, now - broadcastStart);
  const still = reducedMotion.matches;
  c.save();
  if (grid.naturalWidth) {
    portraits.forEach(([x, y, w, h], i) => {
      const reveal = still
        ? 1
        : T.MathUtils.clamp((elapsed - 110 * i) / 280, 0, 1);
      const scale = still ? 1 : 1 + 0.036 * (1 + Math.sin(elapsed / 2300 + i));
      const width = w / scale,
        height = h / scale;
      c.globalAlpha = reveal;
      c.drawImage(
        grid,
        x + (w - width) / 2,
        y + (h - height) / 2,
        width,
        height,
        240 * i,
        56,
        237,
        361,
      );
    });
  }
  c.globalAlpha = 1;
  rect(0, 0, 960, 405, "#302c2236");
  const shade = c.createLinearGradient(0, 0, 0, 410);
  shade.addColorStop(0, "#100f0db0");
  shade.addColorStop(0.41, "#100f0d00");
  shade.addColorStop(0.64, "#100f0d38");
  shade.addColorStop(1, "#121210");
  c.fillStyle = shade;
  c.fillRect(0, 0, 960, 720);
  c.shadowBlur = 10;
  c.shadowColor = "#080705";
  c.drawImage(emblem, 280, 256, 400, 214);
  const seconds = still ? 0 : Math.floor(elapsed / 1000);
  const digits = (n: number) => String(n % 60).padStart(2, "0");
  label(
    "SP  " + digits(Math.floor(seconds / 60)) + ":" + digits(seconds),
    658,
    61,
    32,
  );
  if (still || elapsed > 1450) {
    label("ЯРОСЛАВЛЬ", 300, 61, 32);
    if (still || elapsed % 1800 < 1250) {
      c.beginPath();
      c.arc(183, 50, 10, 0, Math.PI * 2);
      c.fillStyle = pink;
      c.fill();
    }
  }
  const copy = [
    "В нашей музыке встречаются",
    "европейская панк-волна,",
    "брекзит-кор и ирония.",
  ];
  copy.forEach((line, i) => {
    c.globalAlpha = still
      ? 1
      : T.MathUtils.clamp((elapsed - 330 - i * 150) / 260, 0, 1);
    label(line, 480, 510 + i * 55, 44);
  });
  c.restore();
}
export function draw(now: number, compact = false) {
  const duration = Number.isFinite(audio.duration) ? audio.duration : 0;
  const position = audio.currentTime;
  hits = [];
  rect(0, 0, 960, 720, "#161614");
  if (!page) {
    if (cover.naturalWidth) {
      // Extend only the curtain at the edges of the square artwork.
      const size = cover.naturalWidth;
      c.drawImage(cover, 0, 0, size * 0.06, size, 0, -46, 128, 800);
      c.drawImage(cover, size * 0.97, 0, size * 0.03, size, 856, -46, 104, 800);
      c.drawImage(cover, size * 0.06, 0, size * 0.91, size, 128, -46, 728, 800);
    }
  } else {
    if (page === 1) {
      about(now);
    } else if (page === 2) {
      clipPoster();
    } else if (reading !== null) {
      teletext(reading, now);
    } else {
      const open = () => showStory(track);
      label(
        "ТТ 1" + String(track + 1).padStart(2, "0") + "   ИСТОРИЯ ТРЕКА",
        480,
        634,
        36,
        "#b5e8cd",
      );
      hits.push(
        { x: 90, y: 586, w: 780, h: 110, action: open },
        { x: 75, y: 235, w: 810, h: 130, action: open },
      );
      label(
        "ШУМ   /   " + String(track + 1).padStart(2, "0") + " ИЗ 10",
        480,
        205,
        36,
        pink,
      );
      label(songs[track].name, 480, 309, 68);
      if (track === 5) label("при уч. Дмитрия «Фео» Порубова", 480, 356, 30);
      rect(140, 403, 680, 10, "#716e63");
      rect(140, 403, (680 * position) / (duration || 1), 10, pink);
      hits.push({
        x: 140,
        y: 370,
        w: 680,
        h: 87,
        action: (x) => {
          if (duration) audio.currentTime = ((x - 140) / 680) * duration;
        },
      });
      label(time(position), 182, 460, 32);
      label(duration ? time(duration) : "–:––", 780, 460, 32);
      ["|◀", !audio.paused ? "Ⅱ" : "▶", "▶|"].forEach((s, i) => {
        label(s, 280 + i * 200, 535, 48);
        hits.push({
          x: 180 + i * 200,
          y: 470,
          w: 200,
          h: 116,
          action: () => {
            if (i === 1) {
              if (audio.paused || failure) void play();
              else audio.pause();
            } else skip(i - 1);
          },
        });
      });
      label(
        failure
          ? "ОШИБКА · ПОВТОРИТЬ ▶"
          : songs[track].full
            ? "ХОХМА"
            : "ФРАГМЕНТ · APPLE MUSIC ↗",
        480,
        148,
        30,
        pink,
      );
      if (!songs[track].full)
        hits.push({
          x: 170,
          y: 97,
          w: 620,
          h: 78,
          action: () => {
            audio.pause();
            window.open(songs[track].link, "_blank", "noopener,noreferrer");
          },
        });
    }
  }
  const glitch = Math.max(
    0,
    1 - (now - flash) / 190,
    reducedMotion.matches ? 0 : interference ** 2 * 0.45,
  );
  if (glitch > 0) {
    for (let y = 0; y < 720; y += 40)
      c.drawImage(
        canvas,
        0,
        y,
        960,
        40,
        (Math.random() - 0.5) * 170 * glitch,
        y,
        960,
        40,
      );
  }
  const picture = page === 0 || page === 2;
  const strength = (picture ? [0.05, 0.255, 0.4] : [0.035, 0.12, 0.24])[
    levels[0]
  ];
  const snow = compact && picture && levels[0] === 2;
  c.globalAlpha = snow
    ? 1
    : Math.min(
        0.9,
        strength +
          glitch * 0.7 +
          interference * 0.43 +
          (compact && picture ? 0.065 : 0),
      );
  c.save();
  if (compact && picture) c.scale(2.45, 2.45);
  else if (picture) c.scale(1.55, 1.55);
  if (!reducedMotion.matches)
    c.translate(-Math.random() * 255, -Math.random() * 255);
  c.fillStyle = c.createPattern(grain, "repeat")!;
  c.fillRect(0, 0, 1300, 1000);
  c.restore();
  c.globalAlpha = 1;
  for (let y = 0; y < 720; y += 5) rect(0, y, 960, 2, "#1415102a");
  if (!reducedMotion.matches) {
    rect(0, ((now * 0.06) % 790) - 70, 960, 64, "#edfff909");
    if (picture && levels[0] > 0) {
      rect(0, 0, 960, 720, "rgba(18,15,10," + Math.random() * 0.034 + ")");
      const sweep = (now % 6400) / 820;
      if (sweep < 1) {
        const y = Math.floor(680 - sweep * 640);
        c.drawImage(canvas, 0, y, 960, 14, 9 * levels[0], y, 960, 14);
        rect(0, y, 960, 3, "#ecffef59");
        rect(0, y + 17, 960, 2, "#ecffef40");
      }
    }
  }
  if (compact) rect(0, 0, 960, 720, snow ? "#80b9e260" : "#74add924");
  const edge = c.createRadialGradient(480, 360, 290, 480, 360, 589);
  edge.addColorStop(0, "#fffbee06");
  edge.addColorStop(1, compact ? "#080f1888" : "#10110daa");
  c.fillStyle = edge;
  c.fillRect(0, 0, 960, 720);
  const glass = c.createRadialGradient(725, 155, 0, 725, 155, 330);
  glass.addColorStop(0, "#ceffdc29");
  glass.addColorStop(1, "#cee9cc00");
  c.fillStyle = glass;
  c.fillRect(0, 0, 960, 720);
  if (message && now - changed < 1400) {
    if (message.startsWith("СИГНАЛ")) rect(137, 66, 346, 62, "#060905ad");
    c.shadowColor = "black";
    c.shadowBlur = 7;
    label(message, 310, 110, 36, "#daffcd");
    c.shadowBlur = 0;
  }
  if (powered)
    pictureSettings.set([0.69, 1, 1.24][levels[1]], [0.74, 1, 1.42][levels[2]]);
  else pictureSettings.set(1, 1);
  beam(c, now);
  display.needsUpdate = true;
}
