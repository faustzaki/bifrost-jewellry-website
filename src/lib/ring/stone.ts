import type { Shape } from "./config";

type V3 = [number, number, number];
/** Half-space n·p <= d. A cut stone is convex, so a list of these describes it completely. */
export type Plane = [number, number, number, number];

const RAD = Math.PI / 180;
const tan = (deg: number) => Math.tan(deg * RAD);
export const GIRDLE = 0.018;

const polar = (r: number, deg: number, y: number): V3 => [r * Math.cos(deg * RAD), y, r * Math.sin(deg * RAD)];
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a: ArrayLike<number>, b: ArrayLike<number>) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (a: V3): V3 => {
  const l = Math.hypot(...a);
  return [a[0] / l, a[1] / l, a[2] / l];
};

function through(a: V3, b: V3, c: V3): Plane {
  const n = unit(cross(sub(b, a), sub(c, a)));
  const d = dot(n, a);
  return d > 0 ? [...n, d] : [-n[0], -n[1], -n[2], -d];
}

/** Facet leaning `angle` from horizontal, passing through distance r at height y. up is 1 or -1. */
function facet(azimuth: number, angle: number, r: number, y: number, up: 1 | -1): Plane {
  const s = Math.sin(angle * RAD);
  const c = Math.cos(angle * RAD) * up;
  return [s * Math.cos(azimuth * RAD), c, s * Math.sin(azimuth * RAD), s * r + c * y];
}

/** Round brilliant: table, 8 bezels, 8 stars, 16 upper halves, 8 mains, 16 lower halves. */
function brilliant(): Plane[] {
  const [table, crown, pavilion, star, lower] = [0.56, 34.5, 40.8, 0.79, 0.24];
  const top = GIRDLE + tan(crown) * (1 - table);
  const cos = Math.cos(22.5 * RAD);
  const starY = GIRDLE + tan(crown) * (1 - star * cos);
  const lowerY = -GIRDLE - tan(pavilion) * (1 - lower * cos);
  const out: Plane[] = [[0, 1, 0, top]];
  for (let k = 0; k < 8; k++) {
    const a = 45 * k;
    const s = polar(star, a + 22.5, starY);
    const l = polar(lower, a + 22.5, lowerY);
    out.push(facet(a, crown, 1, GIRDLE, 1), facet(a, pavilion, 1, -GIRDLE, -1));
    out.push(through(polar(table, a, top), polar(table, a + 45, top), s));
    for (const q of [0, 22.5]) {
      out.push(through(s, polar(1, a + q, GIRDLE), polar(1, a + q + 22.5, GIRDLE)));
      out.push(through(l, polar(1, a + q, -GIRDLE), polar(1, a + q + 22.5, -GIRDLE)));
    }
  }
  return out;
}

const girdle = (n: number, distance: (azimuth: number) => number): Plane[] =>
  Array.from({ length: n }, (_, k) => {
    const a = (360 / n) * (k + 0.5);
    return [Math.cos(a * RAD), 0, Math.sin(a * RAD), distance(a)];
  });

export function stonePlanes(shape: Shape): Plane[] {
  if (shape === "round") return [...brilliant(), ...girdle(32, () => 0.992)];

  if (shape === "oval") {
    // A brilliant stretched along the finger; planes transform by the inverse scale.
    const [sx, sz] = [0.86, 1.2];
    return [...brilliant(), ...girdle(32, () => 0.992)].map(([x, y, z, d]) => {
      const l = Math.hypot(x / sx, y, z / sz);
      return [x / sx / l, y / l, z / sz / l, d / l];
    });
  }

  if (shape === "cushion") {
    // Push every facet of a brilliant out to a rounded square.
    const reach = (x: number, z: number) => 0.94 * (Math.abs(x) ** 1.5 + Math.abs(z) ** 1.5) ** (1 / 1.5);
    const moved = brilliant().map(([x, y, z, d]): Plane => {
      const s = Math.hypot(x, z);
      return s < 1e-6 ? [x, y, z, d] : [x, y, z, d + s * (reach(x / s, z / s) - 1)];
    });
    return [...moved, ...girdle(32, (a) => reach(Math.cos(a * RAD), Math.sin(a * RAD)))];
  }

  // Emerald: a cut-corner rectangle with three steps above and three below.
  const [a, b] = [0.76, 1.06];
  const corner = (a + b) * Math.SQRT1_2 - 0.2;
  const out: Plane[] = [[0, 1, 0, GIRDLE + 0.25]];
  for (let k = 0; k < 8; k++) {
    const az = 45 * k;
    const r = k % 2 ? corner : k % 4 ? b : a;
    out.push([Math.cos(az * RAD), 0, Math.sin(az * RAD), r]);
    let [inset, y] = [0, GIRDLE];
    for (const [angle, step] of [
      [46, 0.1],
      [35, 0.13],
      [24, 0],
    ]) {
      out.push(facet(az, angle, r - inset, y, 1));
      inset += step;
      y += step * tan(angle);
    }
    [inset, y] = [0, -GIRDLE];
    for (const [angle, step] of [
      [53, 0.22],
      [44, 0.26],
      [36, 0],
    ]) {
      out.push(facet(az, angle, r - inset, y, -1));
      inset += step;
      y -= step * tan(angle);
    }
  }
  return out;
}

/** Turns the half-spaces into flat-shaded triangles: positions and facet normals. */
export function stoneMesh(planes: Plane[]) {
  const position: number[] = [];
  const normal: number[] = [];
  planes.forEach((p, i) => {
    const n: V3 = [p[0], p[1], p[2]];
    const u = unit(cross(n, Math.abs(n[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0]));
    const v = cross(n, u);
    let poly: V3[] = [
      [1, 1],
      [-1, 1],
      [-1, -1],
      [1, -1],
    ].map(([s, t]): V3 => [0, 1, 2].map((k) => n[k] * p[3] + (u[k] * s + v[k] * t) * 4) as V3);
    planes.forEach((q, j) => {
      if (i === j || poly.length < 3) return;
      const next: V3[] = [];
      poly.forEach((from, k) => {
        const to = poly[(k + 1) % poly.length];
        const df = dot(q, from) - q[3];
        const dt = dot(q, to) - q[3];
        if (df <= 1e-6) next.push(from);
        if (df > 1e-6 !== dt > 1e-6) {
          const t = df / (df - dt);
          next.push([0, 1, 2].map((c) => from[c] + (to[c] - from[c]) * t) as V3);
        }
      });
      poly = next;
    });
    for (let k = 1; k + 1 < poly.length; k++)
      for (const point of [poly[0], poly[k], poly[k + 1]]) {
        position.push(...point);
        normal.push(...n);
      }
  });
  return { position: new Float32Array(position), normal: new Float32Array(normal) };
}

/** Distance from the axis to the girdle in a direction. */
export const reachAt = (planes: Plane[], az: number) =>
  Math.min(
    ...planes
      .filter((p) => Math.abs(p[1]) < 1e-6)
      .map((p) => p[3] / Math.max(1e-6, p[0] * Math.cos(az) + p[2] * Math.sin(az))),
  );

/** Height of the crown above a point. */
export const crownAt = (planes: Plane[], x: number, z: number) =>
  Math.min(...planes.filter((p) => p[1] > 1e-3).map((p) => (p[3] - p[0] * x - p[2] * z) / p[1]));
