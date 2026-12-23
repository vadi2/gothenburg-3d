// City-wide ride test: guards what single-feature tests miss, i.e. features that break each other.
// Lands the real bike at hundreds of fixed-seed places all over the map and steps the game without drawing,
// so it is quick and does not depend on rendering speed. It fails when
//   errors  - a feature or the page reported an error
//   spawn   - a landing spot is inside a building, water or another obstacle
//   trapped - the bike cannot get 3 m away, neither forwards nor after turning round
//   ground  - the ground under a ride is not a number, or jumps like a cliff
//   roads   - too many rideable streets run through an obstacle
//   mesh    - a mesh has broken (NaN or infinite) coordinates
//   baked   - the bridges the build worked out were not used, as something changed the streets or water before (0.5 s slower)
// Build first (npm run build). Usage: node tests/city.mjs [outDir]. Writes city-report.json.
import { spawn, execSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const RIDES = 200;             // landings
const SAMPLES = 6000;          // points tried for the street check
const MAX_STEP = 0.5;          // metres of climb between two 0.05 s steps (at most 0.43 m of riding)
const MAX_BLOCKED = 0.01;      // share of street points inside an obstacle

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
  const pageErrors = [];
  page.on('pageerror', (e) => pageErrors.push(String(e)));
  page.on('console', (m) => m.type() === 'error' && pageErrors.push(m.text()));
  // The test steps the game itself: no frames are drawn.
  await page.addInitScript(() => { window.requestAnimationFrame = () => 0; });
  await page.goto(`http://localhost:${PORT}/?ride&x=0&z=0`);
  await page.waitForFunction(() => window.__game?.ready, null, { timeout: 120_000, polling: 200 });

  const r = await page.evaluate(({ RIDES, SAMPLES, MAX_STEP }) => {
    const { ctx, player, land, errors } = window.__game;
    let seed = 20260101;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const at = () => [Math.round(player.position.x), Math.round(player.position.z)];
    const DT = 0.05, HALF = 3000;

    // Rides.
    const spawn = [], trapped = [], ground = [], stepMs = [];
    let rides = 0, steepest = 0;
    const ride = (seconds) => { // returns the distance reached from the start
      const { x, z } = player.position;
      let y = ctx.heightAt(x, z), far = 0;
      player.autopilot = { throttle: 1, steer: 0 };
      for (let i = 0; i < seconds / DT; i++) {
        const t = performance.now();
        ctx._update(DT);
        stepMs.push(performance.now() - t);
        const p = player.position, h = ctx.heightAt(p.x, p.z), climb = Math.abs(h - y);
        if (!Number.isFinite(p.x + p.y + p.z + h)) { ground.push([...at(), 'NaN']); return Infinity; }
        steepest = Math.max(steepest, climb);
        if (climb > MAX_STEP) { ground.push([...at(), +climb.toFixed(2)]); return Infinity; }
        y = h;
        far = Math.max(far, Math.hypot(p.x - x, p.z - z));
      }
      return far;
    };
    for (let i = 0; i < RIDES * 20 && rides < RIDES; i++) {
      const x = (rnd() - 0.5) * 2 * HALF, z = (rnd() - 0.5) * 2 * HALF;
      if (!ctx.nearestRoad(x, z, 60)) continue; // open water, fields
      rides++;
      land(x, z);
      const start = at(), hit = ctx.blockedAt(player.position.x, player.position.z);
      if (hit) { spawn.push([...start, hit.kind]); continue; }
      if (ride(2) >= 3) continue;
      land(x, z);
      player.heading += Math.PI;
      if (ride(2) < 3) trapped.push([...start, ctx.nearestRoad(x, z, 60).seg.cls]);
    }

    // Streets that run through an obstacle. Moving things (trams) are not a fault.
    const kinds = {}, blockedAt = [];
    let streets = 0, blocked = 0;
    const isStreet = (s) => !['motorway', 'trunk', 'steps', 'footway', 'path', 'service', 'unknown'].includes(s.cls) && s.level === 0;
    for (let i = 0; i < SAMPLES; i++) {
      const p = ctx.nearestRoad((rnd() - 0.5) * 2 * HALF, (rnd() - 0.5) * 2 * HALF, 40, isStreet);
      if (!p) continue;
      streets++;
      const c = ctx.blockedAt(p.x, p.z);
      if (!c || c.kind === 'tram') continue;
      blocked++;
      kinds[c.kind] = (kinds[c.kind] || 0) + 1;
      if (blockedAt.length < 10) blockedAt.push([Math.round(p.x), Math.round(p.z), c.kind, p.seg.name || p.seg.cls]);
    }

    // Broken geometry. Thousands of tiles share their arrays: read each one once.
    const mesh = [], checked = new Map();
    const isBroken = (a) => {
      if (!(a instanceof Float32Array)) return false;
      if (!checked.has(a)) {
        let sum = 0; // stays 0 unless a value is NaN or infinite
        for (let i = 0; i < a.length; i++) sum += a[i] - a[i];
        checked.set(a, sum !== 0);
      }
      return checked.get(a);
    };
    ctx.scene.traverse((o) => {
      if (isBroken(o.geometry?.attributes.position?.array) || isBroken(o.instanceMatrix?.array)) mesh.push(o.name || o.parent?.name || o.type);
    });
    stepMs.sort((a, b) => a - b);
    return {
      errors, rides, spawn, trapped, ground, steepest: +steepest.toFixed(2),
      streets, blockedShare: +(blocked / streets).toFixed(4), kinds, blockedAt, arrays: checked.size, mesh,
      updateMs: { median: +stepMs[stepMs.length >> 1].toFixed(2), p99: +stepMs[Math.floor(stepMs.length * 0.99)].toFixed(2) },
      readyMs: ctx.timings.ready, bridgesBaked: ctx.stats.bridgesBaked,
    };
  }, { RIDES, SAMPLES, MAX_STEP });

  const failures = {
    errors: r.errors.length + pageErrors.length > 0,
    rides: r.rides < RIDES,
    spawn: r.spawn.length > 0,
    trapped: r.trapped.length > 0,
    ground: r.ground.length > 0,
    roads: !(r.blockedShare <= MAX_BLOCKED),
    mesh: r.mesh.length > 0,
    baked: !r.bridgesBaked,
  };
  const report = { failed: Object.keys(failures).filter((k) => failures[k]), pageErrors, ...r };
  writeFileSync(`${out}/city-report.json`, JSON.stringify(report, null, 1));
  console.log(JSON.stringify(report, null, 1));
  if (report.failed.length) { console.error(`FAIL: ${report.failed.join(', ')} ([x, z, what] lists above; open ?ride&x=..&z=.. to look)`); exit = 1; }
} catch (e) { console.error(e); exit = 1; }
await browser?.close();
server.kill();
process.exit(exit);
