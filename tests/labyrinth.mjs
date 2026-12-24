// The hedge labyrinth in Slottsskogen: a bike gets in as far as the innermost lane, where the paths of the map end, and only through the openings.
// Usage (after a build): node tests/labyrinth.mjs
import { cityPage } from './lib/city-page.mjs';
import { LABYRINTH, RINGS } from '../src/core/labyrinth.js';

let failed = 0;
const check = (name, ok, detail) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name} (${detail})`); if (!ok) failed++; };

const city = await cityPage({ x: LABYRINTH.x + 20, z: LABYRINTH.z, t: 14 });
const { nearest, crossed } = await city.page.evaluate(({ x, z, rings }) => {
  const { ctx } = window.__game, STEP = 0.05, FAR = 17, BIKE = 0.3; // m; BIKE: POST_RADIUS in bike.js
  const solid = (a, b, dx, dz) => ctx.blockedAt(x + a, z + b) || ctx.postAt(x + a, z + b, BIKE, dx, dz);
  const n = Math.round(FAR / STEP), seen = new Set(), todo = [];
  let nearest = Infinity;
  const go = (i, j, dx, dz) => {
    const key = i * 4096 + j, r = Math.hypot(i, j) * STEP;
    if (r > FAR || seen.has(key) || solid(i * STEP, j * STEP, dx, dz)) return;
    seen.add(key); todo.push([i, j]);
    nearest = Math.min(nearest, r);
  };
  for (let k = 0; k < 72; k++) { const a = (k / 72) * 2 * Math.PI; go(Math.round(Math.sin(a) * (n - 2)), Math.round(Math.cos(a) * (n - 2)), -Math.sin(a), -Math.cos(a)); }
  while (todo.length) { const [i, j] = todo.pop(); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) go(i + a, j + b, a, b); }
  // How much of the way round each hedge can be ridden through: the openings, not more
  const crossed = rings.map(([ring]) => { let open = 0; for (let k = 0; k < 360; k++) { const a = (k / 180) * Math.PI; if (seen.has(Math.round((Math.sin(a) * ring) / STEP) * 4096 + Math.round((Math.cos(a) * ring) / STEP))) open++; } return open / 360; });
  return { nearest, crossed };
}, { ...LABYRINTH, rings: RINGS });
check('A bike gets as far as the innermost lane', nearest < (RINGS[0][0] + RINGS[1][0]) / 2, `${nearest.toFixed(1)} m from the middle`);
check('The hedges are closed but for the openings', crossed.every((c) => c < 0.25), crossed.map((c) => `${Math.round(c * 100)}%`).join(' '));
const errors = await city.errors();
check('No errors', !errors.length, errors.join(' | ') || 'none');
await city.close();
process.exit(failed ? 1 : 0);
