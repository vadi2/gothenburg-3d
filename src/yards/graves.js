// Where the graves of the cemeteries are: rows along every path and following its bends, back to back in pairs, with a clipped hedge between
// some of the pairs. The map knows the cemeteries and their paths, not the graves; they are invented, always in the same places.
import { doorways } from '../features/elbow-room.js';
import { Grid } from '../core/spatial.js';
import { barsOf, between } from '../features/elbow-room.js';
import { STONES } from './grave-models.js';
import { flatToXZArray, ringBounds, ringTester } from '../core/geo.js';

const LAND = new Set(['cemetery', 'grave_yard']);
const PAIRS = 5, PERIOD = 6.2;   // pairs of rows beside a path; m from one pair to the next, with the aisle between them
const BACK = 1.15;               // m between the two stones of a pair, back to back
const APART = 2.35;              // m from grave to grave: gives about as many as there are, 17,700 in Östra and 28,500 in Västra kyrkogården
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
  for (const layer of ['landuse', 'roads']) { let ready = false; ctx.load(layer).then((v) => { data[layer] = v; ready = true; }); while (!ready) yield; }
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

  const inDoorway = yield* doorways(ctx); // the way out of a chapel
  const last = { x: 0, z: 0, dist: Infinity }; // the path nearest to the spot asked about before
  const free = (x, z, off, yard) => {
    if (last.dist + Math.hypot(x - last.x, z - last.z) < off - 0.26) return false; // it is still too near
    if (![[EDGE, 0], [-EDGE, 0], [0, EDGE], [0, -EDGE]].every(([a, b]) => yard.has(x + a, z + b))) return false;
    if (taken.near(x, z, 1.1).some((q) => Math.hypot(q.x - x, q.z - z) < 1.1) || trees.at(x, z).some((t) => Math.hypot(t.x - x, t.z - z) < 1)) return false;
    const road = ctx.nearestRoad(x, z, off + 1);
    last.x = x; last.z = z; last.dist = road ? road.dist : Infinity;
    if (road && (road.dist < off - 0.25 || road.dist < road.seg.width / 2 + 0.9)) return false; // here another path is nearer: its own rows
    return !ctx.blockedAt(x, z) && !inDoorway([x, z, x, z, 0.4]) && !ctx.terrain.rockAt?.(x, z) && !ctx.postAt?.(x, z, 0.5, 1, 0.01) && !ctx.postAt?.(x, z, 0.5, -1, -0.01);
  };

  n = 0;
  for (const s of data.roads.segments) {
    if (!(++n % 1500)) yield;
    if (s.t === 'rail' || s.br || s.tu) continue;
    const p = flatToXZArray(s.p), k = p.length >> 2 << 1;
    if (!yardAt(p[0], p[1]) && !yardAt(p[k], p[k + 1])) continue;
    const width = ctx.nearestRoad((p[0] + p[2]) / 2, (p[1] + p[3]) / 2, 1)?.seg.width ?? 2.5, taste = hash(p[0], p[1], 90), mix = QUARTERS[taste < 0.45 ? 0 : taste < 0.85 ? 1 : 2], hedged = hash(p[1], p[0], 91) < 0.45;
    // The way across the path at each corner, so that rows go round the bends without a step.
    const across = [];
    for (let i = 0; i < p.length; i += 2) {
      const a = Math.max(0, i - 2), b = Math.min(p.length - 2, i + 2), dx = p[b] - p[a], dz = p[b + 1] - p[a + 1], L = Math.hypot(dx, dz) || 1;
      across.push(-dz / L, dx / L);
    }
    for (const side of [-1, 1]) for (let row = 0; row < 2 * PAIRS; row++) {
      yield;
      const off = width / 2 + 1.7 + (row >> 1) * PERIOD + (row & 1) * BACK, face = row & 1 ? side : -side;
      let lastX = Infinity, lastZ = 0;
      for (let i = 0; i + 3 < p.length; i += 2) {
        const L = Math.hypot(p[i + 2] - p[i], p[i + 3] - p[i + 1]);
        for (let m = 0; m < L; m += 0.3) {
          const t = m / L, nx = across[i] + (across[i + 2] - across[i]) * t, nz = across[i + 1] + (across[i + 3] - across[i + 1]) * t;
          const x = p[i] + (p[i + 2] - p[i]) * t + nx * side * off, z = p[i + 1] + (p[i + 3] - p[i + 1]) * t + nz * side * off;
          if (Math.hypot(x - lastX, z - lastZ) < APART) continue;
          const yard = yardAt(x, z);
          lastX = x; lastZ = z;
          // Glades that were never used, and single places left open.
          if (!yard || Math.sin(x * 0.043 + 2 * Math.sin(z * 0.021)) + Math.sin(z * 0.051 + x * 0.013) > 1.15 || hash(x, z, 92) < 0.2 || !free(x, z, off, yard)) continue;
          const pick = hash(x, z, 93), rot = Math.atan2(nx * face, nz * face), g = { x, z, rot: rot + 0.05 * (hash(z, x, 94) - 0.5), kind: KINDS[mix.findIndex((v) => pick < v)] ?? 'low', luck: hash(x, z, 95), big: 0.85 + 0.35 * hash(x, z, 96) };
          graves.push(g);
          taken.insert(g, x, z, x, z);
          if (hedged && !(row & 1)) hedges.push({ x: x + nx * side * BACK / 2, z: z + nz * side * BACK / 2, rot: rot + Math.PI / 2, len: APART * 1.07, luck: taste });
        }
      }
    }
  }
  // No hedge through the stones of another path, through a trunk, a lamp or a bench, into a chapel or across its door.
  const clear = [];
  n = 0;
  for (const h of hedges) {
    if (!(++n % 200)) yield;
    const [bar] = barsOf(h, hedgeParts), at = (t) => [bar[0] + (bar[2] - bar[0]) * t, bar[1] + (bar[3] - bar[1]) * t];
    if (taken.near(h.x, h.z, 2).some((g) => between(bar, barsOf(g, stoneParts)[0]) < 0)) continue;
    if (trees.near(h.x, h.z, 2).some((t) => between(bar, [t.x, t.z, t.x, t.z, 0.4]) < 0)) continue;
    if (inDoorway(bar)) continue;
    if ([0, 0.25, 0.5, 0.75, 1].some((t) => { const [x, z] = at(t); return ctx.blockedAt(x, z) || ctx.postAt?.(x, z, 0.35, 1, 0.01) || ctx.postAt?.(x, z, 0.35, -1, -0.01); })) continue;
    clear.push(h);
  }
  return { graves, hedges: clear };
}
