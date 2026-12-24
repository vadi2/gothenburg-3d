// The ship museum at Packhuskajen: rides the real bike from the quay down each gangway, along the floating deck and back up; then in all
// directions from both decks, to see that nobody ends up in the water.
// Build first (npm run build). Usage: node tests/museum-decks.mjs
import { spawn, execSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { startUndrawn } from './lib/frames.mjs';
import { ALONG_DECK, DECK, DECK_A, DECK_B, GANGWAYS, TABLES, museumFloor } from '../src/bridges/museum-decks.js';
import { quayBench } from '../src/landmarks/museum-quay.js';
import { lowWater } from '../src/core/low-water.js';
import { readLayer } from './lib/sense.mjs';
import { pointInRing } from '../src/core/geo.js';

let failed = 0;
const check = (name, ok, detail) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name} (${detail})`); if (!ok) failed++; };
// Without a browser: the plan.
check('The decks float 1.1 m above the harbour', Math.abs(DECK - lowWater(0) - 1.1) < 1e-9, `${DECK} over ${lowWater(0)}`);
const map = readLayer('buildings').buildings.filter((b) => b.n === 'Ada I' || b.n === 'Ada II').map((b) => b.r[0]);
const apart = [DECK_A, DECK_B].map((ring) => Math.min(...map.map((r) => { let far = 0; for (const [e, n] of ring) { let d = Infinity; for (let i = 0; i < r.length; i += 2) d = Math.min(d, Math.hypot(r[i] / 10 - e, r[i + 1] / 10 - n)); far = Math.max(far, d); } return far; })));
check('They lie where the map has them', map.length === 2 && apart.every((d) => d < 0.2), `${apart.map((d) => d.toFixed(2)).join(' and ')} m off`);
check('Each gangway ends on a deck', GANGWAYS.every(([, [e, n]]) => [DECK_A, DECK_B].some((r) => pointInRing(e, n, r.flat()))), `${GANGWAYS.length} gangways`);
const c = Math.cos(ALONG_DECK), s = Math.sin(ALONG_DECK);
check('Tables and chairs stand on the deck', TABLES.every(([e, n]) => [-0.9, 0.9].every((u) => [-0.35, 0.35].every((v) => museumFloor(e + u * c - v * s, -(n + u * s + v * c)) === DECK))), `${TABLES.length} tables`);
const { bench } = readLayer('furniture').points, row = [], seats = [];
for (let i = 0; i < bench.length; i += 2) { const b = quayBench(bench[i] / 10, -bench[i + 1] / 10, row); if (b) seats.push(b); }
row.sort((p, q) => p - q);
const gap = Math.min(...row.slice(1).map((t, i) => t - row[i])), ways = Math.min(...seats.flatMap(({ x, z }) => GANGWAYS.map(([[e, n]]) => Math.hypot(x - e, -z - n))));
check('The benches on the quay stand in a row, clear of the gangways', seats.length > 8 && gap >= 3 && ways > 2.8, `${seats.length} benches, ${gap.toFixed(1)} m from one to the next, ${ways.toFixed(1)} m to a gangway`);

let pw;
try { pw = await import('playwright'); } catch { pw = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright'); }
const PORT = Number(process.env.TEST_PORT) || 7000 + Math.floor(Math.random() * 1000);
const server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--port', String(PORT), '--strictPort', '--bypass-lock'], { stdio: 'pipe' });
await new Promise((r, j) => { server.stdout.on('data', (d) => String(d).includes(String(PORT)) && r()); server.on('exit', (c) => j(new Error(`vite preview exited ${c}`))); });
const browser = await pw.chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
try {
  const page = await browser.newPage({ viewport: { width: 320, height: 180 } }), errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await startUndrawn(page);
  await page.goto(`http://localhost:${PORT}/?ride&x=-362&z=-251.8&t=13&only=terrain,landmarks-river,buildings,water,bridges,roads,terrain-drape`);
  await page.waitForFunction(() => window.__game?.ready, null, { timeout: 180_000 });
  const on = (o, g) => (u, v) => [o[0] + u * Math.cos(g) - v * Math.sin(g), o[1] + u * Math.sin(g) + v * Math.cos(g), DECK];
  const a = on([-370.2, 281.6], ALONG_DECK), b = on([-406, 224], Math.atan2(348, 214)), quay = ([[e, n], [p, q]]) => { const l = Math.hypot(p - e, q - n); return [e - (3 * (p - e)) / l, n - (3 * (q - n)) / l, 0]; };
  const there = [
    ['Quay, café deck to its far end and back', GANGWAYS[0], [a(-18.6, -1.5), a(-15, -2.8), a(-7, -2.8), a(-5.5, 0.2), a(17, 0.4)]],
    ['Quay, the other deck to its far end and back', GANGWAYS[1], [b(17, -1.5), b(8, 0.5), b(-5, 0), b(-18, 0)]],
  ];
  for (const [name, way, deck] of there) {
    const out = [quay(way), way[0], way[1], ...deck], route = [...out, ...out.slice(0, -1).reverse()];
    const ride = await page.evaluate((route) => {
      const { ctx, player: p } = window.__game, res = { reached: 0, stuck: null, levels: [] };
      p.spawn(route[0][0], -route[0][1], Math.atan2(route[1][0] - route[0][0], route[0][1] - route[1][1])); ctx.mode = 'ride';
      for (const [e, n, y] of route) {
        let d = Infinity;
        for (let t = 0; t < 1500 && d > 0.75; t++) {
          const dx = e - p.position.x, dz = -n - p.position.z;
          d = Math.hypot(dx, dz);
          const off = Math.atan2(Math.sin(Math.atan2(dx, dz) - p.heading), Math.cos(Math.atan2(dx, dz) - p.heading));
          p.autopilot = { steer: Math.max(-1, Math.min(1, off * 2.5)), throttle: p.speed < (Math.abs(off) > 0.5 ? 1 : 2.2) ? 0.6 : -0.2 };
          ctx._update(1 / 60);
        }
        if (d > 0.75) { res.stuck = [e, n, p.position.x, -p.position.z, p.position.y].map((v) => v.toFixed(1)); break; }
        res.reached++; res.levels.push(Math.abs(p.position.y - y));
      }
      return res;
    }, route);
    check(name, ride.reached === route.length, `${ride.reached} of ${route.length} places${ride.stuck ? `, stuck: ${ride.stuck}` : ''}`);
    check('At each place on the right level', ride.levels.every((v) => v < 0.25), `at most ${Math.max(...ride.levels).toFixed(2)} m off`);
  }
  const wild = await page.evaluate(({ starts, floor }) => {
    const { ctx, player: p } = window.__game, res = { rides: 0, wet: 0, low: 0, first: null };
    for (const [e, n, y] of starts) for (let k = 0; k < 12; k++) {
      p.spawn(e, -n, (k * Math.PI) / 6, y); p.speed = 6; ctx.mode = 'ride'; p.autopilot = { throttle: 0.8, steer: 0.15 * (k % 3 - 1) };
      res.rides++;
      for (let t = 0; t < 240; t++) {
        ctx._update(1 / 60);
        const { x, y: h, z } = p.position;
        if (ctx.bridges.poolAt(x, z, h) === null && ctx.bridges.inWater(x, z)) { res.wet++; res.first ??= ['wet', e, n, k, x, -z]; break; }
        if (h < floor - 0.1) { res.low++; res.first ??= ['low', e, n, k, x, -z, h]; break; }
      }
    }
    return res;
  }, { floor: DECK, starts: [a(-18.6, -1), a(-5, 0.2), a(6, 0.2), a(17, 0), b(17, -1), b(6, 0), b(-6, 0), b(-18, 0), [-372.8, 258.8, -0.2], [-386.3, 234.8, -0.2]] });
  check('Riding on in any direction ends at a rail, not in the water', !wild.wet && !wild.low, `${wild.wet} of ${wild.rides} rides in the water, ${wild.low} below the deck${wild.first ? `: ${wild.first}` : ''}`);
  check('No errors', !errors.length, errors.join('; ') || 'none');
} finally { await browser.close(); server.kill(); }
process.exit(failed ? 1 : 0);
