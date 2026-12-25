// The streets around a point. Features ask tens of thousands of times while the city loads, so the cells are linked lists in
// typed arrays, a street is met once per question without a Set, and streets that cannot be nearer are skipped by their bounds.
import { distSqToSegment, ringBounds } from './geo.js';

const CELL = 30, N = 512, HALF = N / 2; // m; cells each way: what lies further than 7.6 km out shares the outermost ones
const AROUND = 6; // m that nearby() looks further than it was asked to
const cell = (v) => { const i = Math.floor(v / CELL) + HALF; return i < 0 ? 0 : i >= N ? N - 1 : i; };
const longer = (a) => { const b = new a.constructor(a.length * 2); b.set(a); return b; };

export function createRoadIndex() {
  const segs = [], first = new Int32Array(N * N), last = new Int32Array(N * N); // nodes, counted from 1
  let bounds = new Float64Array(1 << 17), met = new Uint32Array(1 << 15); // per street: four numbers, and the question that met it last
  let next = new Int32Array(1 << 17), item = new Int32Array(1 << 17), nodes = 0, question = 0;
  let points = new Float64Array(1 << 19), from = new Int32Array(1 << 15), used = 0; // the points of all streets one after the other, and where those of a street begin

  const index = {
    /** seg: {xz: Float64Array, ...} */
    add(seg) {
      const id = segs.length, { minx, minz, maxx, maxz } = ringBounds(seg.xz);
      segs.push(seg);
      if (id === met.length) { met = longer(met); bounds = longer(bounds); }
      if (id + 1 === from.length) from = longer(from);
      while (used + seg.xz.length > points.length) points = longer(points);
      points.set(seg.xz, used);
      from[id + 1] = used += seg.xz.length;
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
      // reach: the root of bd and a hair more, so that rounding never skips a piece that counts.
      let bd = r * r, reach = r + 1e-6, seg = -1, at = 0;
      for (let ix = cell(x - r); ix <= x1; ix++) for (let c = ix * N + z0; c <= ix * N + z1; c++) for (let n = first[c]; n; n = next[n]) {
        const id = item[n];
        if (met[id] === q) continue;
        met[id] = q;
        if (filter && !filter(segs[id])) continue;
        const b = 4 * id, dx = Math.max(bounds[b] - x, 0, x - bounds[b + 2]), dz = Math.max(bounds[b + 1] - z, 0, z - bounds[b + 3]);
        if (dx * dx + dz * dz > bd * (1 + 1e-9)) continue;
        const start = from[id], end = from[id + 1] - 2;
        let bx = points[start], bz = points[start + 1];
        for (let i = start; i < end; i += 2) {
          const ax = bx, az = bz;
          bx = points[i + 2]; bz = points[i + 3];
          if ((ax > x + reach && bx > x + reach) || (ax < x - reach && bx < x - reach) || (az > z + reach && bz > z + reach) || (az < z - reach && bz < z - reach)) continue; // too far away by its box: true of most pieces, and cheaper than the distance
          const d = distSqToSegment(x, z, ax, az, bx, bz);
          if (d < bd) { bd = d; reach = Math.sqrt(d) + 1e-6; seg = id; at = i; }
        }
      }
      if (seg < 0) return null;
      const ax = points[at], az = points[at + 1], dx = points[at + 2] - ax, dz = points[at + 3] - az, l2 = dx * dx + dz * dz;
      const t = l2 ? Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / l2)) : 0;
      return { seg: segs[seg], dist: Math.sqrt(bd), x: ax + t * dx, z: az + t * dz, dir: Math.atan2(dx, dz) };
    },

    /**
     * nearest() for one who asks about many spots close together, one after the other: ask(x, z, r) => { seg, dist } or null, the same object
     * every time. It keeps the pieces of street around, and looks for others only when it has gone too far from there.
     */
    nearby(filter) {
      const found = { seg: null, dist: 0 };
      const owner = [];
      let line = new Float64Array(1 << 10), many = 0, x0 = Infinity, z0 = Infinity, reach = -1, known = 0;
      const collect = (x, z, r) => {
        const q = ++question, x1 = cell(x + r), a = cell(z - r), b = cell(z + r);
        many = 0; owner.length = 0; x0 = x; z0 = z; reach = r; known = segs.length;
        for (let ix = cell(x - r); ix <= x1; ix++) for (let c = ix * N + a; c <= ix * N + b; c++) for (let n = first[c]; n; n = next[n]) {
          const id = item[n], s = segs[id];
          if (met[id] === q) continue;
          met[id] = q;
          const o = 4 * id;
          if (bounds[o] > x + r || bounds[o + 1] > z + r || bounds[o + 2] < x - r || bounds[o + 3] < z - r || (filter && !filter(s))) continue;
          const p = s.xz;
          for (let i = 0; i < p.length - 2; i += 2) {
            if (Math.min(p[i], p[i + 2]) > x + r || Math.max(p[i], p[i + 2]) < x - r || Math.min(p[i + 1], p[i + 3]) > z + r || Math.max(p[i + 1], p[i + 3]) < z - r) continue;
            if (4 * many === line.length) line = longer(line);
            for (let k = 0; k < 4; k++) line[4 * many + k] = p[i + k];
            owner[many++] = s;
          }
        }
      };
      return (x, z, r = 50) => {
        if (known !== segs.length || !(Math.max(Math.abs(x - x0), Math.abs(z - z0)) + r <= reach)) collect(x, z, r + AROUND);
        let bd = r * r, at = -1, tie = false; // two streets that meet are equally near: which of them counts must not depend on what was asked before
        for (let i = 0; i < many; i++) {
          const d = distSqToSegment(x, z, line[4 * i], line[4 * i + 1], line[4 * i + 2], line[4 * i + 3]);
          if (d < bd) { bd = d; at = i; tie = false; } else if (d === bd && at >= 0 && owner[i] !== owner[at]) tie = true;
        }
        if (at < 0) return null;
        found.seg = tie ? index.nearest(x, z, r, filter).seg : owner[at]; found.dist = Math.sqrt(bd);
        return found;
      };
    },
  };
  return index;
}
