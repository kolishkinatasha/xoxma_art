import * as T from "three";

export function parquet(showScratches: boolean) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 2048;
  const c = canvas.getContext("2d")!;
  c.fillStyle = "#150e0c";
  // Тёплый вариант паркета
  // c.fillStyle = "#141108";
  c.fillRect(0, 0, 2048, 2048);
  c.translate(1024, 1024);
  c.rotate(Math.PI / 4);
  let seed = 92;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const width = 54;
  function plank(x: number, y: number, vertical: boolean) {
    c.save();
    c.translate(x * width, y * width);
    if (vertical) c.rotate(-Math.PI / 2);
    c.beginPath();
    c.rect(1, 1, width * 4 - 2, width - 2);
    c.clip();
    const tone = Math.floor(random() * 31);
    c.fillStyle =
      "rgb(" +
      (72 + tone) +
      "," +
      (49 + tone * 0.76) +
      "," +
      (39 + tone * 0.63) +
      ")";
    /*
    c.fillStyle =
      "rgb(" +
      (67 + tone) +
      "," +
      (54 + tone * 0.81) +
      "," +
      (29 + tone * 0.52) +
      ")";
    */
    c.fillRect(0, 0, width * 4, width);
    for (let i = 0; i < 90; i++) {
      c.fillStyle = random() < 0.55 ? "#27140e24" : "#e7b27c19";
      // c.fillStyle = random() < 0.55 ? "#261d0b24" : "#d5b66a19";
      c.fillRect(
        random() * 290 - 100,
        random() * width,
        random() * 180,
        0.5 + random() * 1.6,
      );
    }
    c.fillStyle = "#edcc9655";
    c.fillRect(1, 1, width * 4, 1);
    c.fillRect(1, 1, 1, width);
    c.restore();
  }
  // Each step pairs one horizontal board with one pointing up.
  for (let y = -32; y <= 32; y++)
    for (let k = -8; k <= 8; k++) {
      const x = y + 8 * k;
      if (Math.abs(x) > 35) continue;
      plank(x, y, false);
      plank(x + 4, y + 1, true);
    }
  if (showScratches) {
    // Trace the same slide and turn back from each foot, in floor coordinates.
    c.rotate(-Math.PI / 4);
    c.scale(204.8, 204.8);
    for (const x of [-1.18, 1.18])
      for (const z of [-1.18, 1.18]) {
        for (let line = 0; line < 5; line++) {
          const dy = (line - 2) * 0.02;
          c.beginPath();
          for (let j = 0; j <= 52; j++) {
            const t = j / 52,
              a = t * 0.19;
            const px = x * Math.cos(a) - z * Math.sin(a) - t * 1.4;
            const pz =
              z * Math.cos(a) +
              x * Math.sin(a) +
              0.79 * t +
              0.13 * Math.sin(t * 4) +
              dy;
            c.lineTo(px, pz + 0.006 * random());
          }
          c.strokeStyle = line === 2 ? "#230f09ae" : "#e1ba83ac";
          c.lineWidth = line === 2 ? 0.036 : 0.014;
          c.setLineDash(
            line === 2
              ? []
              : [0.035 + random() * 0.15, 0.025 + random() * 0.08],
          );
          c.stroke();
        }
      }
  }
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 8;
  return new T.MeshStandardMaterial({
    map,
    bumpMap: map,
    bumpScale: 0.009,
    roughness: 0.73,
    transparent: true,
  });
}
