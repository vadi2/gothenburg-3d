// Slabs before the shops that open onto a lawn: a strip along the front, and from its door a path to the nearest street,
// footway or paved ground. The map has neither; without them a door would lead into the grass.
import { Grid } from '../core/spatial.js';

const WIDE = 1.08, LONG = 0.8;   // m, a piece as garden-models.js draws it, with its joints
const DEEP = 2, SEATS = 1;       // pieces before the window; m from the middle of a table to the back of its outer chairs
const BROAD = [-WIDE / 2, WIDE / 2], NARROW = [0]; // m from the middle of a path to that of its slabs
const FURTHEST = 18;             // m from the wall to look for somewhere to walk
const STEP = 0.4, UNDER = 0.8;   // m; how far a path runs on under the strip
const SHARED = 11;               // m between doors that share one path
const TURNS = [0, 0.35, -0.35, 0.7, -0.7, 1.05, -1.05]; // radians off straight ahead that a path may lead

/** The spot `out` metres before the door of a shop, as [x, z]. */
export const doorSpot = (s, out) => [s.x + s.nz * s.door + s.nx * out, s.z - s.nx * s.door + s.nz * out];

/** How many pieces deep the slabs before a shop are: its tables stand on them too. */
const deepOf = (s) => Math.max(DEEP, ...(s.tables ?? []).map((t) => Math.round((t.d + SEATS) / WIDE + 0.2)));

/** How many metres the slabs before a shop reach from the wall. */
export const slabDepth = (s) => deepOf(s) * WIDE + 0.08;

/**
 * Generator: pauses often. lawn(x, z): does grass grow there? way(x, z): is that on a street or path? blocked(x, z): a house, water, a track, a pitch or a trunk? taken(x, z): does a bench, a lamp or a rack stand there?
 * Returns { slabs: [{ x, z, rot, len, luck }], spots: [[x, z]], those along the paths that hedges and walls must leave open }.
 */
export function* placeShopPaths(shops, { lawn, way, blocked, taken }) {
  const slabs = [], spots = [], laid = new Grid(4), begun = new Grid(SHARED);
  const lay = (x, z, rot, len, low) => {
    if (!lawn(x, z) || way(x, z) || blocked(x, z) || laid.near(x, z, LONG).some((q) => Math.hypot(q.x - x, q.z - z) < (low && !q.up ? 0.4 : 0.75))) return;
    const it = { x, z, rot, len: len / LONG, luck: 0.1, up: low ? -0.006 : 0 }; // a path runs on a little way under the strip it begins at
    slabs.push(it);
    laid.insert(it, x, z, x, z);
  };
  const open = shops.filter((s) => !s.indoor && !s.terrace);
  for (const [i, s] of open.entries()) {
    if (i % 200 === 0) yield;
    const wide = s.w + 0.3, many = Math.floor(wide / LONG), len = wide / many, rot = Math.atan2(s.nz, -s.nx), deep = deepOf(s); // along the wall
    for (let k = 0; k < many; k++) for (let d = 0; d < deep; d++) {
      const u = (k + 0.5) * len - wide / 2, out = (d + 0.5) * WIDE + 0.08;
      lay(s.x + s.nz * u + s.nx * out, s.z - s.nx * u + s.nz * out, rot, len, false);
    }
  }
  for (const [i, s] of open.entries()) {
    if (i % 100 === 0) yield;
    const from = slabDepth(s), [x, z] = doorSpot(s, from), door = doorSpot(s, 0);
    if (!lawn(x, z) || way(x, z)) continue;
    if (begun.near(...door, SHARED).some((q) => Math.hypot(q.x - door[0], q.z - door[1]) < SHARED && q.nx * s.nx + q.nz * s.nz > 0.9 && Math.abs((q.x - door[0]) * s.nx + (q.z - door[1]) * s.nz) < 0.5)) continue; // the neighbour's path will do
    let best = null;
    for (const across of [BROAD, NARROW]) for (const turn of best ? [] : TURNS) {
      const half = across.at(-1) + WIDE / 2, c = Math.cos(turn), n = Math.sin(turn), dx = s.nx * c - s.nz * n, dz = s.nz * c + s.nx * n;
      for (let m = STEP; m <= (best?.m ?? FURTHEST - from); m += STEP) {
        const px = x + dx * m, pz = z + dz * m;
        if ([0, half, -half].some((o) => blocked(px - dz * o, pz + dx * o)) || across.some((o) => taken(px - dz * o, pz + dx * o))) break;
        if (!lawn(px, pz) || way(px, pz)) { if (!best || m < best.m - 1) best = { m, dx, dz, across }; break; }
      }
    }
    if (!best) continue;
    begun.insert({ x: door[0], z: door[1], nx: s.nx, nz: s.nz }, ...door, ...door);
    const { m, dx, dz, across } = best, long = m + UNDER, many = Math.max(1, Math.floor(long / LONG)), len = long / many;
    for (let k = 0; k < many; k++) {
      const a = (k + 0.5) * len - UNDER, px = x + dx * a, pz = z + dz * a;
      for (const o of across) lay(px - dz * o, pz + dx * o, Math.atan2(dx, dz), len, true);
      spots.push([px, pz]);
    }
  }
  return { slabs, spots };
}
