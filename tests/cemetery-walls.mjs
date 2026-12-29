// The walls of the cemeteries and the fences there, round pitches and in parks: none stands across the middle of a street or path, and a bike
// gets on and off every pitch and into every dog park.
// Usage (after a build): node tests/cemetery-walls.mjs
import { cityPage } from './lib/city-page.mjs';

let failed = 0;
const check = (name, ok, detail) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name} (${detail})`); if (!ok) failed++; };

const city = await cityPage({ x: 1230, z: -230, t: 14 }); // by Stampens kyrkogård
const { stats, across, shut, missing, posts } = await city.page.evaluate(async () => {
  const { ctx } = window.__game, across = [];
  for (let i = 0; i < 20_000 && ctx.farWallsComing; i++) { ctx._update(0.02); if (i % 50 === 0) await new Promise((r) => { setTimeout(r); }); } // those beyond the streets come last
  const list = ctx.posts.filter((p) => p.kind === 'barrier').flatMap((p) => p.items).filter((i) => i.kind === 'wall' || i.kind === 'fence');
  for (const { x, z, rot, len, kind } of list) {
    const n = Math.ceil(len / 0.1), ux = Math.sin(rot), uz = Math.cos(rot);
    for (let k = 0; k <= n; k++) {
      const s = (k / n - 0.5) * len, px = x + ux * s, pz = z + uz * s, road = ctx.nearestRoad(px, pz, 6);
      if (road && road.dist < road.seg.width / 2 - 0.3) { across.push(`${kind} at ${px.toFixed(0)},${pz.toFixed(0)}`); break; }
    }
  }
  // From the middle of each pitch and dog park: can the bike get 60 m away, or are these fences in the way?
  // Some lie in a hall or a closed courtyard. The fences of the plots (kind 'fence', plot_edges.py) do not count: they have no gates.
  const STEP = 0.3, shut = [];
  const middle = (r) => [0, 1].map((k) => r.filter((_, i) => i % 2 === k).reduce((a, b) => a + b) / (r.length / 2));
  const mapped = (await ctx.load('landuse')).landuse.filter((l) => l.c === 'pitch' || l.c === 'dog_park').map((l) => middle(l.r[0])); // pitches.json leaves some out
  /** Can the bike get 60 m away from x, z? If not: the kinds of things it ran into. through: kinds of things that do not count. */
  const stuck = (x, z, ...through) => {
    const seen = new Set([0]), todo = [[0, 0]], met = new Set();
    while (todo.length && seen.size < 150_000) {
      const [i, j] = todo.pop();
      if (Math.hypot(i, j) * STEP > 60) return null;
      const ahead = ([a, b]) => a * i + b * j;
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]].sort((p, q) => ahead(p) - ahead(q))) { // outwards is tried first
        const key = (i + a) * 8192 + j + b, px = x + (i + a) * STEP, pz = z + (j + b) * STEP;
        if (seen.has(key)) continue;
        seen.add(key);
        const post = ctx.postAt(px, pz, 0.3, a, b);
        if (post) met.add(post.kind);
        if ((!post || through.includes(post.kind)) && !ctx.blockedAt(px, pz)) todo.push([i + a, j + b]);
      }
    }
    return met;
  };
  for (const [e, n] of [...(await ctx.load('pitches')).pitches, ...mapped]) {
    const x = e / 10, z = -n / 10;
    if (stuck(x, z, 'fence')?.has('barrier') && !stuck(x, z, 'fence', 'barrier')) shut.push(`${x.toFixed(0)},${z.toFixed(0)}`);
  }
  const parks = [['the bastion at Rosenlund', -596, 551.2], ['the wood at Lunden', 1880.8, 278.9], ['Sankt Pauli kyrka', 2176.6, -777.2], // park_walls.py
    ['Kviberg, along Kortedalavägen', 3398.9, -3524.3], ['the old wall of Backa', 760.5, -4113.1]]; // far_cemeteries.py
  const missing = parks.filter(([, x, z]) => !list.some((i) => i.kind === 'wall' && Math.hypot(i.x - x, i.z - z) < i.len / 2 + 1)).map(([name]) => name);
  const posts = ctx.posts.filter((p) => p.kind === 'barrier').flatMap((p) => p.items).filter((i) => i.kind === 'post' && Math.hypot(i.x - 768.3, i.z + 4125) < 5).length;
  return { stats: ctx.stats.cemeteryWalls, across, shut, missing, posts };
});
check('The walls and fences are there', stats?.wall > 8000 && stats?.fence > 28_000, JSON.stringify(stats));
check('Parks have theirs too', !missing.length, missing.join(' | ') || 'none missing');
check('Two posts stand at the gate of Backa', posts === 2, String(posts));
check('None stands in a street or path', !across.length, across.slice(0, 8).join(' | ') || 'none');
check('No fence shuts a pitch or dog park', !shut.length, shut.slice(0, 8).join(' | ') || 'none');
const errors = await city.errors();
check('No errors', !errors.length, errors.join(' | ') || 'none');
await city.close();
process.exit(failed ? 1 : 0);
