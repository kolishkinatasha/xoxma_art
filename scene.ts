import { glassGeometry, bezelGeometry } from "./glass";
import { evacuationPlan } from "./plan";
import { powered, unlock } from "./receiver";
import { rearPanel } from "./back";
import { cables } from "./cables";
import { parquet } from "./parquet";
import { stool, seatLift } from "./stool";
import { lace } from "./lace";
import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import {
  screenMaterial,
  power,
  signal,
  draw,
  click,
  home,
  controls,
  dialAngle,
  adjust,
  tune,
  isClip,
  closeClip,
  clipId,
  isReading,
  scrollStory,
} from "./screen";
export function mount(el: HTMLDivElement) {
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(30, 1, 0.1, 80);
  const renderer = new T.WebGLRenderer({ antialias: true, alpha: true });
  const view = renderer.domElement;
  el.append(view);
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  const group = new T.Group();
  group.position.y = seatLift;
  scene.add(group);
  const showFloorDetails = false;
  const plan = showFloorDetails ? evacuationPlan() : null;
  if (plan) group.add(plan.sheet);
  const classic = new T.Group(),
    compact = new T.Group();
  group.add(classic);
  let housing = classic;
  let floorMode = false;
  function mat(color: string, map: T.Texture | null = null, metalness = 0) {
    return new T.MeshStandardMaterial({
      color,
      map,
      metalness,
      roughness: 0.58,
    });
  }
  function worn(wood = false) {
    const a = document.createElement("canvas");
    a.width = a.height = 512;
    const c = a.getContext("2d")!;
    c.fillStyle = "#bbb";
    c.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 42000; i++) {
      c.fillStyle = Math.random() < 0.45 ? "#fff3" : "#120b0844";
      c.fillRect(
        Math.random() * 512,
        Math.random() * 512,
        1,
        wood ? Math.random() * 54 : Math.random() * 3,
      );
    }
    return new T.CanvasTexture(a);
  }
  const patina = worn(),
    caseMat = mat("#70412e", worn(true)),
    black = mat("#201f1c", patina),
    silver = mat("#c9bda9", patina, 0.42),
    trim = mat("#827467", patina, 0.25);
  function mesh(
    geo: T.BufferGeometry,
    m: T.Material,
    x: number,
    y: number,
    z: number,
  ) {
    const obj = new T.Mesh(geo, m);
    obj.position.set(x, y, z);
    obj.castShadow = obj.receiveShadow = true;
    housing.add(obj);
    return obj;
  }
  function box(
    w: number,
    h: number,
    d: number,
    x: number,
    y: number,
    z: number,
    m: T.Material,
    r = 0.025,
  ) {
    return mesh(new RoundedBoxGeometry(w, h, d, 3, r), m, x, y, z);
  }
  function disc(
    x: number,
    y: number,
    z: number,
    r: number,
    d: number,
    m: T.Material,
  ) {
    const obj = mesh(new T.CylinderGeometry(r, r, d, 48), m, x, y, z);
    obj.rotation.x = Math.PI / 2;
    return obj;
  }
  classic.add(stool(), cables());
  for (const a of [-1, 1])
    for (const b of [-1, 1])
      box(0.35, 0.14, 0.37, a * 1.04, 2.79, b * 0.74, black);
  const Y = 4.04;
  const showLace = false;
  if (showLace) classic.add(lace());
  const brass = mat("#edbb70", patina, 0.35);
  const ivory = mat("#e1deb5", patina, 0.09);
  const bronze = mat("#5c4728", patina, 0.28);
  box(3.68, 2.4, 2.05, 0, Y, 0, caseMat, 0.048);
  box(3.61, 2.33, 0.11, 0, Y, 1.03, bronze);
  box(3.56, 2.28, 0.09, 0, Y, 1.066, brass);
  box(3.51, 2.23, 0.08, 0, Y, 1.086, black);
  box(2.92, 2.18, 0.07, -0.26, Y, 1.11, ivory, 0.035);
  for (const a of [-1, 1]) {
    box(3.66, 0.052, 0.11, 0, Y + a * 1.165, 1.044, caseMat);
    box(0.052, 2.36, 0.11, a * 1.81, Y, 1.044, caseMat);
  }
  const geo = new T.PlaneGeometry(2.55, 1.9, 90, 68),
    p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i) / 1.275,
      y = p.getY(i) / 0.95;
    p.setXYZ(
      i,
      x * 1.275 * (1 - 0.035 * y * y - 0.098 * y ** 10),
      y * 0.95 * (1 - 0.045 * x * x - 0.115 * x ** 10),
      0.074 * (1 - x * x) * (1 - y * y),
    );
    // Project the image onto the glass without bending the menu along its rim.
    geo.attributes.uv.setXY(i, 0.5 + p.getX(i) / 2.55, 0.5 + p.getY(i) / 1.9);
  }
  const gasket = mesh(geo, black, -0.26, Y, 1.155);
  gasket.scale.set(1.049, 1.06, 0.6);
  const screen = mesh(geo, screenMaterial(), -0.26, Y, 1.185);
  screen.castShadow = false;
  group.add(gasket, screen);
  const dialX = 1.46;
  box(0.484, 2.18, 0.054, dialX, Y, 1.118, bronze);
  for (const x of [1.23, 1.69]) box(0.023, 2.18, 0.048, x, Y, 1.15, brass);
  const panel = document.createElement("canvas");
  panel.width = 256;
  panel.height = 1200;
  const c = panel.getContext("2d")!;
  c.fillStyle = "#514631";
  c.fillRect(0, 0, 256, 1200);
  for (let i = 0; i < 1200; i += 8) {
    c.fillStyle = "#b79860";
    c.fillRect(0, i, 256, 3);
  }
  c.fillStyle = "#302b22";
  c.fillRect(39, 0, 178, 1200);
  c.fillStyle = "#ffefbf";
  c.textAlign = "center";
  c.font = "italic bold 43px serif";
  c.fillText("Шум", 128, 69);
  c.font = "19px monospace";
  controls.forEach((s, i) => c.fillText(s, 128, [166, 347, 528, 786][i]));
  for (let i = 0; i < 4; i++) {
    const a = (i - 1.5) * 0.8;
    c.fillText(String(i + 1), 128 + 101 * Math.sin(a), 969 - 105 * Math.cos(a));
  }
  const print = new T.CanvasTexture(panel);
  print.colorSpace = T.SRGBColorSpace;
  mesh(
    new T.PlaneGeometry(0.43, 2.155),
    mat("#ffffff", print),
    dialX,
    Y,
    1.149,
  );
  const rows = [4.68, 4.355, 4.03, 3.39];
  const needles: T.Mesh[] = [];
  for (const [i, y] of rows.entries()) {
    const r = i === 3 ? 0.145 : 0.072;
    disc(dialX, y, 1.17, r * 1.1, 0.039, black);
    disc(dialX, y, 1.215, r, 0.068, brass);
    disc(dialX, y, 1.254, r * 0.84, 0.018, ivory);
    disc(dialX, y, 1.265, r * 0.68, 0.007, brass);
    const needle = box(0.018, r * 0.87, 0.014, dialX, y, 1.275, bronze);
    needle.geometry.translate(0, r * 0.36, 0);
    needle.rotation.z = dialAngle(i);
    needles.push(needle);
  }
  const lamp = new T.MeshBasicMaterial({ color: 0xa32a1a });
  disc(dialX, 3.095, 1.166, 0.082, 0.034, black);
  disc(dialX, 3.095, 1.19, 0.066, 0.038, bronze);
  const button = disc(dialX, 3.095, 1.221, 0.055, 0.05, lamp);
  housing = group;
  box(0.66, 0.12, 0.45, 0, 5.27, -0.32, black, 0.06);
  const rods = [-1, 1].map((side) => {
    const length = side === 1 ? 1.54 : 1.2;
    const pivot = new T.Group();
    group.add(pivot);
    pivot.position.set(side * 0.135, 5.365, -0.32);
    pivot.rotation.z = -side * 0.76;
    const rod = mesh(
      new T.CylinderGeometry(0.012, 0.019, length),
      silver,
      0,
      length / 2,
      0,
    );
    const cap = mesh(new T.SphereGeometry(0.035), trim, 0, length, 0);
    const target = mesh(
      new T.CylinderGeometry(0.14, 0.085, length + 0.12),
      new T.MeshBasicMaterial({ visible: false }),
      0,
      length / 2,
      0,
    );
    target.castShadow = target.receiveShadow = false;
    const joint = mesh(new T.SphereGeometry(0.064, 24, 16), bronze, 0, 0, 0);
    const sleeve = mesh(
      new T.CylinderGeometry(0.028, 0.041, 0.16, 24),
      trim,
      0,
      0.11,
      0,
    );
    const pin = disc(0, 0, 0.057, 0.026, 0.018, silver);
    pivot.add(rod, cap, target, joint, sleeve, pin);
    pivot.userData.antenna = true;
    return pivot;
  });
  function reception() {
    const error = Math.max(
      Math.abs(rods[0].rotation.z - 0.76),
      Math.abs(rods[1].rotation.z + 0.76),
    );
    signal(T.MathUtils.clamp((error - 0.055) * 1.65, 0, 1));
  }
  let dragging: T.Object3D | undefined;
  housing = classic;
  box(3.41, 2.17, 0.18, 0, Y, -1.03, black, 0.09);
  classic.add(rearPanel());
  // The two cabinets share receiver state and aerial.
  housing = compact;
  const graphite = mat("#262727", patina, 0.09);
  const rubber = mat("#101111");
  const edge = mat("#535557", patina, 0.24);
  const bodyY = 3.68;
  const base = 2.04;
  box(3.24, 3.14, 2.06, 0, bodyY, 0, graphite, 0.31);
  box(3.19, 3.09, 0.37, 0, bodyY, 0.9, rubber, 0.18);
  box(3.13, 3.03, 0.32, 0, bodyY, 0.946, graphite, 0.15);
  const floorGlass = glassGeometry();
  const bezel = mat("#1d1f22", null, 0.22);
  bezel.roughness = 0.34;
  bezel.side = T.DoubleSide;
  mesh(bezelGeometry(), bezel, 0, Y, 0);
  box(2.91, 0.58, 0.07, 0, 2.56, 1.096, rubber, 0.035);
  for (const a of [-1, 1]) {
    for (const b of [-1, 1])
      box(0.37, 0.12, 0.4, a * 1.12, base + 0.06, b * 0.69, rubber, 0.045);
    for (let i = 0; i < 13; i++)
      box(0.024, 0.56, 0.047, a * 1.613, 4.47, -0.61 + i * 0.081, rubber, 0.01);
  }
  const strip = document.createElement("canvas");
  strip.width = 1450;
  strip.height = 290;
  const ctx = strip.getContext("2d")!;
  ctx.fillStyle = "#252626";
  ctx.fillRect(0, 0, 1450, 290);
  for (let i = 0; i < 29; i++)
    for (let j = 0; j < 17; j++) {
      ctx.fillStyle = "#070706";
      ctx.beginPath();
      ctx.arc(27 + i * 14, 32 + j * 14, 5, 0, Math.PI * 2);
      ctx.fill();
    }
  ctx.fillStyle = "#d1d0bd";
  ctx.textAlign = "center";
  ctx.font = "italic bold 40px serif";
  ctx.fillText("Шум", 528, 144);
  ctx.font = "16px monospace";
  ctx.fillText("ТВ–02", 530, 174);
  const dialPositions = [-0.085, 0.225, 0.535, 0.93, 1.265];
  ctx.font = "bold 21px monospace";
  dialPositions.forEach((x, i) =>
    ctx.fillText(controls[i] ?? "СЕТЬ", 725 + x * 500, 42),
  );
  const labelMap = new T.CanvasTexture(strip);
  labelMap.colorSpace = T.SRGBColorSpace;
  mesh(
    new T.PlaneGeometry(2.86, 0.554),
    mat("#ffffff", labelMap),
    0,
    2.56,
    1.132,
  );
  for (let i = 0; i < 4; i++) {
    const x = dialPositions[i],
      r = i === 3 ? 0.167 : 0.109;
    disc(x, 2.52, 1.157, r * 1.1, 0.043, edge);
    disc(x, 2.52, 1.198, r, 0.07, rubber);
    disc(x, 2.52, 1.236, r * 0.86, 0.019, graphite);
    const marker = box(0.014, r * 0.72, 0.01, x, 2.52, 1.25, silver);
    marker.geometry.translate(0, r * 0.42, 0);
    needles.push(marker);
  }
  disc(dialPositions[4], 2.52, 1.16, 0.098, 0.05, black);
  const secondButton = disc(dialPositions[4], 2.52, 1.218, 0.066, 0.083, lamp);
  box(2.92, 2.67, 0.18, 0, bodyY, -1.03, rubber, 0.087);
  const rear = rearPanel();
  rear.scale.x = 0.84;
  rear.position.y = bodyY;
  const leads = cables();
  leads.scale.set(0.84, (bodyY - 0.4 - base) / (3.64 + seatLift), 1);
  leads.position.y = base + seatLift * leads.scale.y;
  compact.add(rear, leads);
  const rimLight = new T.PointLight(0xffedcf, 13, 6);
  rimLight.position.set(-2.6, 5.48, -1.6);
  compact.add(rimLight);
  function changeModel() {
    floorMode = !floorMode;
    group.remove(floorMode ? classic : compact);
    group.add(floorMode ? compact : classic);
    group.position.y = floorMode ? -base : seatLift;
    gasket.position.x = screen.position.x = floorMode ? 0 : -0.26;
    screen.geometry = gasket.geometry = floorMode ? floorGlass : geo;
    if (floorMode) gasket.scale.set(1.019, 1.025, 0.5);
    else gasket.scale.set(1.049, 1.06, 0.6);
    return floorMode;
  }
  const floor = new T.Mesh(
    new T.PlaneGeometry(10, 10),
    parquet(showFloorDetails),
  );
  floor.material.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <opaque_fragment>",
      `
 diffuseColor.a *= 1.0-smoothstep(1.45,4.55,length((cameraPosition-(vec4(vViewPosition,0.)*viewMatrix).xyz).xz));
 #include <opaque_fragment>`,
    );
  };
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);
  scene.fog = new T.FogExp2("#020202", 0.013);
  const spot = new T.SpotLight(0xfff1d3, 124, 20, 0.4, 0.91);
  spot.position.set(-2, 9, 2);
  spot.castShadow = true;
  spot.shadow.mapSize.set(2048, 2048);
  spot.shadow.normalBias = 0.009;
  scene.add(spot, new T.HemisphereLight(0xf1efe2, 0x80765c, 0.43));
  const rim = new T.PointLight(0xffe2b8, 23);
  rim.position.set(3, 6, -3);
  scene.add(rim);
  const fill = new T.PointLight(0xe2e8d6, 12);
  fill.position.set(-3, 4, 4);
  scene.add(fill);
  const minZoom = -1;
  let angle = -0.22,
    zoom = minZoom,
    current = minZoom;
  let orbit = angle;
  function resize() {
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(innerWidth, innerHeight, false);
  }
  resize();
  window.addEventListener("resize", resize);
  const ray = new T.Raycaster();
  function hit(e: MouseEvent) {
    ray.setFromCamera(
      new T.Vector2(
        (e.clientX / innerWidth) * 2 - 1,
        1 - (e.clientY / innerHeight) * 2,
      ),
      camera,
    );
    return ray.intersectObjects(group.children, true)[0];
  }
  function knob(h: T.Intersection | undefined) {
    if (!h) return -1;
    const p = group.worldToLocal(h.point.clone());
    if (floorMode) {
      if (p.z < 1.12 || Math.abs(p.y - 2.55) > 0.29) return -1;
      return dialPositions.findIndex(
        (x, i) => Math.abs(p.x - x) < (i === 3 ? 0.18 : 0.155),
      );
    }
    if (p.z < 1.135 || Math.abs(p.x - dialX) > 0.255) return -1;
    if (Math.abs(p.y - 3.095) < 0.139) return 4;
    return rows.findIndex(
      (y, i) => Math.abs(p.y - y) < (i === 3 ? 0.27 : 0.162),
    );
  }
  let start = 0,
    prev = 0,
    moved = false,
    pinch = 0;
  let textDrag = false,
    startY = 0;
  const fingers = new Map<number, T.Vector2>();
  view.onpointerdown = (e) => {
    view.setPointerCapture(e.pointerId);
    start = prev = e.clientX;
    startY = e.clientY;
    const parent = hit(e)?.object.parent;
    dragging = !fingers.size && parent?.userData.antenna ? parent : undefined;
    textDrag =
      !fingers.size &&
      current > 0.8 &&
      isReading() &&
      hit(e)?.object === screen;
    fingers.set(e.pointerId, new T.Vector2(e.clientX, e.clientY));
    moved = fingers.size > 1;
    pinch = 0;
  };
  const clamp = (n: number) => Math.max(minZoom, Math.min(1, n));
  view.onpointermove = (e) => {
    if (!fingers.has(e.pointerId)) {
      const h = hit(e),
        index = knob(h);
      if (plan && h?.object === plan.sheet) {
        view.title = "Развернуть план";
        view.style.cursor = "zoom-in";
        return;
      }
      view.title =
        (h?.object.parent?.userData.antenna
          ? "Потяните антенну"
          : index === 4
            ? powered
              ? "Выключить"
              : "Включить"
            : controls[index]) ??
        (h?.object === screen
          ? current < 0.8
            ? "Приблизить"
            : isReading()
              ? "Прокрутить текст"
              : ""
          : "");
      view.style.cursor =
        index >= 0 || h?.object.parent?.userData.antenna || h?.object === screen
          ? "pointer"
          : "grab";
      return;
    }
    if (dragging) {
      const side = dragging === rods[0] ? 1 : -1;
      const dx = (e.clientX - prev) * (Math.cos(orbit) < 0 ? -1 : 1);
      const dy = e.clientY - fingers.get(e.pointerId)!.y;
      fingers.get(e.pointerId)!.set(e.clientX, e.clientY);
      dragging.rotation.z =
        side *
        T.MathUtils.clamp(
          side * dragging.rotation.z + (dy * 0.45 - side * dx) * 0.012,
          0.12,
          1.38,
        );
      reception();
      prev = e.clientX;
      moved = true;
      return;
    }
    if (textDrag) {
      if (Math.abs(startY - e.clientY) > 4 || Math.abs(start - e.clientX) > 6)
        moved = true;
      if (moved)
        scrollStory(
          ((fingers.get(e.pointerId)!.y - e.clientY) * 720) /
            Math.min(innerWidth * 0.5, innerHeight * 0.7),
        );
      fingers.get(e.pointerId)!.set(e.clientX, e.clientY);
      return;
    }
    fingers.get(e.pointerId)!.set(e.clientX, e.clientY);
    if (fingers.size > 1) {
      const [a, b] = Array.from(fingers.values()),
        d = a.distanceTo(b);
      if (pinch) zoom = clamp(zoom + (d - pinch) / 240);
      pinch = d;
      return;
    }
    const threshold = e.pointerType === "touch" ? 10 : 4;
    if (Math.abs(e.clientX - start) > threshold) moved = true;
    if (moved) {
      angle += (e.clientX - prev) * 0.009;
      view.style.cursor = "grabbing";
    }
    prev = e.clientX;
  };
  function focus() {
    angle = Math.round(angle / (2 * Math.PI)) * 2 * Math.PI;
    zoom = 1;
  }
  function reset() {
    focus();
    zoom = minZoom;
    angle -= 0.22;
    rods[0].rotation.z = 0.76;
    rods[1].rotation.z = -0.76;
    signal(0);
    home();
  }
  view.onpointercancel = (e) => fingers.delete(e.pointerId);
  view.onpointerup = (e) => {
    fingers.delete(e.pointerId);
    prev = Array.from(fingers.values())[0]?.x ?? 0;
    if (dragging) {
      if (!moved) {
        const side = dragging === rods[0] ? 1 : -1;
        dragging.rotation.z =
          side *
          (Math.abs(Math.abs(dragging.rotation.z) - 0.76) < 0.05 ? 0.26 : 0.76);
        reception();
      }
      dragging = undefined;
      return;
    }
    if (moved) return;
    const h = hit(e);
    const index = knob(h);
    if (plan && h?.object === plan.sheet) {
      plan.open();
      return;
    }
    if (index === 4) {
      power();
      return;
    }
    if (!powered) {
      if (h?.object === screen) power();
      return;
    }
    if (index >= 0) {
      focus();
      adjust(index);
    } else if (h?.object === screen && h.uv) {
      focus();
      if (current > 0.8) click(h.uv.x * 960, (1 - h.uv.y) * 720);
    } else if (!h && current > 0.1) reset();
  };
  view.onwheel = (e) => {
    e.preventDefault();
    if (
      current > 0.8 &&
      isReading() &&
      hit(e)?.object === screen &&
      !e.ctrlKey
    ) {
      scrollStory(e.deltaY * (e.deltaMode === 1 ? 18 : 0.8));
      return;
    }
    zoom = clamp(zoom - e.deltaY * 0.0017);
  };
  let hideTimer = 0;
  function wake() {
    el.classList.remove("idle");
    clearTimeout(hideTimer);
    hideTimer = window.setTimeout(() => el.classList.add("idle"), 3500);
  }
  for (const event of ["pointermove", "pointerdown", "wheel", "keydown"])
    window.addEventListener(event, wake, { passive: true });
  for (const event of ["pointerdown", "keydown", "pointerup"])
    window.addEventListener(event, unlock, { capture: true });
  wake();
  window.onkeydown = (e) => {
    if (e.target instanceof HTMLButtonElement && e.key === "Enter") return;
    if (e.code === "KeyP" && !e.metaKey && !e.ctrlKey && !e.repeat) {
      power();
      return;
    }

    if (!e.metaKey && !e.ctrlKey && /^[1-4]$/.test(e.key)) {
      if (!powered) power();
      focus();
      tune(Number(e.key) - 1);
    }
    if (isReading() && ["ArrowUp", "ArrowDown"].includes(e.key)) {
      e.preventDefault();
      scrollStory(e.key === "ArrowUp" ? -67 : 67);
    }
    if (e.key === "Escape") reset();
    if (e.key === "ArrowLeft") angle -= 0.4;
    if (e.key === "ArrowRight") angle += 0.4;
    if (e.key === "+" || e.key === "Enter") focus();
    if (e.key === "-") zoom = clamp(zoom - 0.25);
  };
  let video: HTMLIFrameElement | undefined;
  const center = new T.Vector3();
  function syncClip() {
    const scale =
      innerHeight /
      (2 *
        Math.tan(T.MathUtils.degToRad(camera.fov / 2)) *
        (camera.position.z - 1.2));
    const width = 2.42 * scale;
    if (
      !isClip() ||
      current < 0.985 ||
      Math.cos(orbit) < 0.9999 ||
      width < 140
    ) {
      if (video) closeClip();
      video?.remove();
      video = undefined;
      return;
    }
    if (!video) {
      video = document.createElement("iframe");
      video.title = "ХОХМА — Борзая (официальное видео)";
      video.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
      video.allowFullscreen = true;
      video.referrerPolicy = "strict-origin-when-cross-origin";
      video.src =
        "https://www.youtube-nocookie.com/embed/" +
        clipId +
        "?playsinline=1&rel=0&autoplay=1";
      video.className = "clip";
      el.append(video);
    }
    screen.getWorldPosition(center).project(camera);
    const frameWidth = Math.max(356, Math.round(width));
    const sizeKey = [
      frameWidth,
      Math.round(width),
      innerWidth,
      innerHeight,
      Math.round(center.x * innerWidth),
      Math.round(center.y * innerHeight),
    ].join(":");
    if (video.dataset.size === sizeKey) return;
    video.dataset.size = sizeKey;
    video.width = String(frameWidth);
    video.style.transform =
      "translate(-50%,-50%) scale(" + Math.min(1, width / 356) + ")";
    video.height = String(Math.max(200, Math.round((width * 9) / 16)));
    video.style.left = Math.round(((center.x + 1) * innerWidth) / 2) + "px";
    video.style.top = Math.round(((1 - center.y) * innerHeight) / 2) + "px";
  }
  let last = -100,
    prevTime = 0;
  renderer.setAnimationLoop((now) => {
    const k = 1 - Math.exp(-0.009 * (now - prevTime));
    prevTime = now;
    current += (zoom - current) * k;
    orbit += (angle - orbit) * k;
    const far = floorMode
        ? Math.max(12.25, 7.85 / camera.aspect)
        : Math.max(16.45, 8.65 / camera.aspect),
      near = floorMode
        ? Math.max(7.98, 1.28 + 6.38 / camera.aspect)
        : Math.max(6.42, 1.28 + 7.15 / camera.aspect);
    const close = Math.max(0, current);
    const distance =
      current < 0 ? far * (1 - 0.75 * current) : far + (near - far) * current;
    const y = floorMode
      ? T.MathUtils.lerp(2.07, bodyY - base, close)
      : T.MathUtils.lerp(2.93 + seatLift / 2, Y + seatLift, close);
    camera.position.set(
      -distance * Math.sin(orbit),
      y + (floorMode ? 1.28 : 2.75) * (1 - close) * Math.max(1, distance / far),
      distance * Math.cos(orbit),
    );
    camera.lookAt(0, y, 0);
    lamp.color.setHex(powered ? 0xa32a1a : 0x521710);
    secondButton.position.z = button.position.z = powered ? 1.218 : 1.237;
    if (now - last > 40) {
      draw(now, floorMode);
      last = now;
    }
    el.classList.toggle("close", current > 0.52);
    needles.forEach(
      (n, i) => (n.rotation.z += (dialAngle(i % 4) - n.rotation.z) * k),
    );
    renderer.render(scene, camera);
    syncClip();
  });
  return {
    reset,
    focus,
    changeModel,
    turn: () => {
      angle += Math.PI;
      zoom = 0;
    },
  };
}
