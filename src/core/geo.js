// Geometry helpers shared by features.
// Data is stored in decimetres, x = east, y = north (see pipeline/build_city.py).
// three.js world: x = east (m), y = up (m), z = -north (m).
import * as THREE from 'three';

export const DM = 0.1;

/** Flat [x_dm, y_dm, ...] -> array of [x, z] in world metres. */
export function flatToXZ(flat) {
  const out = new Array(flat.length / 2);
  for (let i = 0, j = 0; i < flat.length; i += 2, j++) out[j] = [flat[i] * DM, -flat[i + 1] * DM];
  return out;
}

/** Flat [x_dm, y_dm, ...] -> Float64Array [x0, z0, x1, z1, ...] in world metres. */
export function flatToXZArray(flat) {
  const out = new Float64Array(flat.length);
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
 * Build flat ribbons (roads, rails, paths) along polylines.
 * items: [{ xz: Float64Array, width, color: THREE.Color, y }]
 * Returns a non-indexed BufferGeometry with position + color + normal.
 */
export function buildRibbons(items, heightAt = () => 0) {
  const pos = [], col = [];
  for (const it of items) {
    const p = it.xz, n = p.length / 2;
    if (n < 2) continue;
    const hw = it.width / 2, c = it.color, yo = it.y ?? 0.05;
    const L = [], R = [];
    for (let i = 0; i < n; i++) {
      const x = p[2 * i], z = p[2 * i + 1];
      let nx = 0, nz = 0;
      if (i > 0) { const dx = x - p[2 * i - 2], dz = z - p[2 * i - 1]; const l = Math.hypot(dx, dz) || 1; nx += -dz / l; nz += dx / l; }
      if (i < n - 1) { const dx = p[2 * i + 2] - x, dz = p[2 * i + 3] - z; const l = Math.hypot(dx, dz) || 1; nx += -dz / l; nz += dx / l; }
      const nl = Math.hypot(nx, nz) || 1; nx /= nl; nz /= nl;
      // Miter, clamped so sharp corners don't spike.
      let m = 1;
      if (i > 0 && i < n - 1) {
        const dx = x - p[2 * i - 2], dz = z - p[2 * i - 1]; const l = Math.hypot(dx, dz) || 1;
        const cos = Math.abs((-dz / l) * nx + (dx / l) * nz);
        m = Math.min(1 / Math.max(cos, 0.3), 2.5);
      }
      const lx = x + nx * hw * m, lz = z + nz * hw * m, rx = x - nx * hw * m, rz = z - nz * hw * m;
      L.push([lx, heightAt(lx, lz) + yo, lz]);
      R.push([rx, heightAt(rx, rz) + yo, rz]);
    }
    for (let i = 0; i < n - 1; i++) {
      const a = L[i], b = R[i], cc = L[i + 1], d = R[i + 1];
      // Two triangles, CCW from above.
      pos.push(...a, ...cc, ...b, ...b, ...cc, ...d);
      for (let k = 0; k < 6; k++) col.push(c.r, c.g, c.b);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.computeVertexNormals();
  return g;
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
