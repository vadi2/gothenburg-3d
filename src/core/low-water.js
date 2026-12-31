// The river, the canals and the moat lie lower than the streets beside them. The ground and the parks are cut open along
// their shores, so that quay walls and banks (features/bridges.js) have something to stand in.
// No three.js or ctx here: the workers for the ground run this too.
import { SLOPE_HOLE } from '../bridges/eriksberg-slipway.js';
import { HOLE } from '../bridges/moat-steps.js';
import { HOLE as STAIR_HOLE } from '../landmarks/lion-steps.js';
import { brookHoles } from '../bridges/park-brook-plan.js';
import { isRapids } from '../bridges/rapids-plan.js';
import { moorings } from '../landmarks/afloat.js';
import { pointInRing } from './geo.js';

export const DROP = 1.6;  // m from the street down to the water. About 2 to 2.5 in reality (docs/reference/water-and-quays.md).
const LOW = new Set(['river', 'canal', 'stream']); // all that is joined to the harbour; ponds and lakes keep their shores
const CELL = 16;          // m

/** Ponds whose rim stands above the water, by the first corner of their outline in water.json: the ground is cut open there too, and their water lies SUNK_BY m lower. A rim of their own has to close the gap. */
const SUNK = new Set(['-15592,9406']); // Keillers park: features/keillers-pond.js
export const SUNK_BY = 0.5;
export const isSunk = (w) => !!w.r && SUNK.has(`${w.r[0][0]},${w.r[0][1]}`);

export const isLow = (w) => !!w.r && LOW.has(w.c);
/** Height of low water where the ground of the map is at h: level in the harbour, and rising along the small rivers. */
export const lowWater = (h) => Math.max(0, h - 1.1) * 1.5 + 0.05 - DROP;
/** Where a pile ends: 0.4 m under the surface of the water. Ponds are not lowered: theirs is the ground of the map, and on a hill `lowWater` lies far above it. */
export const pileFoot = (h) => Math.min(h, lowWater(h)) - 0.4;

/** Outlines [x, z, ...] of the low water and of what is sunk beside it, one list of rings per area. Islands that are really moored ships are left out. */
export function lowRings(water, buildings) {
  const at = moorings(buildings);
  return [...water.filter((w) => isLow(w) || isSunk(w) || (w.r && isRapids(w))).map((w) => w.r.filter((r, k) => !k || !at.some(([x, y]) => pointInRing(x, y, r)))
    .map((r) => Float64Array.from(r, (v, i) => (i % 2 ? -v : v) / 10))), [Float64Array.from(HOLE)], [Float64Array.from(STAIR_HOLE)], [Float64Array.from(SLOPE_HOLE)], ...brookHoles(water)];
}

/** Cuts the areas out of other shapes. */
export class Cutter {
  constructor(areas) {
    this.rows = new Map();
    let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
    for (const r of areas.flat()) for (let i = 0; i < r.length; i += 2) { x0 = Math.min(x0, r[i]); x1 = Math.max(x1, r[i]); z0 = Math.min(z0, r[i + 1]); z1 = Math.max(z1, r[i + 1]); }
    // Beyond these cells all is dry.
    this.a0 = Math.floor(x0 / CELL) - 1; this.a1 = Math.floor(x1 / CELL) + 1; this.b0 = Math.floor(z0 / CELL) - 1; this.b1 = Math.floor(z1 / CELL) + 1;
    this.w = this.a1 - this.a0 + 1;
    this.cells = areas.length ? new Array(this.w * (this.b1 - this.b0 + 1)) : []; // the shore lines in a cell, or true (water) or false
    this.z = NaN; this.spans = []; // see wet()
    areas.forEach((rings, id) => rings.forEach((r) => {
      for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) {
        const e = [r[j], r[j + 1], r[i], r[i + 1], id];
        if (e[1] === e[3] && e[0] === e[2]) continue;
        const c0 = Math.floor(Math.min(e[0], e[2]) / CELL), c1 = Math.floor(Math.max(e[0], e[2]) / CELL), r0 = Math.floor(Math.min(e[1], e[3]) / CELL), r1 = Math.floor(Math.max(e[1], e[3]) / CELL);
        for (let b = r0; b <= r1; b++) {
          push(this.rows, b, e);
          // Only the cells the edge runs through, a little widened.
          for (let a = c0; a <= c1; a++) if (passes(e, a * CELL - 0.01, b * CELL - 0.01, (a + 1) * CELL + 0.01, (b + 1) * CELL + 0.01)) { const i = (b - this.b0) * this.w + a - this.a0; if (this.cells[i]) this.cells[i].push(e); else this.cells[i] = [e]; }
        }
      }
    }));
  }
  /** Is this spot in low water? */
  wet(x, z) {
    if (z !== this.z) { // from where to where the line at this z runs through each water; the ground asks for it row by row
      this.z = z;
      const at = new Map();
      for (const e of this.rows.get(Math.floor(z / CELL)) ?? []) if (e[1] > z !== e[3] > z) push(at, e[4], (e[2] - e[0]) * (z - e[1]) / (e[3] - e[1]) + e[0]);
      this.spans = [...at.values()].flatMap((v) => v.sort((a, b) => a - b));
    }
    const s = this.spans;
    for (let i = 1; i < s.length; i += 2) if (x >= s[i - 1] && x < s[i]) return true;
    return false;
  }
  /** 0: no water in the box, 2: nothing but water, else the shore lines that run through its cells. */
  look(x0, z0, x1, z1) {
    const a0 = Math.max(Math.floor(x0 / CELL), this.a0), a1 = Math.min(Math.floor(x1 / CELL), this.a1), b1 = Math.min(Math.floor(z1 / CELL), this.b1);
    let found = null, shore = false, cell = false;
    for (let b = Math.max(Math.floor(z0 / CELL), this.b0); b <= b1; b++) for (let a = a0; a <= a1; a++) {
      const i = (b - this.b0) * this.w + a - this.a0;
      cell = this.cells[i] ??= this.wet((a + 0.5) * CELL, (b + 0.5) * CELL);
      if (typeof cell === 'boolean') continue;
      shore = true;
      for (const e of cell) if (passes(e, x0, z0, x1, z1)) (found ??= new Set()).add(e);
    }
    if (found) return found;
    return (shore ? this.wet((x0 + x1) / 2, (z0 + z1) / 2) : cell) ? 2 : 0; // without a shore, all cells are alike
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
    const parts = [], shades = []; // what is kept, in order
    let pos = [], col = [], changed = false, kept = 0;
    const flush = (to) => {
      if (pos.length) { parts.push(pos); shades.push(col); pos = []; col = []; }
      if (to > kept) { parts.push(position.subarray(kept, to)); if (color) shades.push(color.subarray(kept, to)); }
    };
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
    return { position: joined(parts), color: color && joined(shades) };
  }
}

function joined(parts) {
  const out = new Float32Array(parts.reduce((n, p) => n + p.length, 0));
  let n = 0;
  for (const p of parts) { out.set(p, n); n += p.length; }
  return out;
}

function push(map, key, v) { const a = map.get(key); if (a) a.push(v); else map.set(key, [v]); }

/** Does the line e touch the box? */
function passes(e, x0, z0, x1, z1) {
  if (Math.max(e[0], e[2]) < x0 || Math.min(e[0], e[2]) > x1 || Math.max(e[1], e[3]) < z0 || Math.min(e[1], e[3]) > z1) return false;
  // The corners of the box must not all lie on the same side of the line.
  const dx = e[2] - e[0], dz = e[3] - e[1], side = (x, z) => dx * (z - e[1]) - dz * (x - e[0]);
  const a = side(x0, z0), b = side(x1, z0), c = side(x1, z1), d = side(x0, z1);
  return !(a > 0 && b > 0 && c > 0 && d > 0 || a < 0 && b < 0 && c < 0 && d < 0);
}

/** z where two lines cross, or NaN. */
function crossing(p, q) {
  const px = p[2] - p[0], pz = p[3] - p[1], qx = q[2] - q[0], qz = q[3] - q[1], d = px * qz - pz * qx;
  if (Math.abs(d) < 1e-9) return NaN;
  const s = ((q[0] - p[0]) * qz - (q[1] - p[1]) * qx) / d, t = ((q[0] - p[0]) * pz - (q[1] - p[1]) * px) / d;
  return s < 0 || s > 1 || t < 0 || t > 1 ? NaN : p[1] + s * pz;
}
