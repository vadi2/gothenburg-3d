// Gateways through hand-built models. Ordinary houses get theirs from passages.js, which opens the wall while it is extruded. A
// model is finished geometry, so here the opening is cut out of its triangles; passages.js then draws the inside and lets the bike in.
import { distSqToSegment } from '../core/geo.js';

const LONGEST = 20;  // m: a longer street inside a landmark is a corridor (museums, arenas), which stays shut
const ON_WALL = 0.3; // m

/** The nearest wall to (x, z): {d: distance, ex, ez: its direction}. */
function wallAt(x, z, rings) {
  let best = { d: Infinity };
  for (const r of rings) for (let i = 0, n = r.length; i < n; i += 2) {
    const ax = r[i], az = r[i + 1], bx = r[(i + 2) % n], bz = r[(i + 3) % n], d = Math.sqrt(distSqToSegment(x, z, ax, az, bx, bz));
    if (d < best.d) { const l = Math.hypot(bx - ax, bz - az) || 1; best = { d, ex: (bx - ax) / l, ez: (bz - az) / l }; }
  }
  return best;
}

/** What is left of a building's entry in passages.js when only short streets from wall to wall go through it, or null. */
export function gatesOf(entry, rings) {
  const runs = [], shut = [];
  for (const run of entry.runs) {
    const p = run.p;
    let l = 0;
    for (let i = 2; i < p.length; i += 2) l += Math.hypot(p[i] - p[i - 2], p[i + 1] - p[i - 1]);
    const through = l <= LONGEST && wallAt(p[0], p[1], rings).d < ON_WALL && wallAt(p[p.length - 2], p[p.length - 1], rings).d < ON_WALL;
    (through ? runs : shut).push(run);
  }
  if (!runs.length) return null;
  const pieces = [], q = entry.pieces;
  for (let i = 0; i < q.length; i += 5) {
    const on = shut.some(({ p }) => { // the piece carries a street that stays shut
      for (let k = 2; k < p.length; k += 2) if (distSqToSegment((p[k - 2] + p[k]) / 2, (p[k - 1] + p[k + 1]) / 2, q[i], q[i + 1], q[i + 2], q[i + 3]) < 0.01) return true;
      return false;
    });
    if (!on) pieces.push(q[i], q[i + 1], q[i + 2], q[i + 3], q[i + 4]);
  }
  return { pieces, runs };
}

/**
 * The space of a gateway as convex blocks, each a list of planes [nx, ny, nz, d] in the model's own frame (inside: n·p < d).
 * `points` = the street in steps of at most 2 m, `floor(x, z)` = the ground in the model's frame, `local(x, z)` = world to model.
 */
export function gateBlocks(points, r, h, rings, floor, local) {
  const blocks = [], last = points.length - 1;
  for (let i = 0; i < last; i++) {
    const [ax, az] = points[i], [bx, bz] = points[i + 1], l = Math.hypot(bx - ax, bz - az);
    if (l < 1e-6) continue;
    const ux = (bx - ax) / l, uz = (bz - az) / l;
    // At the wall the block reaches out past the plinth, further where the street meets the wall at an angle.
    const reach = (x, z) => { const w = wallAt(x, z, rings); return 1 + r * Math.abs(ux * w.ex + uz * w.ez) / Math.max(0.4, Math.abs(ux * w.ez - uz * w.ex)); };
    const e0 = i ? 0.05 : reach(ax, az), e1 = i < last - 1 ? 0.05 : reach(bx, bz);
    const a = local(ax, az), b = local(bx, bz), y0 = floor(ax, az), y1 = floor(bx, bz);
    const x = (b[0] - a[0]) / l, z = (b[1] - a[1]) / l, at = x * a[0] + z * a[1], side = -z * a[0] + x * a[1], slope = (y1 - y0) / l;
    const roof = (up) => [-slope * x * up, up, -slope * z * up, up * (y0 - slope * at)];
    const top = roof(1), bottom = roof(-1);
    top[3] += h; bottom[3] += 1.5;
    blocks.push([[x, 0, z, at + l + e1], [-x, 0, -z, -at + e0], [-z, 0, x, side + r], [z, 0, -x, -side + r], top, bottom]);
  }
  return blocks;
}

export const inBlocks = (blocks, x, y, z) => blocks.some((b) => b.every(([nx, ny, nz, d]) => nx * x + ny * y + nz * z < d));

/** Cuts the blocks out of a geometry without an index. Returns whether anything was cut. */
export function carve(THREE, geometry, blocks) {
  const names = Object.keys(geometry.attributes), attrs = names.map((n) => geometry.attributes[n]);
  const p = geometry.attributes.position.array, tris = p.length / 9, W = attrs.reduce((n, a) => n + a.itemSize, 0);
  const drop = new Uint8Array(tris), extra = [];
  const read = (v) => { const out = []; for (const a of attrs) for (let k = 0; k < a.itemSize; k++) out.push(a.array[v * a.itemSize + k]); return out; };
  const P = names.slice(0, names.indexOf('position')).reduce((n, k) => n + geometry.attributes[k].itemSize, 0);
  const side = (v, [nx, ny, nz, d]) => nx * v[P] + ny * v[P + 1] + nz * v[P + 2] - d;
  /** The parts of a convex polygon outside the block, and nothing if all of it is outside. */
  const outside = (poly, block) => {
    const out = [];
    let rest = poly;
    for (const plane of block) {
      const s = rest.map((v) => side(v, plane)), inn = [], off = [];
      rest.forEach((v, i) => {
        const j = (i + 1) % rest.length, w = rest[j];
        (s[i] <= 0 ? inn : off).push(v);
        if ((s[i] <= 0) !== (s[j] <= 0)) { const t = s[i] / (s[i] - s[j]), m = v.map((q, k) => q + (w[k] - q) * t); inn.push(m); off.push(m); }
      });
      if (inn.length < 3) return null;
      if (off.length > 2) out.push(off);
      rest = inn;
    }
    return out;
  };
  /** Is triangle `o` wholly outside one plane of the block? Asked for every triangle of a house, so it tries the plane that ruled out the last one first. */
  const planes = blocks.map((b) => Float64Array.from(b.flat())), last = new Uint32Array(blocks.length);
  const clear = (b, o) => {
    const e = planes[b], n = e.length;
    for (let k = 0, i = last[b]; k < n; k += 4, i = i + 4 < n ? i + 4 : 0) {
      const x = e[i], y = e[i + 1], z = e[i + 2], d = e[i + 3];
      if (x * p[o] + y * p[o + 1] + z * p[o + 2] >= d && x * p[o + 3] + y * p[o + 4] + z * p[o + 5] >= d && x * p[o + 6] + y * p[o + 7] + z * p[o + 8] >= d) { last[b] = i; return true; }
    }
    return false;
  };
  for (let t = 0; t < tris; t++) {
    let polys = null;
    for (let b = 0; b < blocks.length; b++) {
      if (!polys && clear(b, t * 9)) continue;
      const block = blocks[b];
      polys = (polys ?? [[read(t * 3), read(t * 3 + 1), read(t * 3 + 2)]]).flatMap((poly) => { const parts = outside(poly, block); if (parts) drop[t] = 1; return parts ?? [poly]; });
    }
    if (drop[t]) for (const poly of polys) for (let i = 2; i < poly.length; i++) extra.push(poly[0], poly[i - 1], poly[i]);
  }
  const runs = []; // [first, end] of the triangles that stay
  let kept = 0;
  for (let t = 0; t < tris; t++) if (!drop[t]) { const from = t; while (t < tris && !drop[t]) t++; runs.push([from, t]); kept += t - from; }
  if (kept === tris) return false;
  let at = 0;
  names.forEach((name, i) => {
    const a = attrs[i], n = a.itemSize, array = new a.array.constructor((kept * 3 + extra.length) * n);
    let q = 0;
    for (const [from, end] of runs) { array.set(a.array.subarray(from * 3 * n, end * 3 * n), q); q += (end - from) * 3 * n; }
    for (const v of extra) for (let k = 0; k < n; k++) array[q++] = v[at + k];
    at += n;
    geometry.setAttribute(name, new THREE.BufferAttribute(array, n, a.normalized));
  });
  if (at !== W) throw new Error('gateways: attributes changed');
  geometry.computeBoundingSphere();
  return true;
}
