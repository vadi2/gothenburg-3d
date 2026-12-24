// Traffic keeps moving: at busy junctions nobody stands still for good because two drivers wait for each other. Watches five
// minutes of game time at each place and measures how long anybody stands, and counts who drives through whom. And nobody tips over
// where streets lie above, below or beside each other: every wheel keeps to its own street. Draws nothing.
// Build first (npm run build). Usage: node tests/queues.mjs [outDir]
import { spawn, execSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { hurry } from './lib/frames.mjs';

const PLACES = [['Redbergsplatsen', 1548, -808], ['Partihandelsgatan', 1368, -1256]];
const LONGEST = 120; // seconds; the longest red light is far shorter, a deadlock lasts until the rider leaves
const STACKED = { x: 246, z: -575 }, STEEP = 0.001; // ramps, a cutting and level crossings on one spot; before, 1 to 2% of the poses were steep
const CLASHES = 18; // pairs that overlap by more than 5 cm a side, both places together: 24 before oncoming cars kept apart, 6 to 11 since (three runs)
let failed = 0, clashes = 0;
const check = (name, ok, detail = '') => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name} ${detail}`); if (!ok) failed++; };

let pw;
try { pw = await import('playwright'); } catch {
  pw = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright');
}
const PORT = Number(process.env.TEST_PORT) || 7000 + Math.floor(Math.random() * 1000); // this range has no ports Chromium refuses
const server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--port', String(PORT), '--strictPort', '--bypass-lock'], { stdio: 'pipe' });
await new Promise((r, j) => {
  server.stdout.on('data', (d) => String(d).includes(String(PORT)) && r());
  server.on('exit', (c) => j(new Error(`vite preview exited ${c}`)));
});
let browser;
try {
  browser = await pw.chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: 320, height: 200 } }), errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.addInitScript(() => { window.requestAnimationFrame = () => 0; });
  await page.goto(`http://localhost:${PORT}/?ride&x=${PLACES[0][1]}&z=${PLACES[0][2]}`);
  await page.waitForFunction(() => window.__game?.ready, null, { timeout: 120_000, polling: 200 });
  await hurry(page, true);
  await page.evaluate(async () => {
    const { ctx } = window.__game;
    for (let i = 0; i < 6000 && !(ctx.traffic?.network && ctx.stats.parked !== undefined); i++) { ctx._update(0.05); await new Promise((q) => { setTimeout(q, 0); }); }
  });
  await hurry(page, false);
  for (const [name, x, z] of PLACES) {
    const r = await page.evaluate(async ({ x, z }) => {
      const { ctx, land } = window.__game;
      land(x, z);
      const pairs = new Map(), overlap = (a, b) => { // two boxes: is there a line between them?
        for (const o of [a, b]) for (const h of [o.heading, o.heading + Math.PI / 2]) {
          const ux = Math.sin(h), uz = Math.cos(h);
          const reach = (v) => (v.type.length / 2 - 0.05) * Math.abs(Math.sin(v.heading) * ux + Math.cos(v.heading) * uz) + (v.type.width / 2 - 0.05) * Math.abs(Math.cos(v.heading) * ux - Math.sin(v.heading) * uz);
          if (Math.abs((a.x - b.x) * ux + (a.z - b.z) * uz) > reach(a) + reach(b)) return false;
        }
        return true;
      };
      let clashes = 0;
      let longest = 0, at = '', all = 0, standing = 0;
      for (let i = 0; i < 6000; i++) {
        ctx._update(0.05);
        if (i % 25 === 0) await new Promise((q) => { setTimeout(q, 0); });
        if (i % 5) continue;
        const near = ctx.traffic.vehicles.filter((v) => v.heading !== null);
        for (let a = 0; a < near.length; a++) for (let b = a + 1; b < near.length; b++) {
          const v = near[a], o = near[b];
          if (Math.abs(v.x - o.x) > 14 || Math.abs(v.z - o.z) > 14 || Math.abs(v.y - o.y) > 2 || !overlap(v, o)) continue;
          if (!pairs.has(v)) pairs.set(v, new Set());
          if (!pairs.get(v).has(o) && !pairs.get(o)?.has(v)) { pairs.get(v).add(o); clashes++; }
        }
        if (i % 20) continue;
        for (const v of ctx.traffic.vehicles) {
          all++;
          if (v.stuck > 25) standing++;
          if (v.stuck > longest) { longest = v.stuck; at = `${v.type.name} at ${Math.round(v.x)} ${Math.round(v.z)}`; }
        }
      }
      return { clashes, longest, at, standing: (100 * standing) / all, vehicles: Math.round(all / 300), errors: window.__game.errors };
    }, { x, z });
    check(`nobody stands still for good at ${name}`, r.longest < LONGEST && r.vehicles > 50,
      `longest ${Math.round(r.longest)} s (${r.at}), at most ${LONGEST}; ${r.standing.toFixed(1)}% of ${r.vehicles} vehicles stood for more than 25 s`);
    clashes += r.clashes;
    errors.push(...r.errors);
  }
  check('vehicles do not drive through each other', clashes <= CLASHES, `${clashes} pairs, at most ${CLASHES}`);
  const poses = await page.evaluate(async ({ x, z }) => {
    const { ctx, land } = window.__game;
    land(x, z);
    let all = 0, steep = 0, at = '';
    for (let i = 0; i < 2400; i++) {
      ctx._update(0.05);
      if (i % 25 === 0) await new Promise((q) => { setTimeout(q, 0); });
      for (const v of ctx.traffic.vehicles) {
        if (Math.hypot(v.x - x, v.z - z) > 250) continue;
        all++;
        if (Math.max(Math.abs(v.pitch), Math.abs(v.tilt)) > 0.26) { steep++; at = `${v.type.name} at ${Math.round(v.x)} ${Math.round(v.z)}`; }
      }
    }
    return { all, steep, at };
  }, STACKED);
  check('vehicles stay level by Hisingsbron', poses.all > 20_000 && poses.steep < poses.all * STEEP, `${poses.steep} of ${poses.all} poses steeper than 15° ${poses.at}`);
  check('no errors', !errors.length, errors.join('\n'));
} catch (e) { console.error(e); failed++; }
await browser?.close();
server.kill();
process.exit(failed ? 1 : 0);
