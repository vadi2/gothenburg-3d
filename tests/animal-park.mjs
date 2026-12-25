// Slottsskogen's animal park: its gates are shut, so a bike that lands on a path in there would never get out again.
// Usage (after a build): node tests/animal-park.mjs
import { cityPage } from './lib/city-page.mjs';

let failed = 0;
const check = (name, ok, detail) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name} (${detail})`); if (!ok) failed++; };

const city = await cityPage({ x: -1500, z: 2300, t: 14 });
const { landed, out, cells } = await city.page.evaluate(() => {
  const { ctx, player, land } = window.__game, STEP = 0.15, BIKE = 0.3; // m; BIKE: POST_RADIUS in bike.js
  // On and beside the three paths behind the gates
  const landed = [[-1575, 2235], [-1548, 2330], [-1535, 2313]].map(([x, z]) => { land(x, z); const { x: a, z: b } = player.position; return { a, b, shut: !!ctx.penAt(a, b) }; });
  // All the ground a bike can reach from one of them
  const path = ctx.nearestRoad(-1535, 2313, 20), from = [path.x, path.z], seen = new Set(), todo = [], RANGE = 260;
  let out = null;
  const go = (i, j, dx, dz) => {
    const key = i * 8192 + j, x = from[0] + i * STEP, z = from[1] + j * STEP;
    if (out || seen.has(key)) return;
    seen.add(key);
    if (ctx.blockedAt(x, z) || ctx.postAt(x, z, BIKE, dx, dz)) return;
    if (Math.hypot(i, j) * STEP > RANGE) { out = [x, z]; return; }
    todo.push([i, j]);
  };
  go(0, 0, 1, 0);
  while (todo.length && !out) { const [i, j] = todo.pop(); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) go(i + a, j + b, a, b); }
  return { landed, out, cells: seen.size };
});
check('Who lands on a path in the pens lands outside', landed.every((l) => !l.shut), landed.map((l) => `${l.a.toFixed(0)},${l.b.toFixed(0)}${l.shut ? ' shut in' : ''}`).join('  '));
check('The fences leave no way through for a bike', !out && cells > 100_000, out ? `out at ${out.map(Math.round)}` : `${Math.round(cells * 0.15 ** 2)} m2 shut in`);
// The map of the woods that the ground is painted from: holes in a wood hung on one another by wedges, 119 bands of leaves on lawns and of lawn in woods.
const woods = await city.page.evaluate(async (at) => {
  const { ctx } = window.__game;
  for (let i = 0; i < 600 && !ctx.terrain.woodAt; i++) { ctx._update(0.02); await new Promise((r) => setTimeout(r, 30)); }
  return at.map(([x, z]) => ctx.terrain.woodAt(x, z));
}, [[3292, 1626], [3314, 1591], [4150, -350], [3533, 930], [-1437.6, 2413.6]]);
check('The golf course is lawn and a wood is wood', woods[0] === 0 && woods[1] === 0 && woods[2] === 1, woods.join(' '));
check('No ferns on a riding ground, nor on the square before the children\'s zoo', woods[3] === 0 && woods[4] === 0, woods.slice(3).join(' '));
const errors = await city.errors();
check('No errors', !errors.length, errors.join(' | ') || 'none');
await city.close();
process.exit(failed ? 1 : 0);
