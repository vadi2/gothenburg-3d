// What stands round the plots of villas and terrace houses: along the back of the pavement and between neighbours. The map
// knows none of it, so it is invented, always the same: every house has one kind, open where its door and its drive are.
import { Grid } from '../core/spatial.js';
import { flatToXZArray } from '../core/geo.js';

const VILLAS = new Set(['detached', 'house', 'semidetached_house', 'terrace', 'bungalow']);
const CARS = new Set(['garage', 'garages', 'carport']);
export const STREETS = new Set(['residential', 'unclassified', 'living_street', 'tertiary']);
export const BEHIND = 2.85;     // m from the edge of the carriageway: behind the pavement of street-details.js
const FRONT = 7;         // m from a paved spot to the wall of its house: further off it is a square or a car park
const DEPTH = 20;        // m from the street to the wall of a house that has its plot there
const STEP = 0.4, SHORTEST = 2.2, LONGEST = 9; // m
const GATE = 0.75, DRIVE = 1.7; // m to each side of the middle

const hash = (a, b, k) => { const v = Math.sin(a * 127.1 + b * 311.7 + k * 74.7) * 43758.5453; return v - Math.floor(v); };

/**
 * Generator: pauses often. tools: what placeRows (place.js) knows. free(x, z): is this spot off every way and thing?
 * add(x, z, dx, dz, len, kind, sort, luck, h): puts a row there; kind 'hedge', 'fence' or 'wall'. surveyed(x, z): do
 * the real ones stand there already, so that none is put up? Returns { villas, doors }.
 */
export function* placePlots(ctx, segments, { free, crowded, add, paved, skip, far, surveyed }) {
  const villas = new Grid(24), drives = new Grid(24), doors = new Grid(24);
  let n = 0;
  for (const b of ctx.buildings.data) {
    if (!(++n % 1500)) yield;
    const villa = VILLAS.has(b.c);
    if (!villa && !CARS.has(b.c)) continue;
    const box = [Infinity, Infinity, -Infinity, -Infinity], r = b.r[0], ring = [];
    for (let i = 0; i < r.length; i += 2) { const x = r[i] / 10, z = -r[i + 1] / 10; ring.push(x, z); box[0] = Math.min(box[0], x); box[1] = Math.min(box[1], z); box[2] = Math.max(box[2], x); box[3] = Math.max(box[3], z); }
    const x = (box[0] + box[2]) / 2, z = (box[1] + box[3]) / 2;
    if (Math.hypot(x, z) < far || skip(x, z)) continue;
    if (!villa) { drives.insert([x, z], x, z, x, z); continue; }
    const t = hash(x, z, 31), kind = surveyed(x, z) ? 'surveyed' : t < 0.46 ? 'hedge' : t < 0.73 ? 'fence' : t < 0.91 ? 'wall' : null;
    villas.insert({ gates: [], way: null, box, ring, x, z, kind, luck: hash(x, z, 32), h: kind === 'hedge' ? 0.95 + 0.6 * hash(x, z, 33) : 1, half: Math.max(box[2] - box[0], box[3] - box[1]) / 2, drive: hash(x, z, 34) < 0.5 ? 1 : -1 }, ...box);
  }
  const e = ctx.buildings.entrances ?? []; // none if the houses were given up
  for (let i = 0; i < e.length; i += 2) { if (!(i % 4000)) yield; if (Math.hypot(e[i], e[i + 1]) > far) doors.insert([e[i], e[i + 1]], e[i], e[i + 1], e[i], e[i + 1]); }

  const toBox = (b, x, z) => { const u = Math.max(b[0] - x, 0, x - b[2]), v = Math.max(b[1] - z, 0, z - b[3]); return Math.sqrt(u * u + v * v); };
  /** The house whose plot x, z lies on, seen from a street with the plots in direction nx, nz. */
  const owner = (x, z, nx, nz) => {
    let best = null, least = DEPTH;
    for (const v of villas.near(x, z, DEPTH)) {
      const d = toBox(v.box, x, z);
      if (d < least && (v.x - x) * nx + (v.z - z) * nz > 0) { least = d; best = v; }
    }
    return best && least > FRONT && paved(x + nx, z + nz) ? null : best;
  };
  /** Is there something to walk or drive to straight behind x, z? */
  const opening = (grid, x, z, nx, nz, half) => grid.near(x, z, DEPTH).some((q) => { const a = q[0] - x, b = q[1] - z, u = a * nx + b * nz; return u > -1 && u < DEPTH && Math.abs(b * nx - a * nz) < half; });

  /** One row after the other wherever what(m) names a house, from 0 to L metres along a line. */
  const along = (ax, az, dx, dz, L, what, sort, turn = 1) => {
    let from = 0, who = null;
    for (let m = 0.2; ; m += STEP) {
      const now = m <= L ? what(ax + dx * m, az + dz * m) : null;
      if (now !== who || (who && m - from >= LONGEST)) {
        const to = now === who ? m : m - STEP, len = to - from;
        if (who && who.kind !== 'surveyed' && len >= SHORTEST) add(ax + (dx * (from + to)) / 2, az + (dz * (from + to)) / 2, dx * turn, dz * turn, len, who.kind, sort, who.luck, who.h);
        from = now === who ? to : m; who = now;
      }
      if (m > L) return;
    }
  };

  n = 0;
  for (const s of segments) {
    if (!(++n % 1500)) yield;
    if (s.t !== 'road' || s.br || s.tu || !STREETS.has(s.c)) continue;
    const p = flatToXZArray(s.p);
    if (Math.hypot(p[0], p[1]) < far - 300 || skip(p[0], p[1])) continue;
    for (let i = 0; i + 3 < p.length; i += 2) {
      const L = Math.hypot(p[i + 2] - p[i], p[i + 3] - p[i + 1]);
      if (L < 2) continue;
      if (villas.near((p[i] + p[i + 2]) / 2, (p[i + 1] + p[i + 3]) / 2, L / 2 + DEPTH + 8).length === 0) continue;
      const dx = (p[i + 2] - p[i]) / L, dz = (p[i + 3] - p[i + 1]) / L, seg = ctx.nearestRoad(p[i] + (dx * L) / 2, p[i + 1] + (dz * L) / 2, 1)?.seg;
      for (const side of [1, -1]) {
        const nx = -dz * side, nz = dx * side, off = (seg?.width || 5) / 2 + BEHIND, ax = p[i] + nx * off, az = p[i + 1] + nz * off, borders = [];
        let last = null;
        along(ax, az, dx, dz, L, (x, z) => {
          const v = owner(x, z, nx, nz);
          if (v && last && v !== last) borders.push([x, z, hash(v.x + last.x, v.z + last.z, 35) < 0.5 ? v : last]);
          last = v;
          if (!v?.kind || !free(x, z) || (v.kind !== 'surveyed' && crowded(x, z, 0.9)) || ctx.blockedAt(x + nx * 0.9, z + nz * 0.9)) return null;
          const beside = Math.abs(((x - v.x) * dx + (z - v.z) * dz) * v.drive - v.half - DRIVE);
          if (beside < STEP && !(v.way?.off <= beside)) v.way = { x, z, nx, nz, off: beside }; // gardens.js lays a drive there
          if (beside < DRIVE) return null;
          if (opening(doors, x, z, nx, nz, GATE)) {
            const last = v.gates.at(-1), m = (x - p[i]) * dx + (z - p[i + 1]) * dz;
            if (last?.i === i && last.side === side && m - last.to < 1.5 * STEP) last.to = m; else v.gates.push({ i, side, from: m, to: m, ax, az, dx, dz, nx, nz, kind: v.kind });
            return null;
          }
          return opening(drives, x, z, nx, nz, DRIVE) ? null : v;
        }, 'plot', -side); // the posts of a fence stand on the inside
        yield;
        for (const [x, z, v] of borders) {
          if (!v.kind || v.kind === 'surveyed') continue;
          const at = v.kind === 'wall' ? { ...v, kind: 'hedge', h: 1.2 } : v; // no one builds a stone wall towards the neighbour
          along(x + nx * 0.7, z + nz * 0.7, nx, nz, 13, (a, b) => (free(a, b) && !crowded(a, b, 0.7) && ![1.1, -1.1].some((o) => ctx.blockedAt(a + dx * o, b + dz * o)) ? at : null), 'border');
        }
        yield;
      }
    }
  }
  return { villas, doors };
}
