// The fences, hedges and walls of Grimmered, Högsbohöjd and Högsbotorp where the city surveyed them (pipeline/surveyed_yards.py), in place of
// the invented ones of plots.js. What a fence looks like, and how high a hedge or a fence is, is not in the survey: one of each line's own.
import { flatToXZArray, pointInRing } from '../core/geo.js';
import { DISTRICTS } from '../ui/map/districts.js';

const RINGS = ['Grimmered', 'Högsbohöjd', 'Högsbotorp'].map((name) => DISTRICTS.find(([n]) => n === name)[1]);
const STEP = 0.8, SHORTEST = 0.7, LONGEST = 9; // m
const KERBED = new Set(['primary', 'secondary', 'tertiary', 'residential', 'unclassified']), PAVED = 2.25, INTO = 0.6; // m: the pavement of street-details.js; how far a line may reach into the carriageway and still be meant to stand beside it

const hash = (a, b, k) => { const v = Math.sin(a * 127.1 + b * 311.7 + k * 74.7) * 43758.5453; return v - Math.floor(v); };

/** Is x, z in a district whose plots are known? */
export const surveyed = (x, z) => RINGS.some((r) => pointInRing(x, z, r));

/** The points of a line, more of them along long pieces, moved off the pavements: the game's streets are not everywhere as wide as the real ones. */
function beside(ctx, p) {
  const out = [];
  for (let i = 0; i < p.length; i += 2) {
    const L = i ? Math.hypot(p[i] - p[i - 2], p[i + 1] - p[i - 1]) : 0, many = i ? Math.max(1, Math.ceil(L / 6)) : 1;
    for (let k = 1; k <= many; k++) {
      let x = i ? p[i - 2] + ((p[i] - p[i - 2]) * k) / many : p[0], z = i ? p[i - 1] + ((p[i + 1] - p[i - 1]) * k) / many : p[1];
      const way = ctx.nearestRoad(x, z, 8, (s) => !s.bridge && KERBED.has(s.cls)), half = way ? way.seg.width / 2 : 0;
      if (way && way.dist > half - INTO && way.dist < half + PAVED) { const by = (half + PAVED) / way.dist; x = way.x + (x - way.x) * by; z = way.z + (z - way.z) * by; }
      out.push(x, z);
    }
  }
  return out;
}

/** Generator: pauses often. add: see placePlots(). Leaves out what a street, a path or a house of the game lies across. */
export function* placeSurveyed(ctx, edges, add) {
  const open = (x, z) => { const way = ctx.nearestRoad(x, z, 6, (s) => !s.bridge); return !ctx.blockedAt(x, z) && !(way && way.dist < way.seg.width / 2 + 0.15); };
  for (const { k: kind, p: flat, h, up } of edges) {
    const at = flatToXZArray(flat), p = beside(ctx, at), luck = hash(at[0], at[1], 41), high = kind === 'hedge' ? 0.95 + 0.6 * hash(at[0], at[1], 42) : 1;
    for (let i = 0; i + 3 < p.length; i += 2) {
      const L = Math.hypot(p[i + 2] - p[i], p[i + 3] - p[i + 1]), dx = (p[i + 2] - p[i]) / L, dz = (p[i + 3] - p[i + 1]) / L, many = Math.max(1, Math.round(L / STEP)), step = L / many;
      if (!(L > 0.2)) continue;
      let from = null;
      for (let n = 0; n <= many; n++) {
        const on = n < many && open(p[i] + dx * (n + 0.5) * step, p[i + 1] + dz * (n + 0.5) * step);
        if (from !== null && (!on || (n - from + 1) * step > LONGEST)) {
          const m = ((from + n) / 2) * step, len = (n - from) * step;
          if (len >= Math.min(SHORTEST, L)) Object.assign(add(p[i] + dx * m, p[i + 1] + dz * m, dx, dz, len, kind, 'surveyed', luck, high), kind === 'wall' ? { tall: h / 10 } : { up: (up ?? 0) / 10 });
          from = null;
        }
        if (on) from ??= n;
      }
    }
    yield;
  }
}
