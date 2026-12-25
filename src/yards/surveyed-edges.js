// The walls, fences and hedges round the plots where the city has surveyed them (pipeline/plot_edges.py): there no edges of villa plots are invented.
// What a fence looks like, how high a fence or a hedge is, the stone of the walls, and their height where it is not measured, still are.
import { flatToXZArray, ringBounds, ringTester } from '../core/geo.js';
import { Grid } from '../core/spatial.js';

const MEET = 6; // m between two lines of one kind that belong to the same garden, a drive between them at most: one paint, one height
const WALL = 0.51; // m: a wall that is not measured, see stoneWall()
const STEP = 0.8, SHORTEST = 0.7, LONGEST = 9; // m
const KERBED = new Set(['primary', 'secondary', 'tertiary', 'residential', 'unclassified']), PAVED = 2.25, INTO = 0.6, ALONG = 2; // m: the pavement of street-details.js; how far into the carriageway a line may lie and still be meant to stand beside it, and how far if it runs along the street
const WAYS = [(s) => !s.bridge, (s) => !s.bridge && (s.width > 6 || KERBED.has(s.cls) || s.cls === 'living_street')]; // a path may be nearer than the edge of a wide street
const ROUND = Array.from({ length: 8 }, (_, k) => [0.9 * Math.cos((k * Math.PI) / 4), 0.9 * Math.sin((k * Math.PI) / 4)]); // m; further than ASIDE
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
 * Leaves out what a street, a path, a house or a thing of the game stands in the way of. Returns (x, z) => true where the survey is in use.
 */
export function* placeSurveyed(ctx, edges, { add, doors, post, onTrack }) {
  const green = new Grid(4), stone = new Grid(4); // where hedges and walls stand by now
  const within = (grid, x, z, r) => grid.near(x, z, r).some((q) => Math.hypot(q[0] - x, q[1] - z) < r);
  const onDeck = (x, z) => ctx.terraceAt && ROUND.some(([dx, dz]) => ctx.terraceAt(x + dx, z + dz)); // a landmark with a floor of its own draws its own railings
  const ways = WAYS.map((which) => ctx.roadsNearby(which));
  /** May a piece stand here? Asked every 0.4 m (STEP / 2), so whatever is thinner has to be found from a quarter of a metre away: the glass of a shelter. */
  const open = (x, z, kind) => {
    const half = kind === 'hedge' ? 0.4 : kind === 'wall' ? 0.18 : 0.05;
    return !ctx.blockedAt(x, z) && !onDeck(x, z) && !onTrack(x, z) && !ways.some((nearest) => { const way = nearest(x, z, 8); return way && way.dist < halfOf(way, x, z) + 0.15; }) && !doors.near(x, z, 2).some((d) => Math.hypot(d[0] - x, d[1] - z) < 1.35 + half) && !post(x, z, Math.max(half + 0.1, 0.25))
      && !(kind === 'hedge' && within(stone, x, z, 0.6)) && !(kind === 'fence' && within(green, x, z, 0.5));
  };
  const steel = new Set(edges.steel);
  for (const kind of ORDER) {
    const corners = new Grid(4);
    for (let line = 0; line < edges[kind].length; line++) {
      const at = flatToXZArray(edges[kind][line]), p = beside(ctx, at), mine = [], h = kind === 'wall' ? edges.high[line] / 10 : 0; // m, 0: not measured
      let luck = hash(at[0], at[1], 41);
      for (let i = 0; i < at.length; i += 2) luck = corners.near(at[i], at[i + 1], MEET).find((c) => Math.hypot(c.x - at[i], c.z - at[i + 1]) < MEET)?.luck ?? luck;
      for (let i = 0; i < at.length; i += 2) corners.insert({ x: at[i], z: at[i + 1], luck }, at[i], at[i + 1], at[i], at[i + 1]);
      const high = kind === 'hedge' ? 0.95 + 0.7 * hash(luck, 1, 42) : 1;
      for (let i = 0; i + 3 < p.length; i += 2) {
        const L = Math.hypot(p[i + 2] - p[i], p[i + 3] - p[i + 1]), dx = (p[i + 2] - p[i]) / L, dz = (p[i + 3] - p[i + 1]) / L, many = Math.max(1, Math.round(L / STEP)), step = L / many;
        if (!(L > 0.2)) continue;
        // Where something is in the way the whole piece may stand a little to the side.
        let ok = [], most = -1, ax = 0, az = 0;
        for (const aside of kind === 'wall' ? [0] : ASIDE) {
          const x = p[i] - dz * aside, z = p[i + 1] + dx * aside, spot = (n) => open(x + (dx * n * step) / 2, z + (dz * n * step) / 2, kind), now = [];
          let free = 0, before = spot(0);
          for (let n = 0; n < many && free + many - n > most; n++) { // until it cannot beat the best so far any more
            const after = spot(2 * n + 2), clear = before && after && spot(2 * n + 1);
            now.push(clear);
            if (clear) free++;
            before = after;
          }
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
              Object.assign(add(ax + dx * m, az + dz * m, dx, dz, len, kind, 'survey', luck, high), h ? { tall: h } : { up, steel: kind === 'fence' && steel.has(line) });
              for (let a = from; a <= n; a += 0.25) mine.push([ax + dx * a * step, az + dz * a * step, h || WALL, dx, dz]);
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
  const outlines = edges.areas.map((r) => { const ring = flatToXZArray(r); return { ...ringBounds(ring), has: ringTester(ring) }; });
  return (x, z) => outlines.some((o) => x >= o.minx && x <= o.maxx && o.has(x, z));
}
