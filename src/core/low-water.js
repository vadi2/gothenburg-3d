// The river, the canals and the moat lie lower than the streets beside them. The ground and the parks are cut open along
// their shores, so that quay walls and banks (features/bridges.js) have something to stand in.
// No three.js or ctx here: the workers for the ground run this too.
import { moorings } from '../landmarks/afloat.js';
import { pointInRing } from './geo.js';

export const DROP = 1.6;  // m from the street down to the water. About 2 to 2.5 in reality (docs/reference/water-and-quays.md).
const LOW = new Set(['river', 'canal', 'stream']); // all that is joined to the harbour; ponds and lakes keep their shores
const CELL = 16;          // m

export const isLow = (w) => !!w.r && LOW.has(w.c);
/** Height of low water where the ground of the map is at h: level in the harbour, and rising along the small rivers. */
export const lowWater = (h) => Math.max(0, h - 1.1) * 1.5 + 0.05 - DROP;

/** Outlines [x, z, ...] of the low water, one list of rings per area. Islands that are really moored ships are left out. */
export function lowRings(water, buildings) {
  const at = moorings(buildings);
  return water.filter(isLow).map((w) => w.r.filter((r, k) => !k || !at.some(([x, y]) => pointInRing(x, y, r)))
    .map((r) => Float64Array.from(r, (v, i) => (i % 2 ? -v : v) / 10)));
}

/** Cuts the areas out of other shapes. */
export class Cutter {
  constructor(areas) {
    this.rows = new Map(); this.cells = new Map(); this.memo = new Map();
    areas.forEach((rings, id) => rings.forEach((r) => {
      for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) {
        const e = [r[j], r[j + 1], r[i], r[i + 1], id];
        if (e[1] === e[3] && e[0] === e[2]) continue;
        const c0 = Math.floor(Math.min(e[0], e[2]) / CELL), c1 = Math.floor(Math.max(e[0], e[2]) / CELL), r0 = Math.floor(Math.min(e[1], e[3]) / CELL), r1 = Math.floor(Math.max(e[1], e[3]) / CELL);
        for (let b = r0; b <= r1; b++) {
          push(this.rows, b, e);
          // Only the cells the edge runs through, a little widened.
          for (let a = c0; a <= c1; a++) if (passes(e, a * CELL - 0.01, b * CELL - 0.01, (a + 1) * CELL + 0.01, (b + 1) * CELL + 0.01)) push(this.cells, a * 65536 + b, e);
        }
      }
    }));
  }
  /** Is this spot in low water? */
  wet(x, z) {
    const odd = new Map();
    for (const e of this.rows.get(Math.floor(z / CELL)) ?? []) if (e[1] > z !== e[3] > z && x < (e[2] - e[0]) * (z - e[1]) / (e[3] - e[1]) + e[0]) odd.set(e[4], !odd.get(e[4]));
    for (const v of odd.values()) if (v) return true;
    return false;
  }
  /** 0: no water in the box, 2: nothing but water, else the shore lines that run through its cells. */
  look(x0, z0, x1, z1) {
    const found = new Set(), a1 = Math.floor(x1 / CELL), b1 = Math.floor(z1 / CELL);
    for (let a = Math.floor(x0 / CELL); a <= a1; a++) for (let b = Math.floor(z0 / CELL); b <= b1; b++) for (const e of this.cells.get(a * 65536 + b) ?? []) if (passes(e, x0, z0, x1, z1)) found.add(e);
    return found.size ? found : this.wet((x0 + x1) / 2, (z0 + z1) / 2) ? 2 : 0;
  }
  /**
   * What is left of a convex shape [x, z, ...] without the water, handed to out(ax, az, bx, bz, cx, cz, dx, dz) in pieces
   * with two sides along x. Returns false, without a call, if the shape is dry as a whole.
   */
  cut(shape, out) {
    let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
    for (let i = 0; i < shape.length; i += 2) { x0 = Math.min(x0, shape[i]); x1 = Math.max(x1, shape[i]); z0 = Math.min(z0, shape[i + 1]); z1 = Math.max(z1, shape[i + 1]); }
    const found = this.look(x0, z0, x1, z1);
    if (!found) return false;
    if (found === 2) return true;
    const near = [...found], sides = [], zs = [z0, z1];
    for (let i = 0, j = shape.length - 2; i < shape.length; j = i, i += 2) sides.push([shape[j], shape[j + 1], shape[i], shape[i + 1], -1]);
    // Every height where the picture changes: corners, and where two lines cross. In between, all is made of straight strips.
    const lines = [...sides, ...near];
    for (const e of lines) for (const z of [e[1], e[3]]) if (z > z0 && z < z1) zs.push(z);
    for (let i = 0; i < lines.length; i++) for (let j = Math.max(i + 1, sides.length); j < lines.length; j++) { const z = crossing(lines[i], lines[j]); if (z > z0 && z < z1) zs.push(z); }
    zs.sort((a, b) => a - b);
    for (let i = 1; i < zs.length; i++) {
      const a = zs[i - 1], b = zs[i], m = (a + b) / 2;
      if (b - a < 1e-3) continue;
      const at = (e, z) => (e[2] - e[0]) * (z - e[1]) / (e[3] - e[1]) + e[0], spans = sides.filter((e) => e[1] > m !== e[3] > m).sort((p, q) => at(p, m) - at(q, m));
      if (spans.length < 2) continue;
      const [left, right] = [spans[0], spans[spans.length - 1]], l = at(left, m), r = at(right, m);
      // Which waters is the left side in? Edges beyond the shape do not matter then.
      const inside = new Set(), odd = new Map();
      for (const e of this.rows.get(Math.floor(m / CELL)) ?? []) if (e[1] > m !== e[3] > m && l < at(e, m)) odd.set(e[4], !odd.get(e[4]));
      for (const [id, v] of odd) if (v) inside.add(id);
      let from = inside.size ? null : left;
      const strip = (p, q) => { if (at(q, m) - at(p, m) > 1e-3) out(at(p, a), a, at(q, a), a, at(q, b), b, at(p, b), b); };
      for (const e of near.filter((n) => n[1] > m !== n[3] > m && at(n, m) > l && at(n, m) < r).sort((p, q) => at(p, m) - at(q, m))) {
        inside.delete(e[4]) || inside.add(e[4]);
        if (inside.size) { if (from) strip(from, e); from = null; } else from ??= e;
      }
      if (from) strip(from, right);
    }
    return true;
  }
  /** Triangles (x y z each) without what lies in the water; colours go along. Heights stay what they are in the triangle. */
  trim(position, color) {
    const pos = [], col = [];
    let changed = false, kept = 0;
    const flush = (to) => { for (let k = kept; k < to; k++) { pos.push(position[k]); if (color) col.push(color[k]); } };
    for (let i = 0; i < position.length; i += 9) {
      const [ax, ay, az, bx, by, bz, cx, cy, cz] = position.subarray(i, i + 9), det = (bz - cz) * (ax - cx) + (cx - bx) * (az - cz);
      const add = (...p) => {
        const v = [];
        for (let k = 0; k < 8; k += 2) {
          const s = ((bz - cz) * (p[k] - cx) + (cx - bx) * (p[k + 1] - cz)) / det, t = ((cz - az) * (p[k] - cx) + (ax - cx) * (p[k + 1] - cz)) / det;
          v.push([p[k], s * ay + t * by + (1 - s - t) * cy, p[k + 1]]);
        }
        for (const k of [0, 3, 1, 1, 3, 2]) { pos.push(...v[k]); if (color) col.push(color[i], color[i + 1], color[i + 2]); }
      };
      if (Math.abs(det) < 1e-6) continue;
      if (!this.cut([ax, az, bx, bz, cx, cz], (...p) => { if (!changed || kept < i) { flush(i); kept = i; changed = true; } add(...p); })) continue;
      if (kept < i) { flush(i); kept = i; } // all of it is water
      changed = true; kept = i + 9;
    }
    if (!changed) return { position, color };
    flush(position.length);
    return { position: Float32Array.from(pos), color: color && Float32Array.from(col) };
  }
}

function push(map, key, v) { const a = map.get(key); if (a) a.push(v); else map.set(key, [v]); }

/** Does the line e touch the box? */
function passes(e, x0, z0, x1, z1) {
  let a = 0, b = 1;
  for (const [p, d, lo, hi] of [[e[0], e[2] - e[0], x0, x1], [e[1], e[3] - e[1], z0, z1]]) {
    if (d === 0) { if (p < lo || p > hi) return false; continue; }
    const s = (lo - p) / d, t = (hi - p) / d;
    a = Math.max(a, Math.min(s, t)); b = Math.min(b, Math.max(s, t));
  }
  return a <= b;
}

/** z where two lines cross, or NaN. */
function crossing(p, q) {
  const px = p[2] - p[0], pz = p[3] - p[1], qx = q[2] - q[0], qz = q[3] - q[1], d = px * qz - pz * qx;
  if (Math.abs(d) < 1e-9) return NaN;
  const s = ((q[0] - p[0]) * qz - (q[1] - p[1]) * qx) / d, t = ((q[0] - p[0]) * pz - (q[1] - p[1]) * px) / d;
  return s < 0 || s > 1 || t < 0 || t > 1 ? NaN : p[1] + s * pz;
}
