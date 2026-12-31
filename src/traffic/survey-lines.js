// The walls, fences and hedges of the city's survey (plot-edges.json, drawn by yards/surveyed-edges.js) and those traced by hand, for those who lay out bays and park cars: none stands across one.
import { Grid } from '../core/spatial.js';
import { TRACED } from '../yards/traced-fences.js';

const KINDS = ['wall', 'blocks', 'fence', 'hedge', 'steel', 'railing'], HIGH = new Set(['wall', 'blocks']); // the rows of the latter begin with the height
const SIDE = 0.25, END = 0.35; // m: so far a line may reach over the sides and the ends of a car, as neither its place nor a hedge's edge is known better
/** m: as far as a row of bays moves away from a line behind it. */
export const ASIDE = 1.5;
let made = null, grid = null;

/** Generator, pauses often: { pushed, under }, worked out once until forgetLines(). */
export function* surveyLines(ctx) {
  if (made) return made;
  let districts = null;
  ctx.load('plot-edges').then((d) => { districts = d; }, (e) => { districts = {}; console.warn('plot-edges.json:', e.message); });
  while (!districts) yield 'wait';
  grid = new Grid(10);
  let n = 0;
  for (const d of Object.values({ ...districts, ...TRACED })) for (const kind of KINDS) for (const row of d[kind] ?? []) {
    for (let i = HIGH.has(kind) ? 1 : 0; i + 3 < row.length; i += 2) {
      const ax = row[i] / 10, az = -row[i + 1] / 10, bx = row[i + 2] / 10, bz = -row[i + 3] / 10;
      grid.insert([ax, az, bx, bz], Math.min(ax, bx), Math.min(az, bz), Math.max(ax, bx), Math.max(az, bz));
      if (++n % 4000 === 0) yield;
    }
  }

  /** Where lines run through a box that begins at x,z and goes `long` m along (nx, nz), `half` m to either side: m from its beginning to the first, or null. */
  function through(x, z, nx, nz, long, half) {
    let first = null;
    for (const [ax, az, bx, bz] of new Set(grid.near(x + (nx * long) / 2, z + (nz * long) / 2, long / 2 + half))) {
      const a = [(ax - x) * nx + (az - z) * nz, (ax - x) * nz - (az - z) * nx], b = [(bx - x) * nx + (bz - z) * nz, (bx - x) * nz - (bz - z) * nx];
      let t0 = 0, t1 = 1; // the part of the line in the box
      for (const [k, low, high] of [[0, 0, long], [1, -half, half]]) {
        const by = b[k] - a[k];
        if (Math.abs(by) < 1e-6) { if (a[k] < low || a[k] > high) t1 = -1; continue; }
        const p = (low - a[k]) / by, q = (high - a[k]) / by;
        t0 = Math.max(t0, Math.min(p, q)); t1 = Math.min(t1, Math.max(p, q));
      }
      if (t0 > t1) continue;
      const at = Math.min(a[0] + (b[0] - a[0]) * t0, a[0] + (b[0] - a[0]) * t1);
      if (first === null || at < first) first = at;
    }
    return first;
  }

  made = {
    /** m that a bay has to move forwards to have no line in it: 0 if none is, Infinity if more than ASIDE. x,z: the middle of its front, (nx, nz): from there to its back. */
    pushed(x, z, nx, nz, deep, wide) {
      const first = through(x, z, nx, nz, deep - END, wide / 2 - END), by = first === null ? 0 : deep - END - first + 0.05;
      return by > ASIDE ? Infinity : by;
    },
    /** Does a car stand on a line? */
    under({ x, z, rot, type: { width, length } }) {
      const s = Math.sin(rot), c = Math.cos(rot), half = length / 2 - END;
      return through(x - s * half, z - c * half, s, c, 2 * half, width / 2 - SIDE) !== null;
    },
  };
  return made;
}

/** They are not needed once all cars stand. Emptied, as closures that live on (ctx.parkedAt, ctx.bays) still hold them. */
export function forgetLines() { grid?.map.clear(); made = grid = null; }
