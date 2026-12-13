import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { display, draw, click, home } from "./screen";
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
  scene.add(group);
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
    wood = mat("#956242", worn(true)),
    caseMat = mat("#70412e", worn(true)),
    black = mat("#201d20", patina),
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
    group.add(obj);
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
  for (const a of [-1, 1]) {
    for (const b of [-1, 1]) {
      const leg = box(0.21, 2.6, 0.21, a * 0.925, 1.28, b * 0.855, wood);
      leg.rotation.z = a * 0.112;
      leg.rotation.x = -b * 0.114;
      box(0.35, 0.14, 0.37, a * 1.1, 2.79, b * 0.74, black);
    }
    box(2, 0.32, 0.15, 0, 2.35, a * 0.704, wood);
    box(0.15, 0.32, 1.43, a * 0.78, 2.35, 0, wood);
    box(2, 0.135, 0.13, 0, 0.89, a * 0.9, wood);
    box(0.13, 0.135, 1.87, a * 0.99, 0.69, 0, wood);
    for (const b of [-1, 1])
      disc(b * 0.78, 2.36, a * 0.785, 0.044, 0.013, trim);
  }
  for (let i = -1; i <= 1; i++)
    box(2.78, 0.22, 0.787, 0, 2.61, i * 0.79, wood, 0.045);
  const Y = 4.04;
  box(3.68, 2.4, 2.05, 0, Y, 0, caseMat, 0.13);
  box(3.6, 2.32, 0.14, 0, Y, 1, silver, 0.068);
  box(3.53, 2.25, 0.1, 0, Y, 1.053, black, 0.05);
  box(2.82, 2.18, 0.12, -0.324, Y, 1.085, trim, 0.06);
  box(2.76, 2.12, 0.15, -0.324, Y, 1.105, black, 0.075);
  const geo = new T.PlaneGeometry(2.55, 1.9, 90, 68),
    p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i) / 1.275,
      y = p.getY(i) / 0.95;
    p.setXYZ(
      i,
      x * 1.275 * (1 - 0.035 * y * y - 0.045 * y ** 12),
      y * 0.95 * (1 - 0.04 * x * x - 0.055 * x ** 12),
      0.115 * (1 - x * x) * (1 - y * y),
    );
  }
  const screen = mesh(
    geo,
    new T.MeshBasicMaterial({ map: display }),
    -0.324,
    Y,
    1.185,
  );
  screen.castShadow = false;
  box(0.58, 2.16, 0.06, 1.426, Y, 1.114, trim);
  for (const y of [4.77, 4.21]) {
    disc(1.426, y, 1.164, 0.249, 0.045, black);
    disc(1.426, y, 1.21, 0.19, 0.08, silver);
    disc(1.426, y, 1.257, 0.158, 0.026, black);
    box(0.05, 0.292, 0.045, 1.426, y, 1.28, silver).rotation.z =
      y === 4.77 ? -0.58 : 0.75;
    for (let i = 0; i < 16; i++) {
      let t = i * 0.34 - 2.55;
      box(
        0.013,
        0.035,
        0.012,
        1.426 + 0.222 * Math.sin(t),
        y + 0.222 * Math.cos(t),
        1.19,
        silver,
      ).rotation.z = -t;
    }
  }
  for (let i = 0; i < 16; i++)
    box(0.485, 0.023, 0.024, 1.426, 3.23 + i * 0.044, 1.15, black, 0.006);
  disc(
    1.59,
    3.087,
    1.16,
    0.037,
    0.03,
    new T.MeshBasicMaterial({ color: 0xff4633 }),
  );
  for (let i = 0; i < 3; i++)
    box(0.096, 0.086, 0.064, 1.25 + i * 0.11, 3.087, 1.17, black);
  box(0.66, 0.12, 0.45, 0, 5.27, -0.32, black, 0.06);
  for (const a of [-1, 1]) {
    const l = a === 1 ? 1.54 : 1.2,
      t = a * 0.76;
    mesh(
      new T.CylinderGeometry(0.009, 0.018, l),
      silver,
      a * 0.11 + (l * Math.sin(t)) / 2,
      5.31 + (l * Math.cos(t)) / 2,
      -0.32,
    ).rotation.z = -t;
    mesh(
      new T.SphereGeometry(0.029),
      trim,
      a * 0.11 + l * Math.sin(t),
      5.31 + l * Math.cos(t),
      -0.32,
    );
  }
  box(3.41, 2.17, 0.18, 0, Y, -1.03, black, 0.09);
  const dark = mat("#050404");
  for (let i = 0; i < 36; i++)
    for (const y of [3.28, 4.81])
      box(0.041, 0.33, 0.03, (i - 17.5) * 0.083, y, -1.12, dark, 0.01);

  const logo = new Image();
  logo.onload = () => {
    const a = document.createElement("canvas");
    a.width = 486;
    a.height = 260;
    const c = a.getContext("2d")!;
    c.drawImage(logo, 0, 0, 486, 260);
    c.globalCompositeOperation = "source-in";
    c.fillStyle = "#bb987d";
    c.fillRect(0, 0, 486, 260);
    c.globalCompositeOperation = "destination-out";
    c.rotate(-0.32);
    for (let i = 0; i < 2800; i++)
      c.fillRect(
        Math.random() * 500 - 100,
        Math.random() * 410,
        Math.random() * 25,
        Math.random() * 1.6,
      );
    const map = new T.CanvasTexture(a);
    map.colorSpace = T.SRGBColorSpace;
    const mark = mesh(
      new T.PlaneGeometry(1.78, 0.95),
      new T.MeshStandardMaterial({ map, transparent: true }),
      0,
      Y,
      -1.124,
    );
    mark.rotation.y = Math.PI;
    mark.rotation.z = 0.1;
    mark.castShadow = false;
  };
  logo.src = "/xm1.png";
  const floor = new T.Mesh(new T.PlaneGeometry(80, 80), mat("#54454b", patina));
  floor.material.transparent = true;
  floor.material.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <opaque_fragment>",
      `
 diffuseColor.a *= 1.0-smoothstep(2.1,7.7,length((cameraPosition-(vec4(vViewPosition,0.)*viewMatrix).xyz).xz));
 #include <opaque_fragment>`,
    );
  };
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);
  scene.fog = new T.FogExp2("#0c0b0e", 0.013);
  const spot = new T.SpotLight(0xffe8db, 148, 20, 0.48, 0.94);
  spot.position.set(-2, 9, 2);
  spot.castShadow = true;
  spot.shadow.mapSize.set(2048, 2048);
  spot.shadow.normalBias = 0.009;
  scene.add(spot, new T.HemisphereLight(0xe9efff, 0x806575, 0.76));
  const rim = new T.PointLight(0xffacc8, 38);
  rim.position.set(3, 6, -3);
  scene.add(rim);
  const fill = new T.PointLight(0xbfeeff, 12);
  fill.position.set(-3, 4, 4);
  scene.add(fill);
  let angle = -0.22,
    zoom = 0,
    current = 0;
  group.rotation.y = angle;
  function resize() {
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(innerWidth, innerHeight);
  }
  resize();
  window.addEventListener("resize", resize);
  const ray = new T.Raycaster();
  function hit(e: PointerEvent) {
    ray.setFromCamera(
      new T.Vector2(
        (e.clientX / innerWidth) * 2 - 1,
        1 - (e.clientY / innerHeight) * 2,
      ),
      camera,
    );
    return ray.intersectObjects(group.children, false)[0];
  }
  let start = 0,
    prev = 0,
    moved = false,
    pinch = 0;
  const fingers = new Map<number, T.Vector2>();
  view.onpointerdown = (e) => {
    view.setPointerCapture(e.pointerId);
    start = prev = e.clientX;
    fingers.set(e.pointerId, new T.Vector2(e.clientX, e.clientY));
    moved = fingers.size > 1;
    pinch = 0;
  };
  const clamp = (n: number) => Math.max(0, Math.min(1, n));
  view.onpointermove = (e) => {
    if (!fingers.has(e.pointerId)) {
      view.style.cursor = hit(e)?.object === screen ? "pointer" : "grab";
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
    if (Math.abs(e.clientX - start) > 4) moved = true;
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
    zoom = 0;
    angle -= 0.22;
    home();
  }
  view.onpointercancel = (e) => fingers.delete(e.pointerId);
  view.onpointerup = (e) => {
    fingers.delete(e.pointerId);
    prev = Array.from(fingers.values())[0]?.x ?? 0;
    if (moved) return;
    const h = hit(e);
    if (h?.object === screen && h.uv) {
      focus();
      click(h.uv.x * 960, (1 - h.uv.y) * 720);
    } else if (!h && current > 0.1) reset();
  };
  view.onwheel = (e) => {
    e.preventDefault();
    zoom = clamp(zoom - e.deltaY * 0.0017);
  };
  window.onkeydown = (e) => {
    if (e.key === "Escape") reset();
    if (e.key === "ArrowLeft") angle -= 0.4;
    if (e.key === "ArrowRight") angle += 0.4;
    if (e.key === "+" || e.key === "Enter") focus();
    if (e.key === "-") reset();
  };
  let last = -100,
    prevTime = 0;
  renderer.setAnimationLoop((now) => {
    const k = 1 - Math.exp(-0.009 * (now - prevTime));
    prevTime = now;
    current += (zoom - current) * k;
    group.rotation.y += (angle - group.rotation.y) * k;
    const far = Math.max(15.85, 8.65 / camera.aspect),
      near = Math.max(5.98, 5.59 / camera.aspect);
    const x = -0.324 * current,
      y = 2.93 + 1.11 * current;
    camera.position.set(
      x,
      y + 2.75 * (1 - current),
      far + (near - far) * current,
    );
    camera.lookAt(x, y, 0);
    if (now - last > 55) {
      draw(now);
      last = now;
    }
    el.classList.toggle("close", current > 0.52);
    renderer.render(scene, camera);
  });
  return {
    reset,
    focus,
    turn: () => {
      angle += Math.PI;
      zoom = 0;
    },
  };
}
