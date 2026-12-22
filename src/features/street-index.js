// Where the streets, cycleways and tracks run: shared by furniture.js and street-details.js, which
// use it to keep things off the carriageway and turn them towards it. Built once, in slices.
import { flatToXZArray } from '../core/geo.js';
import { Grid } from '../core/spatial.js';
import { ROAD_WIDTH } from './roads.js';

// Setup work / tile building per frame, ms: 5 at 60 fps, more when frames are slow anyway.
export const slice = (dt) => Math.min(20, Math.max(5, dt * 200));

export const MAJOR = 0, SERVICE = 1, CYCLE = 2, RAIL = 3;
export const CARS = (1 << MAJOR) | (1 << SERVICE), M_MAJOR = 1 << MAJOR, M_RAIL = 1 << RAIL;
export const M_CUT = M_MAJOR | M_RAIL, M_MINOR = (1 << SERVICE) | (1 << CYCLE), M_ALL = 15;
const KERBED = new Set(['primary', 'secondary', 'tertiary', 'residential', 'unclassified']);
const NOT_MAJOR = new Set(['footway', 'path', 'pedestrian', 'steps', 'bridleway', 'track', 'unknown']);

/** Generator returning the index. Features that ask at the same time share one build. */
export function* streetIndex(ctx, segments) {
  const job = (ctx.streetIndexJob ??= { steps: indexStreets(segments), result: null });
  while (!job.result) {
    const { done, value } = job.steps.next();
    if (done) job.result = value;
    yield;
  }
  return job.result;
}

/** One entry per straight piece of street/cycleway/track at ground level. */
function* indexStreets(segments) {
  const grid = new Grid(20);
  const kerbed = [];
  let count = 0;
  for (const s of segments) {
    if (++count % 2000 === 0) yield;
    if (s.tu || s.br || s.lv) continue; // bridges get their own decks and railings
    let kind;
    if (s.t === 'rail') kind = RAIL;
    else if (s.t !== 'road') continue;
    else if (s.c === 'service') kind = SERVICE;
    else if (s.c === 'cycleway') kind = CYCLE;
    else if (NOT_MAJOR.has(s.c)) continue;
    else kind = MAJOR;
    const xz = flatToXZArray(s.p);
    const hw = kind === RAIL ? 1.4 : (ROAD_WIDTH[s.c] ?? 4) / 2;
    const hasKerb = kind === MAJOR && KERBED.has(s.c);
    for (let i = 0; i + 3 < xz.length; i += 2) {
      const ax = xz[i], az = xz[i + 1], bx = xz[i + 2], bz = xz[i + 3];
      const len = Math.hypot(bx - ax, bz - az);
      if (len < 0.01) continue;
      const p = { ax, az, bx, bz, len, ux: (bx - ax) / len, uz: (bz - az) / len, hw, kind, xz, i };
      grid.insert(p, Math.min(ax, bx) - hw, Math.min(az, bz) - hw, Math.max(ax, bx) + hw, Math.max(az, bz) + hw);
      if (hasKerb) kerbed.push(p);
    }
  }
  return {
    kerbed,
    /** First piece of one of the kinds (bit mask) whose surface, shrunk by `inset`, covers x,z. */
    covering(x, z, mask, inset = 0) {
      for (const p of grid.at(x, z)) {
        if (!(mask & (1 << p.kind))) continue;
        const r = p.hw - inset;
        if (distSq(p, x, z) < r * r) return p;
      }
      return null;
    },
    /** Nearest piece of the given kinds within r metres of its centreline. */
    nearest(x, z, r, mask) {
      let best = null, bd = r * r;
      for (const p of grid.near(x, z, r)) {
        if (!(mask & (1 << p.kind))) continue;
        const d = distSq(p, x, z);
        if (d < bd) { bd = d; best = p; }
      }
      return best;
    },
  };
}
export function along(p, x, z) {
  return Math.max(0, Math.min(p.len, (x - p.ax) * p.ux + (z - p.az) * p.uz));
}
function distSq(p, x, z) {
  const t = along(p, x, z), dx = p.ax + p.ux * t - x, dz = p.az + p.uz * t - z;
  return dx * dx + dz * dz;
}
