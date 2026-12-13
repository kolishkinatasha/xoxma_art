import * as T from "three";

// Local coordinates face the viewer standing behind the cabinet.
export function rearPanel() {
  const panel = new T.Group();
  panel.rotation.y = Math.PI;
  panel.position.set(0, 4.04, -1.121);
  const sheet = document.createElement("canvas");
  sheet.width = 1980;
  sheet.height = 1200;
  const c = sheet.getContext("2d")!;
  c.scale(600, 600);
  c.translate(1.65, 1);
  c.fillStyle = "#302d29";
  c.fillRect(0 - 1.65, -1, 3.3, 2);
  function plate(
    x: number,
    y: number,
    w: number,
    h: number,
    color: string,
    edge: string,
  ) {
    c.beginPath();
    c.roundRect(x - w / 2, y - h / 2, w, h, 0.016);
    c.fillStyle = color;
    c.fill();
    c.lineWidth = 0.005;
    c.strokeStyle = edge;
    c.stroke();
  }
  function text(
    s: string,
    x: number,
    y: number,
    size: number,
    ink = "#cbc1a1",
  ) {
    c.fillStyle = ink;
    c.font = "bold " + size + "px monospace";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText(s, x, y);
  }
  const ink = "#30291e";
  for (const side of [-1, 1]) {
    for (const row of [-0.77, 0.77]) {
      const width = row < 0 ? 1.39 : 0.88;
      const center = side * (row < 0 ? 0.745 : 1.03);
      plate(center, row, width + 0.02, 0.38, "#1c1917", "#514b42");
      const count = row < 0 ? 18 : 11;
      for (let j = 0; j < count; j++) {
        const x = center + width * ((j + 0.5) / count - 0.5);
        plate(x, row, 0.045, 0.321, "#080705", "#554f45");
      }
    }
  }
  // Factory badge with a nod to the date of the album.
  plate(0, 0.77, 1.05, 0.383, "#bdaa81", "#181511");
  plate(0, 0.77, 1.005, 0.337, "#c4b186", ink);
  text("ТЕЛЕВИЗОР   «ШУМ-102»", 0, 0.671, 0.066, ink);
  text("220 В   ~   50 Гц    145 Вт", 0, 0.752, 0.045, ink);
  text("№ 131126   •   ЯРОСЛАВЛЬ", 0, 0.811, 0.047, ink);
  text("СДЕЛАНО В СССР", 0, 0.876, 0.044, ink);
  plate(-1.29, 0.386, 0.48, 0.255, "#161412", "#726959");
  plate(1.29, 0.386, 0.48, 0.255, "#161412", "#726959");
  text("СЕТЬ   220 В", 1.29, 0.189, 0.052);
  c.save();
  c.translate(1.275, -0.14);
  c.rotate(0.071);
  plate(0, 0, 0.516, 0.445, "#ac966a", "#554936");
  text("ВНИМАНИЕ", 0, -0.158, 0.061, "#651d12");
  c.strokeStyle = "#732413";
  c.lineWidth = 0.014;
  c.beginPath();
  c.moveTo(0, -0.111);
  c.lineTo(0.13, 0.094);
  c.lineTo(-0.13, 0.094);
  c.closePath();
  c.stroke();
  text("ϟ", 0, 0.02, 0.136, "#732413");
  text("ВЫСОКОЕ НАПРЯЖЕНИЕ", 0, 0.162, 0.04, ink);
  c.restore();
  inscription(c);
  for (let i = 0; i < 50000; i++) {
    c.fillStyle = i % 3 ? "#0a050328" : "#fff1c523";
    c.fillRect(
      Math.random() * 3.3 - 1.65,
      Math.random() * 2 - 1,
      0.002 + Math.random() * 0.011,
      0.003,
    );
  }
  const map = new T.CanvasTexture(sheet);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 8;
  const surface = new T.Mesh(
    new T.PlaneGeometry(3.3, 2),
    new T.MeshStandardMaterial({ map, roughness: 0.83 }),
  );
  surface.receiveShadow = true;
  panel.add(surface);
  const steel = new T.MeshStandardMaterial({
    color: 0x98866a,
    metalness: 0.39,
    roughness: 0.57,
  });
  const black = new T.MeshStandardMaterial({ color: 0x100f0e });
  function disc(x: number, y: number, z: number, r: number, m: T.Material) {
    const obj = new T.Mesh(new T.CylinderGeometry(r, r, 0.014, 24), m);
    obj.position.set(x, y, z);
    obj.rotation.x = Math.PI / 2;
    panel.add(obj);
  }
  for (const x of [-1.555, 1.555])
    for (const y of [-0.85, 0.85]) {
      disc(x, y, 0.006, 0.064, black);
      disc(x, y, 0.017, 0.039, steel);
      const slot = new T.Mesh(new T.BoxGeometry(0.064, 0.009, 0.005), black);
      slot.position.set(x, y, 0.025);
      slot.rotation.z = x + 2 * y;
      panel.add(slot);
    }
  for (const x of [-1.29, 1.32]) {
    const y = x < 0 ? -0.39 : -0.41;
    disc(x, y, 0.009, 0.114, steel);
    for (let i = 0; i < 4; i++) disc(x, y, 0.059 + i * 0.021, 0.067, black);
  }
  return panel;
}

// Individual cuts in the backing board, in texture pixels.
function inscription(c: CanvasRenderingContext2D) {
  c.save();
  c.translate(-0.085, 0);
  c.rotate(-0.086);
  c.scale(0.76 / 600, 0.76 / 600);
  c.translate(-545, -270);
  let seed = 151;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  function cut(path: string, width = 6) {
    width *= 0.84;
    const stroke = new Path2D(path);
    for (let i = 0; i < 6; i++) {
      c.save();
      c.translate(
        (random() - 0.5) * width,
        (random() - 0.5) * width + (i === 0 ? 3 : 0),
      );
      c.transform(
        1,
        (random() - 0.5) * 0.009,
        (random() - 0.5) * 0.018,
        1,
        0,
        0,
      );
      c.lineWidth = width * [1.28, 0.88, 0.47, 0.26, 0.17, 0.1][i];
      c.strokeStyle = [
        "#171410",
        "#67594a",
        "#97836d",
        "#ab9375",
        "#211c16",
        "#a7977b",
      ][i];
      if (i >= 1) {
        const gap = i === 1 ? 4 : 13;
        c.setLineDash([
          18 + random() * 49,
          random() * gap,
          6 + random() * 11,
          2 + random() * gap,
        ]);
      }
      c.stroke(stroke);
      c.restore();
    }
  }
  c.save();
  c.scale(0.615, 0.94);
  c.translate(-28, 0);
  // ЗДЕСЬ
  cut("M70 82 Q185 12 110 99 L81 115 Q170 80 132 155 Q104 193 52 152");
  cut("M171 159 L211 57 L252 49 L245 165 M157 191 L161 162 L267 152 L263 187");
  cut("M364 60 L305 68 L290 175 L361 161 M291 119 L343 107");
  cut("M463 78 Q447 43 403 91 Q352 189 450 150");
  cut("M496 57 L477 163 Q575 160 549 118 Q529 99 486 111");
  c.restore();
  c.save();
  c.scale(0.615, 0.94);
  c.translate(32, 0);
  // БЫЛА
  cut("M689 46 L619 55 L607 162 Q687 156 682 115 Q673 89 612 105");
  cut("M724 64 L709 166 Q789 149 763 118 L715 115 M801 53 L787 161");
  cut("M817 164 L873 48 L892 156");
  cut("M919 165 L981 42 L1002 161 M932 122 L1009 114");
  // ГРУППА
  cut("M1099 166 L1117 55 L1186 49");
  cut("M1203 173 L1217 57 Q1312 24 1275 91 Q1254 118 1209 111");
  cut("M1306 61 L1338 121 M1394 46 L1309 173");
  cut("M1401 164 L1416 54 L1484 50 L1476 166");
  cut("M1511 159 L1522 59 L1596 52 L1584 170");
  cut("M1610 168 L1677 45 L1698 162 M1630 125 L1704 116");
  c.restore();
  // ХОХМА
  cut("M59 217 L212 474 M231 194 L33 462", 11);
  cut("M343 219 C252 192 187 501 323 438 C408 399 428 176 329 236", 10);
  cut("M430 215 L568 457 M608 195 L397 471", 12);
  cut("M606 452 L659 211 L713 371 L818 198 L790 467", 10);
  cut("M834 467 L976 221 L1024 465 M859 382 L1057 351", 11);
  cut("M140 509 Q465 465 1017 493 L790 507", 4);
  c.restore();
}
