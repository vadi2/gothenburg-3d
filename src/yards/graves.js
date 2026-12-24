// Where the graves of the cemeteries are. The clipped hedges are the surveyed ones (pipeline/cemetery_hedges.py): the graves stand in a row
// on each side with their backs to them, and in a double row halfway to the next hedge where there is room. Elsewhere they are
// invented, always in the same places: rows along every path and following its bends, back to back in pairs.
import { doorways } from '../features/elbow-room.js';
import { Grid } from '../core/spatial.js';
import { barsOf, between } from '../features/elbow-room.js';
import { STONES } from './grave-models.js';
import { distSqToSegment, flatToXZArray, ringBounds, ringTester } from '../core/geo.js';

const LAND = new Set(['cemetery', 'grave_yard']);
const PAIRS = 5, PERIOD = 6.2;   // pairs of rows beside a path; m from one pair to the next, with the aisle between them
const BACK = 1.15;               // m between the two stones of a pair, back to back
const APART = 2.35;              // m from grave to grave: gives about as many as there are, 17,700 in Östra and 28,500 in Västra kyrkogården
const HEDGE = 0.8;               // m from the middle of a hedge to the stones on each side
const OWN = 3.4;                 // m from a hedge where only its own graves stand
const GAP = [7.8, 13];           // m between two hedges with a double row halfway
const EDGE = 1.2;                // m from the fence of the cemetery
export const KINDS = ['low', 'arch', 'slab', 'rough', 'tall', 'cross'];
// How common each kind is, one after the other, in an old quarter, a newer one, and one with small stones only.
const QUARTERS = [[0.45, 0.8, 0.84, 0.92, 0.965, 1], [0.8, 0.88, 0.93, 1, 1, 1], [0.35, 0.35, 0.8, 1, 1, 1]];

/** Footprints of a stone and of a stretch of hedge, for barsOf(). */
export const stoneParts = ({ kind, big }) => { const [w, , d] = STONES[kind].size, r = Math.min(0.12, d / 2), a = Math.max(0, (w * big) / 2 - r); return [[-a, 0, a, 0, r]]; };
export const hedgeParts = ({ len }) => [[0, 0.2 - len / 2, 0, len / 2 - 0.2, 0.2]];

const hash = (a, b, k) => { const v = Math.sin(a * 127.1 + b * 311.7 + k * 74.7) * 43758.5453; return v - Math.floor(v); };

/** Generator: pauses often. Returns { graves: [{ x, z, rot, kind, luck, big }], hedges: [{ x, z, rot, len }] }; rot: the way the stone faces. */
export function* placeGraves(ctx) {
  const data = {};
  for (const layer of ['landuse', 'roads', 'cemetery-hedges']) { let ready = false; ctx.load(layer).then((v) => { data[layer] = v; ready = true; }); while (!ready) yield; }
  const graves = [], hedges = [], taken = new Grid(4), trees = new Grid(8), yards = [];
  for (const l of data.landuse.landuse) {
    if (!LAND.has(l.c)) continue;
    const rings = l.r.map(flatToXZArray), inside = rings.map(ringTester);
    const b = ringBounds(rings[0]);
    yards.push({ box: [b.minx, b.minz, b.maxx, b.maxz], has: (x, z) => inside.every((test, i) => test(x, z) === !i) });
  }
  const yardAt = (x, z) => yards.find(({ box: b, has }) => x > b[0] && x < b[2] && z > b[1] && z < b[3] && has(x, z));
  let n = 0;
  for (const t of ctx.trees.list) { if (!(++n % 2000)) yield; if (yards.some(({ box: b }) => t.x > b[0] && t.x < b[2] && t.z > b[1] && t.z < b[3])) trees.insert(t, t.x - 1, t.z - 1, t.x + 1, t.z + 1); }
  yield;

  const lines = data['cemetery-hedges'].hedges.map(flatToXZArray), green = new Grid(8);
  lines.forEach((p, line) => {
    for (let i = 0; i + 3 < p.length; i += 2) { const [ax, az, bx, bz] = p.slice(i, i + 4); green.insert([ax, az, bx, bz, line], Math.min(ax, bx), Math.min(az, bz), Math.max(ax, bx), Math.max(az, bz)); }
  });
  const hedgeWithin = (x, z, r, not) => green.near(x, z, r).find(([ax, az, bx, bz, line]) => line !== not && distSqToSegment(x, z, ax, az, bx, bz) < r * r)?.[4];
  yield;

  const inDoorway = yield* doorways(ctx); // the way out of a chapel
  const last = { x: 0, z: 0, dist: Infinity }; // the path nearest to the spot asked about before
  const free = (x, z, off, yard) => {
    if (off && last.dist + Math.hypot(x - last.x, z - last.z) < off - 0.26) return false; // it is still too near
    if (![[EDGE, 0], [-EDGE, 0], [0, EDGE], [0, -EDGE]].every(([a, b]) => yard.has(x + a, z + b))) return false;
    if (taken.near(x, z, 1.1).some((q) => Math.hypot(q.x - x, q.z - z) < 1.1) || trees.at(x, z).some((t) => Math.hypot(t.x - x, t.z - z) < 1)) return false;
    if (!off) { const path = ctx.nearestRoad(x, z, 4); if (path && path.dist < path.seg.width / 2 + 0.7) return false; } // a row along a hedge
    const road = off && ctx.nearestRoad(x, z, off + 1);
    if (off) { last.x = x; last.z = z; last.dist = road ? road.dist : Infinity; }
    if (road && (road.dist < off - 0.25 || road.dist < road.seg.width / 2 + 0.9)) return false; // here another path is nearer: its own rows
    return !ctx.blockedAt(x, z) && !inDoorway([x, z, x, z, 0.4]) && !ctx.terrain.rockAt?.(x, z) && !ctx.postAt?.(x, z, 0.5, 1, 0.01) && !ctx.postAt?.(x, z, 0.5, -1, -0.01);
  };

  /** Generator: a row of graves `off` metres beside the line p; off may be a function of the place and the way across. */
  function* row(p, side, off, face, mix, beside) {
    // The way across the line at each corner, so that rows go round the bends without a step.
    const across = [];
    for (let i = 0; i < p.length; i += 2) {
      const a = Math.max(0, i - 2), b = Math.min(p.length - 2, i + 2), dx = p[b] - p[a], dz = p[b + 1] - p[a + 1], L = Math.hypot(dx, dz) || 1;
      across.push(-dz / L, dx / L);
    }
    let lastX = Infinity, lastZ = 0;
    for (let i = 0; i + 3 < p.length; i += 2) {
      yield;
      const L = Math.hypot(p[i + 2] - p[i], p[i + 3] - p[i + 1]);
      for (let m = 0; m < L; m += 0.3) {
        const t = m / L, nx = (across[i] + (across[i + 2] - across[i]) * t) * side, nz = (across[i + 1] + (across[i + 3] - across[i + 1]) * t) * side;
        const px = p[i] + (p[i + 2] - p[i]) * t, pz = p[i + 1] + (p[i + 3] - p[i + 1]) * t, o = typeof off === 'number' ? off : off(px, pz, nx, nz);
        if (!o) continue;
        const x = px + nx * o, z = pz + nz * o;
        if (Math.hypot(x - lastX, z - lastZ) < APART) continue;
        const yard = yardAt(x, z);
        lastX = x; lastZ = z;
        // Glades that were never used, and single places left open.
        const empty = beside && Math.sin(x * 0.043 + 2 * Math.sin(z * 0.021)) + Math.sin(z * 0.051 + x * 0.013) > 1.15;
        if (!yard || empty || hash(x, z, 92) < (beside ? 0.2 : 0.12) || hedgeWithin(x, z, beside ? OWN : 0.65) !== undefined || !free(x, z, beside ? o : 0, yard)) continue;
        const pick = hash(x, z, 93), rot = Math.atan2(nx * face, nz * face), g = { x, z, rot: rot + 0.05 * (hash(z, x, 94) - 0.5), kind: KINDS[mix.findIndex((v) => pick < v)] ?? 'low', luck: hash(x, z, 95), big: 0.85 + 0.35 * hash(x, z, 96) };
        graves.push(g);
        taken.insert(g, x, z, x, z);
      }
    }
  }
  const quarter = (x, z) => { const taste = hash(x, z, 90); return QUARTERS[taste < 0.45 ? 0 : taste < 0.85 ? 1 : 2]; };

  // First those along the hedges, all of one block of the same mix.
  for (const [line, p] of lines.entries()) {
    const mix = quarter(Math.floor(p[0] / 60), Math.floor(p[1] / 60)), taste = hash(p[1], p[0], 90);
    for (let i = 0; i + 3 < p.length; i += 2) {
      const dx = p[i + 2] - p[i], dz = p[i + 3] - p[i + 1], L = Math.hypot(dx, dz), many = Math.max(1, Math.round(L / 2.4));
      for (let k = 0; k < many && L > 0.3; k++) hedges.push({ x: p[i] + dx * (k + 0.5) / many, z: p[i + 1] + dz * (k + 0.5) / many, rot: Math.atan2(dx, dz), len: L / many + 0.1, luck: taste });
    }
    for (const side of [-1, 1]) {
      yield* row(p, side, HEDGE, 1, mix);
      // Halfway to the next hedge; the one with the lower number does it for both.
      const half = (by) => (x, z, nx, nz) => {
        for (let d = 2; d < GAP[1]; d += 0.6) {
          const other = hedgeWithin(x + nx * d, z + nz * d, 0.4, line);
          if (other !== undefined) return d > GAP[0] && other > line && d / 2 + by;
        }
        return 0;
      };
      yield* row(p, side, half(-BACK / 2), -1, mix);
      yield* row(p, side, half(BACK / 2), 1, mix);
    }
  }
  n = 0;
  for (const s of data.roads.segments) {
    if (!(++n % 1500)) yield;
    if (s.t === 'rail' || s.br || s.tu) continue;
    const p = flatToXZArray(s.p), k = p.length >> 2 << 1;
    if (!yardAt(p[0], p[1]) && !yardAt(p[k], p[k + 1])) continue;
    const width = ctx.nearestRoad((p[0] + p[2]) / 2, (p[1] + p[3]) / 2, 1)?.seg.width ?? 2.5, mix = quarter(p[0], p[1]);
    for (const side of [-1, 1]) for (let i = 0; i < 2 * PAIRS; i++) yield* row(p, side, width / 2 + 1.7 + (i >> 1) * PERIOD + (i & 1) * BACK, i & 1 ? 1 : -1, mix, true);
  }
  // No hedge across a path, through the stones of another row, through a trunk, a lamp or a bench, into a chapel or across its door.
  const clear = [];
  n = 0;
  for (const h of hedges) {
    if (!(++n % 200)) yield;
    const [bar] = barsOf(h, hedgeParts), at = (t) => [bar[0] + (bar[2] - bar[0]) * t, bar[1] + (bar[3] - bar[1]) * t];
    if (taken.near(h.x, h.z, 2).some((g) => between(bar, barsOf(g, stoneParts)[0]) < 0)) continue;
    if (trees.near(h.x, h.z, 2).some((t) => between(bar, [t.x, t.z, t.x, t.z, 0.4]) < 0)) continue;
    if (inDoorway(bar) || [0, 0.5, 1].some((t) => { const [x, z] = at(t), path = ctx.nearestRoad(x, z, 3); return path && path.dist < path.seg.width / 2 + 0.1; })) continue;
    if ([0, 0.25, 0.5, 0.75, 1].some((t) => { const [x, z] = at(t); return ctx.blockedAt(x, z) || ctx.postAt?.(x, z, 0.35, 1, 0.01) || ctx.postAt?.(x, z, 0.35, -1, -0.01); })) continue;
    clear.push(h);
  }
  return { graves, hedges: clear };
}
