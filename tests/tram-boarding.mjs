// People get on and off the trams: goes to one stop after another where a tram has just come in, and steps the game itself,
// without drawing.
// Fails if nobody gets on, nobody gets off, a tram is held at a stop for too long, somebody is left standing on the way,
// no pair gets on together, a passenger ends up outside the tram or in a place that is taken, or two share a place on a platform.
// Build first (npm run build). Usage: node tests/tram-boarding.mjs [outDir]. Writes tram-boarding-report.json.
import { spawn, execSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const START = [-770, 771];            // Järntorget
const VISITS = 10, SECONDS = 35;      // stops to go to, and how long to watch each
const LONGEST = 34;                   // s a tram may stand at a stop
const LOST = 60;                   // s after which somebody on the way to or from a tram counts as lost

let pw;
try { pw = await import('playwright'); } catch {
  pw = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright');
}
const out = process.argv[2] || 'test-results';
mkdirSync(out, { recursive: true });
const PORT = Number(process.env.TEST_PORT) || 8100 + Math.floor(Math.random() * 900);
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
  const errors = [], places = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.addInitScript(() => { window.requestAnimationFrame = () => 0; }); // no frames are drawn
  await page.goto(`http://localhost:${PORT}/?ride&x=${START[0]}&z=${START[1]}&t=17`);
  await page.waitForFunction(() => window.__game?.ready, null, { timeout: 120_000, polling: 200 });
  for (let i = 0; i < VISITS; i++) {
    places.push(await page.evaluate(async ({ SECONDS, LONGEST, LOST }) => {
      const { ctx, land } = window.__game, rest = () => new Promise((r) => setTimeout(r));
      for (let i = 0; i < 9000 && !(ctx.platforms && ctx.crowd?.stops.length); i++) { ctx._update(1 / 30); if (i % 10 === 0) await rest(); }
      let at = null;
      const seen = (window.seen ||= []);
      for (let i = 0; i < 6000 && !at; i++) {
        ctx._update(0.05);
        if (i % 20 === 0) await rest();
        for (const t of ctx.trams.list) {
          if (t.state !== 'dwell' || t.dwell < 11 || seen.some(([x, z]) => Math.hypot(x - t.x, z - t.z) < 60)) continue;
          at = ctx.platforms.map(({ kerb }) => kerb[kerb.length >> 1]).find((k) => Math.hypot(k.x - t.x, k.z - t.z) < 8);
          if (at) break;
        }
      }
      if (!at) return { name: 'no tram', stops: 0, on: 0, pairs: 0, set: 0, off: 0, longest: 0, wrong: [] };
      seen.push([at.x, at.z]);
      land(at.x + at.rx * 5, at.z + at.rz * 5);
      const { crowd } = ctx, { add, remove, part } = crowd, wrong = new Set(), parted = [], ways = new Map(), stays = new Map();
      let on = 0, off = 0, pairs = 0, stops = 0, longest = 0;
      crowd.add = (g) => { off++; return add(g); };
      crowd.remove = (g) => { on++; remove(g); };
      crowd.part = (g) => { const two = part.call(crowd, g); parted.push(two); return two; };
      const visits = new Set();
      for (let i = 0; i < SECONDS * 20; i++) {
        ctx._update(0.05);
        if (i % 20 === 0) await rest();
        for (const t of ctx.trams.list) {
          stays.set(t, t.state === 'dwell' ? (stays.get(t) || 0) + 0.05 : 0);
          longest = Math.max(longest, stays.get(t));
          if (t.visit && !visits.has(t.visit)) { visits.add(t.visit); stops++; }
          if (!t.riders || i % 10) continue;
          for (const r of t.riders) if (!(Math.abs(r.x) < 1.31 && Math.abs(r.z) < 5)) wrong.add(`passenger at ${r.x}, ${r.z} of module ${r.module} in tram ${t.id}`);
          const seats = t.riders.filter((r) => !r.leaves).map((r) => r.spot);
          if (new Set(seats).size < seats.length) wrong.add(`two passengers in one place in tram ${t.id}`);
        }
        const led = crowd.groups.filter((g) => g.mode === 'led');
        for (const g of ways.keys()) if (!led.includes(g)) ways.delete(g);
        for (const g of led) {
          ways.set(g, (ways.get(g) || 0) + 0.05);
          if (ways.get(g) > LOST) wrong.add(`somebody still on the way after ${LOST} s, near ${Math.round(g.x)}, ${Math.round(g.z)}`);
        }
      }
      for (const { taken } of crowd.stops) for (const [k, p] of taken.entries()) for (const q of taken.slice(0, k)) if (Math.hypot(p.x - q.x, p.z - q.z) < 1) wrong.add('two people in one place on a platform');
      if (longest > LONGEST) wrong.add(`a tram stood still for ${longest.toFixed(1)} s`);
      Object.assign(crowd, { add, remove, part });
      for (const two of parted) if (two.every((g) => !crowd.groups.includes(g))) pairs++;
      return { name: `${Math.round(at.x)}, ${Math.round(at.z)}`, stops, on, pairs, set: parted.length, off, longest: +longest.toFixed(1), wrong: [...wrong] };
    }, { SECONDS, LONGEST, LOST }));
  }
  writeFileSync(`${out}/tram-boarding-report.json`, JSON.stringify({ places, errors }, null, 1));
  for (const p of places) console.log(`${p.name}: ${p.stops} trams stopped, ${p.on} people got on (${p.pairs} of ${p.set} pairs), ${p.off} got off, longest stop ${p.longest} s`);
  const sum = (key) => places.reduce((a, p) => a + p[key], 0), faults = [...errors, ...places.flatMap((p) => p.wrong.map((w) => `${p.name}: ${w}`))];
  if (sum('on') < 8) faults.push(`only ${sum('on')} people got on`);
  if (sum('off') < 8) faults.push(`only ${sum('off')} people got off`);
  if (sum('set') && !sum('pairs')) faults.push(`${sum('set')} pairs went to a tram, none got on together`);
  if (faults.length) { console.error(faults.join('\n')); exit = 1; }
} catch (e) { console.error(e); exit = 1; } finally {
  await browser?.close();
  server.kill();
}
process.exit(exit);
