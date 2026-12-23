// Geometry helpers shared by features.
// Data is stored in decimetres, x = east, y = north (see pipeline/build_city.py).
// three.js world: x = east (m), y = up (m), z = -north (m).
import * as THREE from 'three';
import { packRibbons, ribbonMesh } from './ribbons.js';

export const DM = 0.1;

/** Flat [x_dm, y_dm, ...] -> array of [x, z] in world metres. */
export function flatToXZ(flat) {
  const out = new Array(flat.length / 2);
  for (let i = 0, j = 0; i < flat.length; i += 2, j++) out[j] = [flat[i] * DM, -flat[i + 1] * DM];
  return out;
}

let block = new ArrayBuffer(0), used = 0;
/**
 * A Float64Array for n numbers that stay in memory. Loading makes ~100,000 of them for short outlines: views on shared
 * blocks are over twice as fast to make as an allocation each, and leave the garbage collector less to track.
 */
export function pooled(n) {
  if (n > 512) return new Float64Array(n);
  if (used + n * 8 > block.byteLength) { block = new ArrayBuffer(1 << 17); used = 0; }
  const out = new Float64Array(block, used, n);
  used += n * 8;
  return out;
}

/** Flat [x_dm, y_dm, ...] -> Float64Array [x0, z0, x1, z1, ...] in world metres (don't use its `.buffer`: that is shared). */
export function flatToXZArray(flat) {
  const out = pooled(flat.length);
  for (let i = 0; i < flat.length; i += 2) { out[i] = flat[i] * DM; out[i + 1] = -flat[i + 1] * DM; }
  return out;
}

export function ringBounds(xz) {
  let minx = Infinity, minz = Infinity, maxx = -Infinity, maxz = -Infinity;
  for (let i = 0; i < xz.length; i += 2) {
    const x = xz[i], z = xz[i + 1];
    if (x < minx) minx = x; if (x > maxx) maxx = x;
    if (z < minz) minz = z; if (z > maxz) maxz = z;
  }
  return { minx, minz, maxx, maxz };
}

/** Even-odd point in polygon for an XZ Float64Array ring. */
export function pointInRing(x, z, xz) {
  let inside = false;
  const n = xz.length;
  for (let i = 0, j = n - 2; i < n; j = i, i += 2) {
    const xi = xz[i], zi = xz[i + 1], xj = xz[j], zj = xz[j + 1];
    if ((zi > z) !== (zj > z) && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) inside = !inside;
  }
  return inside;
}

/**
 * pointInRing for a large ring that is asked about often: returns test(x, z) with identical answers.
 * Edges are sorted into horizontal bands, so a test only visits those near z. The ring must not change afterwards.
 */
export function ringTester(xz) {
  const n = xz.length, bands = Math.max(1, n >> 3);
  const { minz, maxz } = ringBounds(xz);
  const scale = maxz > minz ? bands / (maxz - minz) : 0;
  const bandOf = (z) => Math.min(bands - 1, Math.floor((z - minz) * scale));
  const lists = Array.from({ length: bands }, () => []);
  for (let i = 0, j = n - 2; i < n; j = i, i += 2) {
    const a = xz[i + 1], b = xz[j + 1];
    if (a === b) continue; // level edges never count
    for (let k = bandOf(Math.min(a, b)), end = bandOf(Math.max(a, b)); k <= end; k++) lists[k].push(i, j);
  }
  return (x, z) => {
    if (!(z >= minz && z <= maxz)) return false;
    const e = lists[bandOf(z)];
    let inside = false;
    for (let k = 0; k < e.length; k += 2) {
      const i = e[k], j = e[k + 1], xi = xz[i], zi = xz[i + 1], xj = xz[j], zj = xz[j + 1];
      if ((zi > z) !== (zj > z) && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) inside = !inside;
    }
    return inside;
  };
}

/** Squared distance from point to segment. */
export function distSqToSegment(px, pz, ax, az, bx, bz) {
  const dx = bx - ax, dz = bz - az;
  const l2 = dx * dx + dz * dz;
  let t = l2 > 0 ? ((px - ax) * dx + (pz - az) * dz) / l2 : 0;
  t = Math.max(0, Math.min(1, t));
  const cx = ax + t * dx - px, cz = az + t * dz - pz;
  return cx * cx + cz * cz;
}

/**
 * Triangulate polygon rings (decimetre flats, first = outer) into world-space triangles.
 * Returns {positions: number[] (x,y,z...)} for a flat surface at height y (or yFn(x,z)).
 */
export function triangulateRings(rings, y, out = []) {
  const contour = ringToV2(rings[0]);
  const holes = rings.slice(1).map(ringToV2);
  const tris = THREE.ShapeUtils.triangulateShape(contour, holes);
  const all = contour.concat(...holes);
  const yf = typeof y === 'function' ? y : () => y;
  for (const t of tris) pushUpTri(out, all[t[0]], all[t[1]], all[t[2]], yf);
  return out;
}

/**
 * Push one triangle given in (x, north) Vector2s into a world-space position array,
 * wound so its face points up (+y) regardless of the input winding.
 */
export function pushUpTri(out, a, b, c, yf) {
  const ax = a.x, az = -a.y, bx = b.x, bz = -b.y, cx = c.x, cz = -c.y;
  // y component of (b-a) x (c-a) in (x, y, z) space: (bz-az)*(cx-ax) - (bx-ax)*(cz-az)
  const up = (bz - az) * (cx - ax) - (bx - ax) * (cz - az);
  if (up >= 0) out.push(ax, yf(ax, az), az, bx, yf(bx, bz), bz, cx, yf(cx, cz), cz);
  else out.push(ax, yf(ax, az), az, cx, yf(cx, cz), cz, bx, yf(bx, bz), bz);
}

function ringToV2(flat) {
  const pts = [];
  for (let i = 0; i < flat.length; i += 2) pts.push(new THREE.Vector2(flat[i] * DM, flat[i + 1] * DM));
  return pts;
}

/**
 * Build flat ribbons (roads, rails, paths) along polylines: see ribbons.js for the items.
 * Returns a non-indexed BufferGeometry with position + color + normal.
 */
export function buildRibbons(items, heightAt) {
  const { position, color } = ribbonMesh(packRibbons(items), heightAt), g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(position, 3));
  g.setAttribute('color', new THREE.BufferAttribute(color, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(flatNormals(position), 3));
  return g;
}

/**
 * Paving that knows which way it is laid: `blue` replaces the blue of its colour, and street-surfaces.js reads the
 * direction back from it. A triangle keeps one colour all the way from here to the screen, so this costs nothing.
 * Squares (0.3 to 0.4): along their edges. Streets (0.41 to 0.51): rows of setts across the street.
 */
export const squareBlue = (ring) => {
  // The mean direction of all edges, long ones counting most; edges at right angles count as the same.
  let c = 0, s = 0;
  for (let i = 0, n = ring.length; i < n; i += 2) {
    const j = (i + 2) % n, dx = ring[j] - ring[i], dz = ring[j + 1] - ring[i + 1], a = 4 * Math.atan2(dz, dx), l = dx * dx + dz * dz;
    c += l * Math.cos(a); s += l * Math.sin(a);
  }
  return 0.3 + 0.1 * turn(Math.atan2(s, c) / (2 * Math.PI));
};
export const streetBlue = (dx, dz) => 0.41 + 0.1 * turn(Math.atan2(dz, dx) / Math.PI);
/**
 * One piece of a footpath, a to b: its direction, centre line and width go into its colour, which stays close to that of
 * paving stone. street-surfaces.js reads them back, so that a path has two edges. kind: 0 gravel, 1 slabs, 2 steps.
 */
export function footpathColor(ax, az, bx, bz, width, kind) {
  const a = Math.atan2(bz - az, bx - ax) / Math.PI, k = Math.round((a - Math.floor(a)) * 4096) % 4096, t = k / 4096;
  if (!COS) { COS = new Float64Array(4096); SIN = new Float64Array(4096); for (let i = 0; i < 4096; i++) { COS[i] = Math.cos(i / 4096 * Math.PI); SIN[i] = Math.sin(i / 4096 * Math.PI); } }
  const off = ((bz + az) * COS[k] - (bx + ax) * SIN[k]) / 128; // of the middle, in units of 64 m
  return { r: 0.36 + 0.04 * (off - Math.floor(off)), g: 0.33 + 0.03 * t, b: 0.2 + 0.03 * kind + 0.005 * Math.min(width, 5) };
}
let COS, SIN; // of the 4096 directions a footpath can have
const turn = (t) => (Math.round((t - Math.floor(t)) * 360) % 360) / 360;

/** Per-face normals for non-indexed triangles: computeVertexNormals() without its per-vertex overhead. */
export function flatNormals(pos) {
  const out = new Float32Array(pos.length);
  for (let i = 0; i < pos.length; i += 9) {
    const bx = pos[i + 3], by = pos[i + 4], bz = pos[i + 5];
    const ux = pos[i + 6] - bx, uy = pos[i + 7] - by, uz = pos[i + 8] - bz;
    const vx = pos[i] - bx, vy = pos[i + 1] - by, vz = pos[i + 2] - bz;
    const x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx;
    const l = Math.sqrt(x * x + y * y + z * z) || 1;
    out[i] = out[i + 3] = out[i + 6] = x / l;
    out[i + 1] = out[i + 4] = out[i + 7] = y / l;
    out[i + 2] = out[i + 5] = out[i + 8] = z / l;
  }
  return out;
}

/** Deterministic 0..1 hash from an integer/string, for stable per-object variation. */
export function hash01(v) {
  let h = 2166136261 >>> 0;
  const s = String(v);
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); h ^= h >>> 15;
  return (h >>> 0) / 4294967295;
}

/** Seeded PRNG (mulberry32). */
export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
