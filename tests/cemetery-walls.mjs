// The walls and fences of the cemeteries are there, and none of them stands across the middle of a street or path.
// Usage (after a build): node tests/cemetery-walls.mjs
import { cityPage } from './lib/city-page.mjs';

let failed = 0;
const check = (name, ok, detail) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name} (${detail})`); if (!ok) failed++; };

const city = await cityPage({ x: 1230, z: -230, t: 14 }); // by Stampens kyrkogård
const { stats, across } = await city.page.evaluate(() => {
  const { ctx } = window.__game, across = [];
  const list = ctx.posts.filter((p) => p.kind === 'barrier').flatMap((p) => p.items).filter((i) => i.kind === 'wall' || i.kind === 'fence');
  for (const { x, z, rot, len, kind } of list) {
    const n = Math.ceil(len / 0.1), ux = Math.sin(rot), uz = Math.cos(rot);
    for (let k = 0; k <= n; k++) {
      const s = (k / n - 0.5) * len, px = x + ux * s, pz = z + uz * s, road = ctx.nearestRoad(px, pz, 6);
      if (road && road.dist < road.seg.width / 2 - 0.3) { across.push(`${kind} at ${px.toFixed(0)},${pz.toFixed(0)}`); break; }
    }
  }
  return { stats: ctx.stats.cemeteryWalls, across };
});
check('The walls and fences are there', stats?.wall > 8000 && stats?.fence > 1000, JSON.stringify(stats));
check('None stands in a street or path', !across.length, across.slice(0, 8).join(' | ') || 'none');
const errors = await city.errors();
check('No errors', !errors.length, errors.join(' | ') || 'none');
await city.close();
process.exit(failed ? 1 : 0);
