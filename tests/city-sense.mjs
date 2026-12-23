// Does the city make sense? Looks for nonsense all over the map: houses on streets and in the water, houses inside each other,
// lamps in walls, shopfronts that face a wall or hang in the air. Prints every find with its place (open it with ?ride&x=..&z=..).
// It fails when there are more finds of a kind than LIMITS allows. When you have fixed some, lower the limit; never raise one.
// The first half needs the data only, the second loads the game once and draws nothing: some 15 seconds together.
// Build first (npm run build). Usage: node tests/city-sense.mjs [outDir]. Writes city-sense.json with all places.
import { spawn, execSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { isShip } from '../src/landmarks/ships.js';
import { isOpen, middle, openCity, readLayer, share, STREETS } from './lib/sense.mjs';

const LIMITS = {
  'building on a street': 7, 'hut on a bridge': 0, 'home on a railway': 9, 'building in the water': 13, 'buildings overlap': 7,
  'street ends in nothing': 1, 'landmark without its building': 0,
  'lamp inside a building': 0, 'bench inside a building': 0, 'bike inside a building': 0, 'bench in the water': 15,
  'lamp on a street': 0, 'tree on a street': 4, 'stop on a street': 0, 'mast on a street': 164, // masts: most stand between the tracks
  'shop facing a wall': 0, 'shop floating or buried': 0, 'shop door on a carriageway': 134, // narrow streets without a pavement
};
const finds = {}, found = (kind, x, z, what = '') => (finds[kind] ??= []).push([Math.round(x), Math.round(z), what].filter((v) => v !== '').join(' '));
for (const kind of Object.keys(LIMITS)) finds[kind] = [];

// ---------- The data, with today's street widths
const { segments } = readLayer('roads');
const buildings = readLayer('buildings').buildings.filter((b) => !isShip(b));
const city = openCity({ buildings, segments, water: readLayer('water').water });
const street = (e) => e.s.t === 'road' && STREETS.has(e.s.c) && !e.s.br;
const track = (e) => e.s.t === 'rail' && !e.s.br && !(e.s.lv < 0);
for (const h of city.all) {
  if (isOpen(h.b)) continue;
  const points = city.pointsIn(h), at = middle(h.rings[0]), what = `${h.b.n ?? h.b.c ?? 'building'} ${Math.round(h.area)} m2`;
  const gate = city.passages.get(h.b)?.runs.length; // a street through a house, with a gateway
  const on = (test) => share(points, (x, z) => city.linesAt(x, z).some(test));
  if (!gate && on(street) > 0.15) found('building on a street', ...at, what);
  if (h.area < 60 && on((e) => STREETS.has(e.s.c) && e.s.br) > 0.15) found('hut on a bridge', ...at, what);
  if (['detached', 'semidetached_house', 'apartments', 'residential', 'house', 'terrace'].includes(h.b.c) && on(track) > 0.15) found('home on a railway', ...at, what);
  if (share(points, (x, z) => !!city.wetAt(x, z)) > 0.5 && !(h.b.h > 500)) found('building in the water', ...at, what);
  if (!h.b.mh && share(points, (x, z) => city.buildingsAt(x, z).some((o) => o.i < h.i && !isOpen(o.b) && !o.b.mh && Math.abs(o.b.h - h.b.h) < 60)) > 0.3) found('buildings overlap', ...at, what);
}
// Larger streets do not simply stop: every end meets another street, or the edge of the map.
const ends = new Map(), key = (x, y) => `${Math.round(x / 10)},${Math.round(y / 10)}`, [west, south, east, north] = readLayer('meta').extent_m;
for (const s of segments) if (s.t === 'road') for (let i = 0; i < s.p.length; i += 2) { const k = key(s.p[i], s.p[i + 1]); ends.set(k, (ends.get(k) ?? 0) + 1); }
for (const s of segments) {
  if (s.t !== 'road' || !['motorway', 'trunk', 'primary', 'secondary', 'tertiary'].includes(s.c)) continue;
  for (const i of [0, s.p.length - 2]) {
    const x = s.p[i] / 10, y = s.p[i + 1] / 10;
    if (ends.get(key(s.p[i], s.p[i + 1])) < 2 && x > west + 5 && x < east - 5 && y > south + 5 && y < north - 5
      && city.linesAt(x, -y, 1).filter((e) => e.s !== s && e.s.t === 'road').length === 0) found('street ends in nothing', x, -y, `${s.n ?? s.c}`);
  }
}

// ---------- The city as the game furnishes it
let pw;
try { pw = await import('playwright'); } catch {
  pw = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright');
}
const out = process.argv[2] || 'test-results';
mkdirSync(out, { recursive: true });
const PORT = Number(process.env.TEST_PORT) || 7000 + Math.floor(Math.random() * 1000);
const server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--port', String(PORT), '--strictPort'], { stdio: 'pipe' });
let browser, exit = 0;
try {
  await new Promise((r, j) => {
    server.stdout.on('data', (d) => String(d).includes(String(PORT)) && r());
    server.stderr.on('data', (d) => process.stderr.write(d));
    server.on('exit', (c) => j(new Error(`vite preview exited ${c}`)));
  });
  browser = await pw.chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: 320, height: 180 } });
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
    const lost = /no building at (-?[\d.]+),(-?[\d.]+)/.exec(m.text());
    if (lost) found('landmark without its building', +lost[1], +lost[2], m.text().slice(0, 40));
  });
  await page.addInitScript(() => { window.requestAnimationFrame = () => 0; });
  await page.goto(`http://localhost:${PORT}/?ride&x=0&z=0`);
  await page.waitForFunction(() => window.__game?.ready, null, { timeout: 120_000, polling: 200 });
  const r = await page.evaluate(async (names) => {
    const { ctx, errors } = window.__game, streets = new Set(names), list = [];
    // Furniture and shops are placed after boot, bit by bit: go on until nothing new arrives.
    let steps = 0;
    for (let quiet = 0, seen = 0; quiet < 40 && steps < 6000; steps++) {
      ctx._update(0.05);
      const n = ctx.posts.length + !!ctx.shops + !!ctx.trees;
      if (n !== seen || !ctx.shops || !ctx.trees || !ctx.lampHeads) { seen = n; quiet = 0; } else quiet++;
      if (steps % 5 === 0) await new Promise((q) => { setTimeout(q, 0); });
    }
    const isStreet = (s) => streets.has(s.cls) && !s.bridge;
    const onStreet = (x, z, inset) => { const q = ctx.nearestRoad(x, z, 8, isStreet); return !!q && q.dist < q.seg.width / 2 - inset; };
    /** What a point is well inside of: not merely touching a wall. */
    const inside = (x, z, r) => {
      let hit = null;
      for (const [a, b] of [[0, 0], [r, 0], [-r, 0], [0, r], [0, -r]]) { const c = ctx.blockedAt(x + a, z + b); if (!c) return null; hit ??= c.kind; }
      return hit;
    };
    const kinds = {};
    for (const { kind, items, onDeck } of ctx.posts) {
      kinds[kind] = items.length;
      if (onDeck) continue; // on a viaduct, above the streets this looks at
      for (const { x, z } of items) {
        const hit = inside(x, z, 0.3);
        if (hit === 'building') list.push([`${kind} inside a building`, x, z]);
        else if (hit === 'water') list.push([`${kind} in the water`, x, z]);
        if (onStreet(x, z, 0.4)) list.push([`${kind} on a street`, x, z]);
      }
    }
    for (const s of ctx.shops) {
      const at = (d) => [s.x + s.nx * d, s.z + s.nz * d], up = s.y - ctx.heightAt(...at(0.6));
      if (inside(...at(1), 0.1) || inside(...at(1.8), 0.1)) list.push(['shop facing a wall', s.x, s.z, s.type]);
      if (up > 1 || up < -0.6) list.push(['shop floating or buried', s.x, s.z, `${up.toFixed(1)} m`]);
      if (onStreet(...at(0.3), 0.4)) list.push(['shop door on a carriageway', s.x, s.z, s.type]);
    }
    return { list, kinds, shops: ctx.shops.length, steps, errors };
  }, [...STREETS]);
  for (const f of r.list) found(...f);
  console.log(`Looked at ${city.all.length} buildings, ${r.shops} shops and`, JSON.stringify(r.kinds));
  for (const k of ['lamp', 'bench', 'tree', 'bin', 'mast', 'sign', 'bike']) if (!r.kinds[k]) errors.push(`no ${k} was placed, so none was checked`);
  if (!r.shops) errors.push('no shops were checked');

  for (const [kind, places] of Object.entries(finds).sort((a, b) => b[1].length - a[1].length)) {
    const limit = LIMITS[kind] ?? 0, bad = places.length > limit;
    if (bad) exit = 1;
    console.log(`${bad ? 'FAIL' : 'ok  '} ${kind}: ${places.length} (limit ${limit})${places.length < limit ? ' - lower the limit' : ''}`);
    for (const p of places.slice(0, bad ? 40 : 8)) console.log(`       ${p}`);
  }
  for (const e of [...errors, ...r.errors]) { console.log('FAIL', e); exit = 1; }
  writeFileSync(`${out}/city-sense.json`, JSON.stringify(finds, null, 1));
} catch (e) { console.error(e); exit = 1; }
await browser?.close();
server.kill();
process.exit(exit);
