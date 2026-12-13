import * as T from "three";
import { seatLift } from "./stool";

type Point = [number, number, number];

// The TV and the floor rotate together. Heights in the path are measured from the floor.
export function cables() {
  const harness = new T.Group();
  function cord(radius: number, tint: number, points: Point[]) {
    const path = new T.CatmullRomCurve3(
      points.map(
        ([x, y, z]) => new T.Vector3(x, Math.max(y, radius) - seatLift, z),
      ),
    );
    const tube = new T.TubeGeometry(path, 240, radius, 10, false);
    const p = tube.attributes.position;
    const colors = [];
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i),
        z = p.getZ(i);
      // Keep the insulation above the boards and fade the remote end with the parquet.
      p.setY(i, Math.max(-seatLift + 0.001, p.getY(i)));
      const light = 1 - T.MathUtils.smoothstep(Math.hypot(x, z), 3, 4.6);
      colors.push(light, light, light);
    }
    tube.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
    const cable = new T.Mesh(
      tube,
      new T.MeshStandardMaterial({
        color: tint,
        roughness: 0.52,
        vertexColors: true,
      }),
    );
    harness.add(cable);
    const [x, y] = points[0];
    for (const [size, z, depth] of [
      [0.094, -1.137, 0.052],
      [0.061, -1.205, 0.1],
      [0.047, -1.27, 0.057],
    ]) {
      const plug = new T.Mesh(
        new T.CylinderGeometry(size, size, depth, 24),
        new T.MeshStandardMaterial({ color: 0x292324, roughness: 0.56 }),
      );
      plug.rotation.x = Math.PI / 2;
      plug.position.set(x, y - seatLift, z);
      harness.add(plug);
    }
  }
  cord(0.035, 0x211a1a, [
    [-1.32, 3.92, -1.2],
    [-1.32, 3.92, -1.33],
    [-1.48, 3.78, -1.56],
    [-1.68, 3.12, -1.58],
    [-1.74, 1.85, -1.32],
    [-1.69, 0.52, -0.84],
    [-1.71, 0.14, -0.52],
    [-1.8, 0.042, -0.19],
    [-2.12, 0, 0.38],
    [-2.24, 0, 1.17],
    [-1.78, 0, 1.62],
    [-1.43, 0, 1.44],
    [-1.65, 0, 1.05],
    [-2.22, 0.085, 0.95],
    [-2.88, 0, 1.31],
    [-3.58, 0, 1.39],
    [-4.8, 0, 1.07],
  ]);
  cord(0.025, 0x443831, [
    [1.29, 3.94, -1.2],
    [1.29, 3.94, -1.33],
    [1.22, 3.86, -1.55],
    [0.94, 3.42, -1.68],
    [0.42, 2.16, -1.73],
    [-0.24, 0.74, -1.69],
    [-0.77, 0.18, -1.63],
    [-1.25, 0.035, -1.57],
    [-1.84, 0, -1.38],
    [-2.45, 0, -0.74],
    [-2.67, 0, 0.19],
    [-3.06, 0, 0.78],
    [-3.77, 0, 1.03],
    [-4.85, 0, 0.88],
  ]);
  harness.traverse((obj) => {
    obj.castShadow = obj.receiveShadow = true;
  });
  return harness;
}
