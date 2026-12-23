// The streets around a point. Features ask tens of thousands of times while the city loads, so the cells are linked lists in
// typed arrays, a street is met once per question without a Set, and streets that cannot be nearer are skipped by their bounds.
import { distSqToSegment, ringBounds } from './geo.js';

const CELL = 30, N = 512, HALF = N / 2; // m; cells each way: what lies further than 7.6 km out shares the outermost ones
const cell = (v) => { const i = Math.floor(v / CELL) + HALF; return i < 0 ? 0 : i >= N ? N - 1 : i; };
const longer = (a) => { const b = new a.constructor(a.length * 2); b.set(a); return b; };

export function createRoadIndex() {
  const segs = [], first = new Int32Array(N * N), last = new Int32Array(N * N); // nodes, counted from 1
  let bounds = new Float64Array(1 << 17), met = new Uint32Array(1 << 15); // per street: four numbers, and the question that met it last
  let next = new Int32Array(1 << 17), item = new Int32Array(1 << 17), nodes = 0, question = 0;

  return {
    /** seg: {xz: Float64Array, ...} */
    add(seg) {
      const id = segs.length, { minx, minz, maxx, maxz } = ringBounds(seg.xz);
      segs.push(seg);
      if (id === met.length) { met = longer(met); bounds = longer(bounds); }
      bounds[4 * id] = minx; bounds[4 * id + 1] = minz; bounds[4 * id + 2] = maxx; bounds[4 * id + 3] = maxz;
      const x1 = cell(maxx + 1), z0 = cell(minz - 1), z1 = cell(maxz + 1);
      for (let ix = cell(minx - 1); ix <= x1; ix++) for (let c = ix * N + z0; c <= ix * N + z1; c++) {
        if (++nodes === next.length) { next = longer(next); item = longer(item); }
        item[nodes] = id;
        if (last[c]) next[last[c]] = nodes; else first[c] = nodes;
        last[c] = nodes;
      }
    },

    /** See ctx.nearestRoad. The filter is asked about every street in the cells around, also those further away than r. */
    nearest(x, z, r, filter) {
      const q = ++question, x1 = cell(x + r), z0 = cell(z - r), z1 = cell(z + r);
      let bd = r * r, seg = null, at = 0;
      for (let ix = cell(x - r); ix <= x1; ix++) for (let c = ix * N + z0; c <= ix * N + z1; c++) for (let n = first[c]; n; n = next[n]) {
        const id = item[n];
        if (met[id] === q) continue;
        met[id] = q;
        const s = segs[id];
        if (filter && !filter(s)) continue;
        const b = 4 * id, dx = Math.max(bounds[b] - x, 0, x - bounds[b + 2]), dz = Math.max(bounds[b + 1] - z, 0, z - bounds[b + 3]);
        if (dx * dx + dz * dz > bd * (1 + 1e-9)) continue;
        const p = s.xz;
        for (let i = 0; i < p.length - 2; i += 2) {
          const d = distSqToSegment(x, z, p[i], p[i + 1], p[i + 2], p[i + 3]);
          if (d < bd) { bd = d; seg = s; at = i; }
        }
      }
      if (!seg) return null;
      const p = seg.xz, ax = p[at], az = p[at + 1], dx = p[at + 2] - ax, dz = p[at + 3] - az, l2 = dx * dx + dz * dz;
      const t = l2 ? Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / l2)) : 0;
      return { seg, dist: Math.sqrt(bd), x: ax + t * dx, z: az + t * dz, dir: Math.atan2(dx, dz) };
    },
  };
}
