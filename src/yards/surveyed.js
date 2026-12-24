// The fences, hedges and walls of Grimmered, Högsbohöjd and Högsbotorp where the city surveyed them (pipeline/surveyed_yards.py); plots.js invents
// none there. What a fence looks like, and how high a hedge or a fence is, is not in the survey: one of each line's own.
import { flatToXZArray } from '../core/geo.js';
import { Grid } from '../core/spatial.js';

const STEP = 0.8, SHORTEST = 0.7, LONGEST = 9; // m
const KERBED = new Set(['primary', 'secondary', 'tertiary', 'residential', 'unclassified']), PAVED = 2.25, INTO = 0.6, ALONG = 2; // m: the pavement of street-details.js; how far into the carriageway a line may lie and still be meant to stand beside it, and how far if it runs along the street
const WAYS = [(s) => !s.bridge, (s) => !s.bridge && (s.width > 6 || KERBED.has(s.cls))]; // a path may be nearer than the edge of a wide street
const ORDER = ['wall', 'hedge', 'fence'], ASIDE = [0, 0.35, -0.35, 0.65, -0.65], ON_WALL = 0.45; // what stands there first counts; m

const hash = (a, b, k) => { const v = Math.sin(a * 127.1 + b * 311.7 + k * 74.7) * 43758.5453; return v - Math.floor(v); };

const halfOf = (way, x, z) => way.seg.halfAt?.(x, z) ?? way.seg.width / 2; // m, of the carriageway there

/** The points of a line, more of them along long pieces, moved off the pavements: the game's streets are not everywhere as wide as the real ones. */
function beside(ctx, p) {
  const out = [];
  let ox = 0, oz = 0; // where the last point was before
  /** Does the piece that ends at point a run along this street? */
  const runs = (a, way) => { const dx = p[a] - p[a - 2], dz = p[a + 1] - p[a - 1]; return Math.abs(dx * Math.sin(way.dir) + dz * Math.cos(way.dir)) > 0.85 * Math.hypot(dx, dz); };
  for (let i = 0; i < p.length; i += 2) {
    const L = i ? Math.hypot(p[i] - p[i - 2], p[i + 1] - p[i - 1]) : 0, many = i ? Math.max(1, Math.ceil(L / 6)) : 1;
    for (let k = 1; k <= many; k++) {
      const bx = i ? p[i - 2] + ((p[i] - p[i - 2]) * k) / many : p[0], bz = i ? p[i - 1] + ((p[i + 1] - p[i - 1]) * k) / many : p[1];
      let x = bx, z = bz;
      const way = ctx.nearestRoad(x, z, 8, (s) => !s.bridge && KERBED.has(s.cls)), half = way ? halfOf(way, x, z) : 0;
      const along = way && ((i > 0 && runs(i, way)) || (i + 3 < p.length && (i === 0 || k === many) && runs(i + 2, way)));
      if (way && way.dist > Math.max(0.5, half - (along ? ALONG : INTO)) && way.dist < half + PAVED) { const by = (half + PAVED) / way.dist; x = way.x + (x - way.x) * by; z = way.z + (z - way.z) * by; }
      // Two points moved by different streets, or round a corner, may change places: the second is one too many.
      if (out.length && (x - out.at(-2)) * (bx - ox) + (z - out.at(-1)) * (bz - oz) <= 0) continue;
      out.push(x, z); ox = bx; oz = bz;
    }
  }
  return out;
}

/**
 * Generator: pauses often. add: see placePlots(); doors: a Grid of [x, z]; post(x, z, r): does a lamp, a trunk or a parked car stand there? onTrack(x, z): is it within 2 m of the middle of a track?
 * Leaves out what a street, a path, a house or a thing of the game stands in the way of.
 */
export function* placeSurveyed(ctx, edges, { add, doors, post, onTrack }) {
  const green = new Grid(4), stone = new Grid(4); // where hedges and walls stand by now
  const within = (grid, x, z, r) => grid.near(x, z, r).some((q) => Math.hypot(q[0] - x, q[1] - z) < r);
  const onDeck = (x, z) => [0, 1, 2, 3, 4, 5, 6, 7].some((k) => ctx.terraceAt?.(x + 0.9 * Math.cos((k * Math.PI) / 4), z + 0.9 * Math.sin((k * Math.PI) / 4))); // a landmark with a floor of its own draws its own railings; 0.9: further than ASIDE
  const open = (x, z, kind) => {
    const half = kind === 'hedge' ? 0.4 : kind === 'wall' ? 0.18 : 0.05;
    return !ctx.blockedAt(x, z) && !onDeck(x, z) && !onTrack(x, z) && !WAYS.some((which) => { const way = ctx.nearestRoad(x, z, 8, which); return way && way.dist < halfOf(way, x, z) + 0.15; }) && !doors.near(x, z, 2).some((d) => Math.hypot(d[0] - x, d[1] - z) < 1.35 + half) && !post(x, z, half + 0.1)
      && !(kind === 'hedge' && within(stone, x, z, 0.6)) && !(kind === 'fence' && within(green, x, z, 0.5));
  };
  for (const { k: kind, p: flat, h } of [...edges].sort((a, b) => ORDER.indexOf(a.k) - ORDER.indexOf(b.k))) {
    const at = flatToXZArray(flat), p = beside(ctx, at), luck = hash(at[0], at[1], 41), high = kind === 'hedge' ? 0.95 + 0.6 * hash(at[0], at[1], 42) : 1, mine = [];
    for (let i = 0; i + 3 < p.length; i += 2) {
      const L = Math.hypot(p[i + 2] - p[i], p[i + 3] - p[i + 1]), dx = (p[i + 2] - p[i]) / L, dz = (p[i + 3] - p[i + 1]) / L, many = Math.max(1, Math.round(L / STEP)), step = L / many;
      if (!(L > 0.2)) continue;
      // Where something is in the way the whole piece may stand a little to the side.
      let ok = [], most = -1, ax = 0, az = 0;
      for (const aside of kind === 'wall' ? [0] : ASIDE) {
        const x = p[i] - dz * aside, z = p[i + 1] + dx * aside, spots = Array.from({ length: 2 * many + 1 }, (_, n) => open(x + (dx * n * step) / 2, z + (dz * n * step) / 2, kind));
        const now = Array.from({ length: many }, (_, n) => spots[2 * n] && spots[2 * n + 1] && spots[2 * n + 2]), free = now.filter(Boolean).length;
        if (free > most) { ok = now; most = free; ax = x; az = z; }
        if (free === many) break;
      }
      // A fence stands on the wall that runs under it.
      const base = (n) => (kind === 'fence' ? stone.near(ax + dx * n * step, az + dz * n * step, ON_WALL).reduce((top, q) => (Math.hypot(q[0] - ax - dx * n * step, q[1] - az - dz * n * step) < ON_WALL && Math.abs(q[3] * dx + q[4] * dz) > 0.8 ? Math.max(top, q[2]) : top), 0) : 0);
      let from = null, up = 0;
      for (let n = 0; n <= many; n++) {
        const on = n < many && ok[n], under = on ? base(n + 0.5) : 0;
        if (from !== null && (!on || under !== up || (n - from + 1) * step > LONGEST)) {
          const m = ((from + n) / 2) * step, len = (n - from) * step;
          if (len >= Math.min(SHORTEST, L)) {
            Object.assign(add(ax + dx * m, az + dz * m, dx, dz, len, kind, 'surveyed', luck, high), kind === 'wall' ? { tall: h / 10 } : { up });
            for (let a = from; a <= n; a += 0.25) mine.push([ax + dx * a * step, az + dz * a * step, h / 10, dx, dz]);
          }
          from = null;
        }
        if (on && from === null) { from = n; up = under; }
      }
    }
    const grid = kind === 'hedge' ? green : kind === 'wall' ? stone : null;
    if (grid) for (const q of mine) grid.insert(q, q[0], q[1], q[0], q[1]);
    yield;
  }
}
