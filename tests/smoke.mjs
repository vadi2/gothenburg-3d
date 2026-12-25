// Smoke test: build must already exist (npm run build). Starts `vite preview`, loads the game in
// headless Chromium, checks it boots without feature errors, rides at least 10 m, and saves screenshots.
// Usage: node tests/smoke.mjs [outDir]
// run-all: 148 s, 5.4 GB
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
import { drawOnce, paceFrames, screenshot, startUndrawn } from './lib/frames.mjs';

// Prefer a project-local playwright; fall back to the globally installed one (cloud sessions have it).
let pw;
try { pw = await import('playwright'); } catch {
  pw = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright');
}
const { chromium } = pw;

const out = process.argv[2] || 'test-results';
mkdirSync(out, { recursive: true });
const RIDE = 10; // metres it must get
const PORT = Number(process.env.TEST_PORT) || 7000 + Math.floor(Math.random() * 1000); // this range has no ports Chromium refuses
const server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--port', String(PORT), '--strictPort', '--bypass-lock'], { stdio: 'pipe' });
await new Promise((r, j) => {
  server.stdout.on('data', (d) => String(d).includes(String(PORT)) && r());
  server.stderr.on('data', (d) => process.stderr.write(d));
  server.on('exit', (c) => j(new Error(`vite preview exited ${c}`)));
});
let exit = 0;
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  const consoleErrors = [];
  page.on('console', (m) => m.type() === 'error' && consoleErrors.push(m.text()));
  page.on('pageerror', (e) => consoleErrors.push(String(e)));
  await paceFrames(page);
  // The game runs all the time, but only the frames for the pictures are drawn: one can take 25 s on a busy machine
  // without a graphics card, and in the few seconds of a ride the bike then moves only once.
  await startUndrawn(page);
  const shot = async (name) => { const drawn = await drawOnce(page); await screenshot(page, { path: `${out}/${name}.png` }); return drawn; };
  const t0 = Date.now();
  await page.goto(`http://localhost:${PORT}/?ride&x=0&z=0`);
  await page.waitForFunction(() => window.__game?.ready, null, { timeout: 400_000 });
  const info = await page.evaluate(() => ({ timings: window.__game.ctx.timings, stats: window.__game.ctx.stats, errors: window.__game.errors }));
  info.wallClockReadyMs = Date.now() - t0;
  await page.waitForTimeout(1500);
  await shot('ride-start');
  await page.evaluate(() => { window.__game.player.autopilot = { throttle: 1, steer: 0 }; });
  await page.waitForTimeout(4000);
  await page.waitForFunction((m) => window.__game.player.distance > m, RIDE, { timeout: 60_000 }); // a slow machine needs longer
  info.ride = await shot('ride-after');
  info.after = await page.evaluate(() => { const p = window.__game.player; return { distance: p.distance, bumps: p.bumps, x: p.position.x, z: p.position.z }; });
  // Fly-over view.
  await page.keyboard.press('KeyF');
  await page.waitForTimeout(800);
  await shot('fly');
  info.errors = await page.evaluate(() => window.__game.errors);
  info.consoleErrors = consoleErrors;
  console.log(JSON.stringify(info, null, 1));
  if (info.errors.length || consoleErrors.length) exit = 1;
} catch (e) { console.error(e); exit = 1; }
await browser.close();
server.kill();
process.exit(exit);
