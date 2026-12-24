// The harbour pool in Frihamnen: rides the real bike from the shore along the raised walkway and round the ring, down the stair, under the
// walkway and back over the other bridge; then in all directions, to see that nobody ends up in the water or falls off the upper level.
// Build first (npm run build). Usage: node tests/harbour-pool.mjs
import { spawn, execSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { startUndrawn } from './lib/frames.mjs';
import { DECKS, HIGH, LOW, ROUND, STAND, SUN_SPOTS, WATER, floorAt } from '../src/bridges/harbour-pool.js';
import { readLayer } from './lib/sense.mjs';
import { pointInRing } from '../src/core/geo.js';

let failed = 0;
const check = (name, ok, detail) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name} (${detail})`); if (!ok) failed++; };
// Without a browser: the plan against the map.
const area = (r) => r.reduce((a, [x, y], i) => { const [p, q] = r[(i + 1) % r.length]; return a + x * q - p * y; }, 0) / 2;
check('Every deck turns the same way', DECKS.every((d) => area(d.ring) > 0), `${DECKS.length} decks`);
const piers = readLayer('furniture').lines.filter((l) => l.c === 'pier' && l.p.length > 20 && Math.hypot(l.p[0] / 10 + 570, l.p[1] / 10 - 1018) < 30).map((l) => l.p.map((v) => v / 10));
const pools = readLayer('water').water.filter((w) => w.c === 'swimming_pool').map((w) => w.r[0].map((v) => v / 10));
let on = 0, all = 0;
for (let e = -602; e < -546; e += 0.5) for (let n = 983; n < 1063; n += 0.5) {
  if (pointInRing(e, n, STAND.flat())) continue;
  const map = piers.some((p) => pointInRing(e, n, p)) && !pools.some((p) => pointInRing(e, n, p));
  if (map) { all++; if (floorAt(e, -n) === LOW) on++; }
}
check('The decks cover the piers of the map', piers.length === 4 && on / all > 0.97, `${piers.length} piers, ${((100 * on) / all).toFixed(1)} %`);
check('People lie on boards and sit on the steps', SUN_SPOTS.every((p) => (p.h === undefined ? floorAt(p.x, p.z) === LOW : pointInRing(p.x, -p.z, STAND.flat()))), `${SUN_SPOTS.length} places`);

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
  await page.goto(`http://localhost:${PORT}/?ride&x=-608&z=-1048&t=13&only=terrain,landmarks-river,buildings,water,bridges,roads,terrain-drape`);
  await page.waitForFunction(() => window.__game?.ready, null, { timeout: 180_000 });
  const ring = Array.from({ length: 13 }, (_, i) => { const a = 2.6 - (i / 12) * 2 * Math.PI; return [ROUND.e + 9.3 * Math.cos(a), ROUND.n + 9.3 * Math.sin(a), HIGH]; });
  const up = [[-603.5, 1044.5, 0.05], [-588, 1032.5, HIGH], [-579.7, 1029.1, HIGH], [-566.8, 1022.2, HIGH], ...ring.slice(1), [-566.8, 1022.2, HIGH], [-579.7, 1029.1, HIGH], [-588, 1032.5, HIGH], [-603.5, 1044.5, 0.05]];
  const down = [[-603.5, 1044.5, 0.05], [-588, 1032.5, HIGH], [-584, 1030.5, HIGH], [-579.4, 1026.8, HIGH], [-572, 1022.8, LOW], [-569.8, 1020.1, LOW], [-566.2, 1018.6, LOW],
    [-558, 1008.6, LOW], [-549.2, 1016, LOW], [-558, 1026.2, LOW], [-566, 1021.8, LOW], [-572, 1025.2, LOW], [-580, 1028, LOW], [-589.8, 1025.2, LOW], [-603, 1027.4, null], [-617, 1029.8, 0.05]];
  for (const [name, route] of [['Shore, walkway, round the ring and back', up], ['Down the stair, along the lower ring, under the walkway and up the other bridge', down]]) {
  const ride = await page.evaluate((route) => {
    const { ctx, player: p } = window.__game, out = { reached: 0, stuck: null, levels: [], jump: 0 };
    p.spawn(-608, -1048, Math.atan2(4.5, 3.5)); ctx.mode = 'ride';
    for (const [e, n, y] of route) {
      let t = 0, d = Infinity;
      for (; t < 1500 && d > 0.75; t++) {
        const dx = e - p.position.x, dz = -n - p.position.z, before = p.position.y;
        d = Math.hypot(dx, dz);
        const off = Math.atan2(Math.sin(Math.atan2(dx, dz) - p.heading), Math.cos(Math.atan2(dx, dz) - p.heading));
        p.autopilot = { steer: Math.max(-1, Math.min(1, off * 2.5)), throttle: p.speed < (Math.abs(off) > 0.5 ? 1 : 2.2) ? 0.6 : -0.2 };
        ctx._update(1 / 60);
        out.jump = Math.max(out.jump, Math.abs(p.position.y - before));
      }
      if (d > 0.75) { out.stuck = [e, n, p.position.x.toFixed(1), (-p.position.z).toFixed(1), p.position.y.toFixed(2)]; break; }
      out.reached++;
      if (y !== null) out.levels.push(Math.abs(p.position.y - y));
    }
    return out;
  }, route);
  check(name, ride.reached === route.length, `${ride.reached} of ${route.length} places${ride.stuck ? `, stuck: ${ride.stuck}` : ''}`);
  check('At each place on the right level', ride.levels.every((v) => v < 0.35), `at most ${Math.max(...ride.levels).toFixed(2)} m off`);
  }
  const wild = await page.evaluate(({ LOW, HIGH }) => {
    const { ctx, player: p } = window.__game, res = { rides: 0, wet: 0, fell: 0, first: null };
    const starts = [[-595, 1007, LOW], [-582, 995, LOW], [-573, 995, LOW], [-574, 1015, LOW], [-578, 1025, LOW], [-558, 1008.5, LOW], [-549, 1018, LOW], [-580, 1036, LOW], [-569.8, 1050, LOW], [-590, 1034, 1.7], [-584, 1030.7, HIGH], [-570, 1024, HIGH], [-558, 1026.8, HIGH], [-548.6, 1017, HIGH], [-558, 1008.2, HIGH], [-575.2, 1024.5, 0.6], [-603, 1027.4, -0.3]];
    for (const [e, n, y] of starts) for (let k = 0; k < 8; k++) {
      p.spawn(e, -n, (k * Math.PI) / 4, y); p.speed = 6; ctx.mode = 'ride'; p.autopilot = { throttle: 0.8, steer: 0.15 * (k % 3 - 1) };
      res.rides++;
      let last = p.position.y;
      for (let t = 0; t < 240; t++) {
        ctx._update(1 / 60);
        const { x, z } = p.position, floor = ctx.bridges.poolAt(x, z, p.position.y);
        if (floor === null && ctx.bridges.inWater(x, z)) { res.wet++; res.first ??= ['wet', e, n, k, x, -z]; break; }
        if (last - p.position.y > 0.4) { res.fell++; res.first ??= ['fell', e, n, k, x, -z, last, p.position.y]; break; }
        last = p.position.y;
      }
    }
    return res;
  }, { LOW, HIGH });
  check('Riding on in any direction ends at an edge, not in the water', !wild.wet, `${wild.wet} of ${wild.rides} rides${wild.first ? ` ${wild.first}` : ''}`);
  check('Nobody falls from one level to the other', !wild.fell, `${wild.fell} of ${wild.rides} rides`);
  const water = await page.evaluate(() => { const g = window.__game.ctx.water.mesh.geometry.attributes, r = { basin: [], river: 0 }; for (let i = 0; i < g.position.count; i++) if (g.color.getZ(i) > 0.5) { if (g.color.getY(i) > 0.5) r.basin.push(g.position.getY(i)); else r.river = Math.min(r.river, g.position.getY(i)); } return { ...r, basin: [Math.min(...r.basin), Math.max(...r.basin)] }; });
  check('Only the basin has clear water, a little above the river and below its rim', water.basin[0] > WATER + 0.2 && water.basin[1] < LOW - 0.05 && Math.abs(water.river - WATER) < 0.01, `basin ${water.basin[0].toFixed(2)}, river ${water.river.toFixed(2)}, boards ${LOW.toFixed(2)}`);
  check('No errors', !errors.length, errors.join('; ') || 'none');
} finally { await browser.close(); server.kill(); }
process.exit(failed ? 1 : 0);
