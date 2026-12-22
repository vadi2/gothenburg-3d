// Smoke test: build must already exist (npm run build). Starts `vite preview`, loads the game in
// headless Chromium, checks it boots without feature errors, rides a few seconds, and saves screenshots.
// Usage: node tests/smoke.mjs [outDir]
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';

// Prefer a project-local playwright; fall back to the globally installed one (cloud sessions have it).
let pw;
try { pw = await import('playwright'); } catch {
  pw = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright');
}
const { chromium } = pw;

const out = process.argv[2] || 'test-results';
mkdirSync(out, { recursive: true });
const PORT = 4173 + Math.floor(Math.random() * 1000);
const server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--port', String(PORT), '--strictPort'], { stdio: 'pipe' });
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
  const t0 = Date.now();
  await page.goto(`http://localhost:${PORT}/?ride&x=0&z=0`);
  await page.waitForFunction(() => window.__game?.ready, null, { timeout: 180_000 });
  const info = await page.evaluate(() => ({ timings: window.__game.ctx.timings, stats: window.__game.ctx.stats, errors: window.__game.errors }));
  info.wallClockReadyMs = Date.now() - t0;
  await page.waitForTimeout(1500);
  await page.screenshot({ path: `${out}/ride-start.png` });
  await page.evaluate(() => { window.__game.player.autopilot = { throttle: 1, steer: 0 }; });
  // FPS probe: frames actually rendered while riding.
  const probe = () => page.evaluate(() => { const { render } = window.__game.ctx.renderer.info; return { t: performance.now(), frame: render.frame, calls: render.calls, triangles: render.triangles }; });
  const f0 = await probe();
  await page.waitForTimeout(4000);
  const f1 = await probe();
  info.ride = { fps: +(((f1.frame - f0.frame) * 1000) / (f1.t - f0.t)).toFixed(2), drawCalls: f1.calls, triangles: f1.triangles };
  info.after = await page.evaluate(() => { const p = window.__game.player; return { distance: p.distance, bumps: p.bumps, x: p.position.x, z: p.position.z }; });
  await page.screenshot({ path: `${out}/ride-after.png` });
  // Fly-over view.
  await page.keyboard.press('KeyF');
  await page.waitForTimeout(800);
  await page.screenshot({ path: `${out}/fly.png` });
  info.consoleErrors = consoleErrors;
  console.log(JSON.stringify(info, null, 1));
  if (info.errors.length || consoleErrors.length) exit = 1;
} catch (e) { console.error(e); exit = 1; }
await browser.close();
server.kill();
process.exit(exit);
