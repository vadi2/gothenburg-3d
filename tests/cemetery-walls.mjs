// The walls of the cemeteries and the fences there, round pitches and in parks: none stands across the middle of a street or path, and a bike
// gets on and off every pitch and into every dog park.
// Usage (after a build): node tests/cemetery-walls.mjs
import { cityPage } from './lib/city-page.mjs';

let failed = 0;
const check = (name, ok, detail) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name} (${detail})`); if (!ok) failed++; };

const city = await cityPage({ x: 1230, z: -230, t: 14 }); // by Stampens kyrkogård
const { stats, across, shut } = await city.page.evaluate(async () => {
  const { ctx } = window.__game, across = [];
  const list = ctx.posts.filter((p) => p.kind === 'barrier').flatMap((p) => p.items).filter((i) => i.kind === 'wall' || i.kind === 'fence');
  for (const { x, z, rot, len, kind } of list) {
    const n = Math.ceil(len / 0.1), ux = Math.sin(rot), uz = Math.cos(rot);
    for (let k = 0; k <= n; k++) {
      const s = (k / n - 0.5) * len, px = x + ux * s, pz = z + uz * s, road = ctx.nearestRoad(px, pz, 6);
      if (road && road.dist < road.seg.width / 2 - 0.3) { across.push(`${kind} at ${px.toFixed(0)},${pz.toFixed(0)}`); break; }
    }
  }
  // From the middle of each pitch and dog park: can the bike get 60 m away, or is a fence in the way? Some lie in a hall or a closed courtyard.
  const STEP = 0.3, shut = [];
  const middle = (r) => [0, 1].map((k) => r.filter((_, i) => i % 2 === k).reduce((a, b) => a + b) / (r.length / 2));
  const mapped = (await ctx.load('landuse')).landuse.filter((l) => l.c === 'pitch' || l.c === 'dog_park').map((l) => middle(l.r[0])); // pitches.json leaves some out
  for (const [e, n] of [...(await ctx.load('pitches')).pitches, ...mapped]) {
    const x = e / 10, z = -n / 10, seen = new Set([0]), todo = [[0, 0]];
    let out = false, fenced = false;
    while (todo.length && !out && seen.size < 150_000) {
      const [i, j] = todo.pop();
      out = Math.hypot(i, j) * STEP > 60;
      const ahead = ([a, b]) => a * i + b * j;
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]].sort((p, q) => ahead(p) - ahead(q))) { // outwards is tried first
        const key = (i + a) * 8192 + j + b, px = x + (i + a) * STEP, pz = z + (j + b) * STEP;
        if (seen.has(key)) continue;
        seen.add(key);
        const post = ctx.postAt(px, pz, 0.3, a, b);
        fenced ||= post?.kind === 'barrier';
        if (!post && !ctx.blockedAt(px, pz)) todo.push([i + a, j + b]);
      }
    }
    if (!out && fenced) shut.push(`${x.toFixed(0)},${z.toFixed(0)}`);
  }
  return { stats: ctx.stats.cemeteryWalls, across, shut };
});
check('The walls and fences are there', stats?.wall > 8000 && stats?.fence > 28_000, JSON.stringify(stats));
check('None stands in a street or path', !across.length, across.slice(0, 8).join(' | ') || 'none');
check('No fence shuts a pitch or dog park', !shut.length, shut.slice(0, 8).join(' | ') || 'none');
const errors = await city.errors();
check('No errors', !errors.length, errors.join(' | ') || 'none');
await city.close();
process.exit(failed ? 1 : 0);
