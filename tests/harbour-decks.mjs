// The decks on the water that one can ride on, both on one loaded page. The ship museum at Packhuskajen: rides the real bike from the quay
// down each gangway, along the floating deck and back up. The harbour pool in Frihamnen: from the shore along the raised walkway and round
// the ring, down the stair, under the walkway and back over the other bridge. Then in all directions from all decks, to see that nobody
// ends up in the water or falls off the upper level. And the four stair towers of Hisingsbron: from the bridge down to the quay and back up.
// Build first (npm run build). Usage: node tests/harbour-decks.mjs
// run-all: 33 s, 2.5 GB
import { spawn, execSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { gameReady, startUndrawn } from './lib/frames.mjs';
import { ALONG_DECK, DECK, DECK_A, DECK_B, GANGWAYS, TABLES, museumFloor } from '../src/bridges/museum-decks.js';
import { DECKS, HIGH, LOW, ROUND, STAND, SUN_SPOTS, WATER, floorAt } from '../src/bridges/harbour-pool.js';
import { quayBench } from '../src/landmarks/museum-quay.js';
import { lowWater } from '../src/core/low-water.js';
import { readLayer } from './lib/sense.mjs';
import { pointInRing } from '../src/core/geo.js';

let failed = 0;
const check = (name, ok, detail) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name} (${detail})`); if (!ok) failed++; };
// Without a browser: the plans against the map.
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
// The harbour pool.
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
  await page.goto(`http://localhost:${PORT}/?ride&x=-362&z=-251.8&t=13&only=terrain,landmarks-river,buildings,water,bridges,roads,terrain-drape`, { waitUntil: 'commit' });
  await gameReady(page);
  /** Rides from [e, n, heading] to one place [e, n, height above the sea or null] after the other. */
  const follow = (from, route) => page.evaluate(({ from: [e0, n0, heading, y0], route }) => {
    const { ctx, player: p } = window.__game, res = { reached: 0, stuck: null, levels: [] };
    p.spawn(e0, -n0, heading, y0); ctx.mode = 'ride';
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
      res.reached++;
      if (y !== null) res.levels.push(Math.abs(p.position.y - y));
    }
    return res;
  }, { from, route });

  // ---------- The ship museum.
  const on = (o, g) => (u, v) => [o[0] + u * Math.cos(g) - v * Math.sin(g), o[1] + u * Math.sin(g) + v * Math.cos(g), DECK];
  const a = on([-370.2, 281.6], ALONG_DECK), b = on([-406, 224], Math.atan2(348, 214)), quay = ([[e, n], [p, q]]) => { const l = Math.hypot(p - e, q - n); return [e - (3 * (p - e)) / l, n - (3 * (q - n)) / l, 0]; };
  const there = [
    ['Quay, café deck to its far end and back', GANGWAYS[0], [a(-18.6, -1.5), a(-15, -2.8), a(-7, -2.8), a(-5.5, 0.2), a(17, 0.4)]],
    ['Quay, the other deck to its far end and back', GANGWAYS[1], [b(17, -1.5), b(8, 0.5), b(-5, 0), b(-18, 0)]],
  ];
  for (const [name, way, deck] of there) {
    const out = [quay(way), way[0], way[1], ...deck], route = [...out, ...out.slice(0, -1).reverse()];
    const ride = await follow([route[0][0], route[0][1], Math.atan2(route[1][0] - route[0][0], route[0][1] - route[1][1])], route);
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

  // ---------- The harbour pool.
  const ring = Array.from({ length: 13 }, (_, i) => { const a = 2.6 - (i / 12) * 2 * Math.PI; return [ROUND.e + 9.3 * Math.cos(a), ROUND.n + 9.3 * Math.sin(a), HIGH]; });
  const up = [[-603.5, 1044.5, 0.05], [-588, 1032.5, HIGH], [-579.7, 1029.1, HIGH], [-566.8, 1022.2, HIGH], ...ring.slice(1), [-566.8, 1022.2, HIGH], [-579.7, 1029.1, HIGH], [-588, 1032.5, HIGH], [-603.5, 1044.5, 0.05]];
  const down = [[-603.5, 1044.5, 0.05], [-588, 1032.5, HIGH], [-584, 1030.5, HIGH], [-579.4, 1026.8, HIGH], [-572, 1022.8, LOW], [-569.8, 1020.1, LOW], [-566.2, 1018.6, LOW],
    [-558, 1008.6, LOW], [-549.2, 1016, LOW], [-558, 1026.2, LOW], [-566, 1021.8, LOW], [-572, 1025.2, LOW], [-580, 1028, LOW], [-589.8, 1025.2, LOW], [-603, 1027.4, null], [-617, 1029.8, 0.05]];
  for (const [name, route] of [['Shore, walkway, round the ring and back', up], ['Down the stair, along the lower ring, under the walkway and up the other bridge', down]]) {
    const ride = await follow([-608, 1048, Math.atan2(4.5, 3.5)], route);
    check(name, ride.reached === route.length, `${ride.reached} of ${route.length} places${ride.stuck ? `, stuck: ${ride.stuck}` : ''}`);
    check('At each place on the right level', ride.levels.every((v) => v < 0.35), `at most ${Math.max(...ride.levels).toFixed(2)} m off`);
  }
  const lost = await page.evaluate(({ LOW, HIGH }) => {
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
  check('Riding on in any direction ends at an edge, not in the water', !lost.wet, `${lost.wet} of ${lost.rides} rides${lost.first ? ` ${lost.first}` : ''}`);
  check('Nobody falls from one level to the other', !lost.fell, `${lost.fell} of ${lost.rides} rides`);
  const water = await page.evaluate(() => { const g = window.__game.ctx.water.mesh.geometry.attributes, r = { basin: [], river: 0 }; for (let i = 0; i < g.position.count; i++) if (g.color.getZ(i) > 0.5) { if (g.color.getY(i) > 0.5) r.basin.push(g.position.getY(i)); else r.river = Math.min(r.river, g.position.getY(i)); } return { ...r, basin: [Math.min(...r.basin), Math.max(...r.basin)] }; });
  check('Only the basin has clear water, a little above the river and below its rim', water.basin[0] > WATER + 0.2 && water.basin[1] < LOW - 0.05 && Math.abs(water.river - WATER) < 0.01, `basin ${water.basin[0].toFixed(2)}, river ${water.river.toFixed(2)}, boards ${LOW.toFixed(2)}`);

  // ---------- The stair towers of Hisingsbron.
  const towers = await page.evaluate(() => window.__game.ctx.bridges.stairTowers.map(({ name, end, head, turn, landing, foot, from, to, level, low, top, tip, world }) => {
    const mid = (from + to) / 2, at = ([v, u, y]) => { const [x, z] = world(v, u); return [x, -z, y]; };
    const down = [[-2.5, 1.45, top], [2, 1.45, top], [end + 0.9, 1.7, level], [head + 0.9, mid, level], [turn, mid, landing], [foot, mid, low], [foot - 2, mid, low]].map(at);
    return { name, high: top - low, down, starts: [[1, 1.45, top], [end + 0.8, 1.6, level], [head + 0.7, mid, level], [(end + tip[0][0]) / 2, (1.6 + tip[0][1]) / 2, level], [turn - 0.6, mid, landing], [foot - 1.5, mid, low], [head + 3, mid, low], [head - 4, to + 2, low]].map(at) };
  }));
  check('Two towers on each bank', towers.length === 4 && towers.every((t) => t.high > 4 && t.high < 8), towers.map((t) => `${t.name} ${t.high.toFixed(1)} m`).join(', '));
  for (const { name, down } of towers) {
    const route = [...down, ...down.slice(0, -1).reverse()], [[e, n, y], [p, q]] = route, ride = await follow([e, n, Math.atan2(p - e, n - q), y + 0.1], route);
    check(`From the bridge down the ${name} stair and back up`, ride.reached === route.length, `${ride.reached} of ${route.length} places${ride.stuck ? `, stuck: ${ride.stuck}` : ''}`);
    check('At each place on the right level', ride.levels.every((v) => v < 0.5), `at most ${Math.max(...ride.levels).toFixed(2)} m off`); // reached within 0.75 m, on a stair that climbs 0.55 m a metre
  }
  // The cycle path below the south-east tower goes on between its legs. Metres out and north from the tower, off the map (Hamntorgsgatan).
  const under = await page.evaluate(() => { const { world, low } = window.__game.ctx.bridges.stairTowers.find((t) => t.name === 'south-east'); return [[13, 9.3], [9, 5], [6, 2.5], [2.3, 0.9], [-8, -0.3]].map(([v, u]) => { const [x, z] = world(v, u); return [x, -z, low]; }); });
  const below = await follow([under[0][0], under[0][1], Math.atan2(under[1][0] - under[0][0], under[0][1] - under[1][1])], under);
  check('One rides below the south-east tower along the cycle path', below.reached === under.length, `${below.reached} of ${under.length} places${below.stuck ? `, stuck: ${below.stuck}` : ''}`);
  const off = await page.evaluate((starts) => {
    const { ctx, player: p } = window.__game, res = { rides: 0, fell: 0, first: null };
    for (const [e, n, y] of starts) for (let k = 0; k < 8; k++) {
      p.spawn(e, -n, (k * Math.PI) / 4, y); p.speed = 5; ctx.mode = 'ride'; p.autopilot = { throttle: 0.8, steer: 0.15 * (k % 3 - 1) };
      res.rides++;
      let last = p.position.y;
      for (let t = 0; t < 200; t++) {
        ctx._update(1 / 60);
        const { x, y: h, z } = p.position;
        if (Math.abs(last - h) > 0.45) { res.fell++; res.first ??= [e, n, y, k, x, -z, last, h].map((v) => v.toFixed(1)); break; }
        last = h;
      }
    }
    return res;
  }, towers.flatMap((t) => t.starts));
  check('Nobody falls from a tower, or climbs through its parapets', !off.fell, `${off.fell} of ${off.rides} rides${off.first ? `: ${off.first}` : ''}`);
  check('No errors', !errors.length, errors.join('; ') || 'none');
} finally { await browser.close(); server.kill(); }
process.exit(failed ? 1 : 0);
