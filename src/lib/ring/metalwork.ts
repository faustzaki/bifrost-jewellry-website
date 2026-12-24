import { BufferAttribute, BufferGeometry, Matrix4, Vector3 } from "three";
import type { RingConfig } from "./config";
import { crownAt, reachAt, type Plane } from "./stone";

// Unit: 1 = 10 mm. The ring stands in the xy plane with the stone at +y.
const INNER = 0.84;
const TAU = Math.PI * 2;
const bandWidth = { slim: 0.165, classic: 0.215, bold: 0.31 };

export const stoneRadius = (carat: number) => 0.325 * Math.cbrt(carat);

/** Skins rings of points into one mesh. */
class Skin {
  points: number[] = [];
  index: number[] = [];
  add(rows: Vector3[][], closed: boolean) {
    const base = this.points.length / 3;
    const sides = rows[0].length;
    for (const row of rows) for (const p of row) this.points.push(p.x, p.y, p.z);
    for (let i = 0; i < (closed ? rows.length : rows.length - 1); i++)
      for (let j = 0; j < sides; j++) {
        const a = base + i * sides + j;
        const b = base + i * sides + ((j + 1) % sides);
        const c = base + ((i + 1) % rows.length) * sides + ((j + 1) % sides);
        const d = base + ((i + 1) % rows.length) * sides + j;
        this.index.push(a, b, c, a, c, d);
      }
  }
  tube(path: Vector3[], radii: number[], closed = false, sides = 10) {
    const n = path.length;
    let ref: Vector3 | undefined;
    const rows = path.map((p, i) => {
      const next = closed ? path[(i + 1) % n] : path[Math.min(i + 1, n - 1)];
      const prev = closed ? path[(i - 1 + n) % n] : path[Math.max(i - 1, 0)];
      const t = next.clone().sub(prev).normalize();
      ref ??= Math.abs(t.y) < 0.9 ? new Vector3(0, 1, 0) : new Vector3(1, 0, 0);
      ref = ref.clone().addScaledVector(t, -ref.dot(t)).normalize();
      const side = t.clone().cross(ref);
      return Array.from({ length: sides }, (_, j) => {
        const a = (TAU * j) / sides;
        return p
          .clone()
          .addScaledVector(ref!, Math.cos(a) * radii[i])
          .addScaledVector(side, Math.sin(a) * radii[i]);
      });
    });
    this.add(rows, closed);
  }
  geometry() {
    const g = new BufferGeometry();
    g.setAttribute("position", new BufferAttribute(new Float32Array(this.points), 3));
    g.setIndex(this.index);
    g.computeVertexNormals();
    return g;
  }
}

function bezier(p: [number, number][], n: number) {
  return Array.from({ length: n }, (_, i): [number, number] => {
    const t = i / (n - 1);
    const w = [(1 - t) ** 3, 3 * t * (1 - t) ** 2, 3 * t * t * (1 - t), t ** 3];
    return [0, 1].map((k) => p.reduce((sum, q, j) => sum + q[k] * w[j], 0)) as [number, number];
  });
}

export function metalwork(config: RingConfig, planes: Plane[], depth: number) {
  const skin = new Skin();
  const R = stoneRadius(config.carat);
  const pave = config.band === "pave";
  const width = bandWidth[config.width] * (pave ? 0.92 : 1);
  const thick = 0.165;
  const taper = (a: number) => Math.exp(-((Math.min(a, TAU - a) / 0.62) ** 2));

  // Band, slimmer towards the stone
  const rows: Vector3[][] = [];
  const power = pave ? 3.4 : 2.6;
  for (let i = 0; i < 160; i++) {
    const a = (TAU * i) / 160;
    const k = taper(a);
    const th = thick * (1 - 0.12 * k);
    const w = width * (1 - (pave ? 0.12 : 0.34) * k);
    rows.push(
      Array.from({ length: 20 }, (_, j) => {
        const t = (TAU * j) / 20;
        const [c, s] = [Math.cos(t), Math.sin(t)];
        const r = INNER + th / 2 + (Math.sign(c) * Math.abs(c) ** (2 / power) * th) / 2;
        return new Vector3(r * Math.sin(a), r * Math.cos(a), (Math.sign(s) * Math.abs(s) ** (2 / power) * w) / 2);
      }),
    );
  }
  skin.add(rows, true);

  // Head: claws rise from one point, follow the stone and close over its crown
  const top = INNER + thick * 0.88;
  const seat = top + depth * R + 0.015;
  const claw = 0.034 * Math.sqrt(R / 0.42);
  const angles =
    config.shape === "round"
      ? [0, 1, 2, 3, 4, 5].map((k) => (TAU * k) / 6)
      : [1, -1].flatMap((s) => [1, -1].map((t) => Math.atan2(s * (config.shape === "cushion" ? 1 : 1.38), t)));
  for (const az of angles) {
    const reach = reachAt(planes, az);
    const r = reach * R;
    const [c, s] = [Math.cos(az), Math.sin(az)];
    const tip = seat + crownAt(planes, reach * 0.86 * c, reach * 0.86 * s) * R + claw * 0.7;
    const edge = r + claw * 0.72;
    const path = [
      ...bezier(
        [
          [0.05, top - 0.05],
          [r * 0.75, top - 0.02],
          [edge + 0.02, seat - 0.24 * R],
          [edge, seat + 0.05 * R],
        ],
        22,
      ),
      ...bezier(
        [
          [edge, seat + 0.05 * R],
          [edge, tip - claw * 0.5],
          [r * 0.99, tip + claw * 0.15],
          [r * 0.86, tip],
        ],
        12,
      ).slice(1),
    ];
    skin.tube(
      path.map(([x, y]) => new Vector3(x * c, y, x * s)),
      path.map((_, i) => {
        const e = Math.min(1, (path.length - 1 - i) / 4);
        return Math.max(1e-4, claw * (1.12 - 0.14 * (i / path.length)) * Math.sqrt(1 - (1 - e) ** 2));
      }),
    );
  }
  const rail = Array.from({ length: 96 }, (_, i) => {
    const az = (TAU * i) / 96;
    const r = reachAt(planes, az) * R * 0.8;
    return new Vector3(r * Math.cos(az), seat - 0.27 * R, r * Math.sin(az));
  });
  skin.tube(
    rail,
    rail.map(() => 0.021),
    true,
    8,
  );

  // Small stones along the shoulders, clear of the head
  const small: Matrix4[] = [];
  if (pave) {
    const r = Math.min(0.062, width * 0.31);
    const stride = (r * 2.12) / (INNER + thick);
    for (let a = Math.max(0.3, R * 0.62); a < 1.75; a += stride)
      for (const side of [a, TAU - a]) {
        const y = INNER + thick * (1 - 0.12 * taper(side)) + 0.004;
        small.push(
          new Matrix4()
            .makeRotationZ(-side)
            .multiply(new Matrix4().makeTranslation(0, y, 0))
            .multiply(new Matrix4().makeScale(r, r, r)),
        );
      }
  }
  return { geometry: skin.geometry(), seat, small };
}
