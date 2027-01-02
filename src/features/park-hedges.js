// The clipped hedges of the parks where the city surveyed them (pipeline/cemetery_hedges.py), and those of the labyrinth in Slottsskogen.
// Where they stand, and what the bike bumps into; yards.js owns the plants and draws them with its own.
import { flatToXZArray } from '../core/geo.js';
import { Grid } from '../core/spatial.js';
import { LABYRINTH, RINGS } from '../core/labyrinth.js';

const PIECE = 2.4;           // m
const WIDE = [0.7, 0.95], HIGH = [0.8, 1.3]; // m, not in the survey
const TALL = 1.7;            // m, the labyrinth: from its shadow in the aerial photo
const GREEN = 0.5;          // picks the mid-green of SORTS in yards.js, as in the photos
const BRUSH = 0.12;          // m a bike goes into the leaves of the labyrinth: its lanes are hardly wider than a handlebar
const ASIDE = 1;             // m a hedge gives way to the path that it runs along: many are drawn wider than they are
const FREE = 0.3;            // m between the edge of a path and the middle of a hedge
const APART = 1.2;           // m from a hedge that is there already, of a landmark

const hash = (a, b, k) => { const v = Math.sin(a * 127.1 + b * 311.7 + k * 74.7) * 43758.5453; return v - Math.floor(v); };

export default {
  name: 'park-hedges',
  order: 97, // before yards.js, which waits for ctx.hedgesComing
  async init(ctx) {
    const { hedges } = await ctx.load('park-hedges');
    ctx.hedgesComing = true; // only now: without the file yards.js must not wait
    const job = place(ctx, hedges.map(flatToXZArray));
    let started = false;
    ctx.onUpdate(() => {
      if (!ctx.hedgesComing || !ctx.trees || !ctx.lampHeads || !(ctx.stats.playgrounds || ctx.lost('playgrounds')) || (!started && !ctx.postsIndexed)) return; // trees, lamps, benches and playgrounds were there first
      started = true;
      ctx.spare(() => !(ctx.hedgesComing = !job.next().done));
    });
  },
};

export function* place(ctx, lines) {
  const there = ctx.hedges ??= [], old = new Grid(8), trees = new Grid(8), rows = [];
  for (const r of there) old.insert(r, r.x, r.z, r.x, r.z);
  let n = 0;
  for (const t of ctx.trees.list) { if (!(++n % 2000)) yield; trees.insert(t, t.x, t.z, t.x, t.z); }

  const clear = (x, z, half) => {
    const path = ctx.nearestRoad(x, z, 8, (s) => !s.bridge);
    return (!path || path.dist >= path.seg.width / 2 + half) && !ctx.blockedAt(x, z);
  };
  /** The spot itself, or beside the path that the hedge (direction ux, uz) runs along. A path across it leaves a gap instead. */
  const beside = (x, z, ux, uz) => {
    const path = ctx.nearestRoad(x, z, 8, (s) => !s.bridge), short = path ? path.seg.width / 2 + FREE - path.dist : 0;
    if (short <= 0 || short > ASIDE || path.dist < 0.05 || Math.abs(ux * Math.sin(path.dir) + uz * Math.cos(path.dir)) < 0.85) return [x, z];
    const far = (short + 0.12) / path.dist; // a little further, for the bends
    return [x + (x - path.x) * far, z + (z - path.z) * far];
  };
  const post = (x, z, r) => ctx.postAt?.(x, z, r, 1, 0.01) || ctx.postAt?.(x, z, r, -1, -0.01);
  const along = (r, t) => [r.x + Math.sin(r.rot) * r.len * t, r.z + Math.cos(r.rot) * r.len * t];
  for (const p of lines) {
    const some = ([min, max], k) => min + (max - min) * hash(p[0], p[1], k);
    const round = p.some((x, i) => i % 2 === 0 && Math.hypot(x - LABYRINTH.x, p[i + 1] - LABYRINTH.z) < 16); // the second hedge round the labyrinth
    const luck = round ? GREEN : hash(p[0], p[1], 1), wide = some(WIDE, 2), h = round ? TALL : some(HIGH, 3);
    for (let i = 0; i + 3 < p.length; i += 2) {
      yield;
      const dx = p[i + 2] - p[i], dz = p[i + 3] - p[i + 1], L = Math.hypot(dx, dz), many = Math.max(1, Math.round(L / PIECE));
      if (L < 0.3) continue;
      const end = (k) => beside(p[i] + (dx * k) / many, p[i + 1] + (dz * k) / many, dx / L, dz / L);
      for (let k = 0, a, b = end(0); k < many; k++) {
        a = b; b = end(k + 1);
        const ex = b[0] - a[0], ez = b[1] - a[1];
        const r = { x: (a[0] + b[0]) / 2, z: (a[1] + b[1]) / 2, rot: Math.atan2(ex, ez), len: Math.hypot(ex, ez) + 0.1, kind: 'hedge', luck, h, wide };
        if ([-0.5, 0, 0.5].some((t) => !clear(...along(r, t), FREE)) || [-0.5, -0.25, 0, 0.25, 0.5].some((t) => post(...along(r, t), wide / 2 + 0.1))) continue;
        if (old.near(r.x, r.z, APART + 2).some((o) => Math.hypot(o.x - r.x, o.z - r.z) < APART + o.len / 2)) continue;
        if (trees.near(r.x, r.z, 2).some((t) => Math.abs((t.x - r.x) * Math.cos(r.rot) - (t.z - r.z) * Math.sin(r.rot)) < wide / 2 + 0.45 && Math.hypot(t.x - r.x, t.z - r.z) < r.len / 2 + 0.6)) continue;
        rows.push(r);
      }
    }
  }
  // The labyrinth: short pieces, so that they go round and leave the openings free.
  for (const [ring, wide] of RINGS) {
    yield;
    const many = Math.round(2 * Math.PI * ring / 0.8);
    for (let k = 0; k < many; k++) {
      const a = (k / many) * 2 * Math.PI, x = LABYRINTH.x + Math.sin(a) * ring, z = LABYRINTH.z + Math.cos(a) * ring;
      if (clear(x, z, 0.1) && !post(x, z, wide / 2)) rows.push({ x, z, rot: a + Math.PI / 2, len: (2 * Math.PI * (ring + wide / 2)) / many, kind: 'hedge', luck: GREEN, h: TALL, wide, soft: BRUSH });
    }
  }
  there.push(...rows);
  ctx.posts.push({ kind: 'planting', items: rows, shade: [], parts: ({ len, wide, soft = 0 }) => { const r = Math.min(wide, len) / 2 - soft, a = len / 2 - r; return [[0, -a, 0, a, r]]; } }); // round ends, no further than the leaves: the openings of the labyrinth are narrow
  ctx.stats.parkHedges = rows.length;
}
