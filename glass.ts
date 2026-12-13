import * as T from "three";

// CRT with a shallow bow and a tight radius at the corners.
function point(x: number, y: number) {
  return [
    1.29 * x * (1 - 0.022 * y * y - 0.035 * y ** 20),
    0.98 * y * (1 - 0.032 * x * x - 0.05 * x ** 18),
  ];
}
export function glassGeometry() {
  const glass = new T.PlaneGeometry(2, 2, 112, 88);
  const p = glass.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      y = p.getY(i);
    const [u, v] = point(x, y);
    p.setXYZ(i, u, v, 0.096 * (1 - 0.55 * x * x - 0.45 * y * y));
    glass.attributes.uv.setXY(i, 0.5 + u / 2.58, 0.5 + v / 1.96);
  }
  glass.computeVertexNormals();
  return glass;
}

export function bezelGeometry() {
  const geo = new T.BufferGeometry();
  const vertices: number[] = [],
    indices: number[] = [];
  const corners = [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
    [-1, -1],
  ];
  // From the inner rubber seal to the raised front lip and the side wall.
  const profile = [
    [0, 1.13],
    [0.06, 1.16],
    [0.13, 1.17],
    [0.87, 1.321],
    [0.95, 1.326],
    [1, 1.306],
    [1, 0.98],
  ];
  for (let side = 0; side < 4; side++) {
    for (let i = 0; i <= 64; i++) {
      const x = T.MathUtils.lerp(
        corners[side][0],
        corners[side + 1][0],
        i / 64,
      );
      const y = T.MathUtils.lerp(
        corners[side][1],
        corners[side + 1][1],
        i / 64,
      );
      const [u, v] = point(x, y);
      const outerX = x * 1.59 * (1 - 0.009 * y * y - 0.023 * y ** 24);
      const outerY =
        y * (y > 0 ? 1.21 : 1.17) * (1 - 0.018 * x * x - 0.026 * x ** 24);
      profile.forEach(([t, z], j) => {
        const a = vertices.length / 3,
          b = a - profile.length;
        vertices.push(
          T.MathUtils.lerp(u, outerX, t),
          T.MathUtils.lerp(v, outerY, t),
          z - 0.04 * x * x - 0.025 * y * y,
        );
        if (i && j) indices.push(b - 1, a, b, a, b - 1, a - 1);
      });
    }
  }
  geo.setAttribute("position", new T.Float32BufferAttribute(vertices, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}
