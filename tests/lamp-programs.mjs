// When the lamps are lit, three.js wants another program for everything that light falls on. All of these are ready before that (src/features/sky-warm.js,
// src/core/warm-programs.js), also for what is only built or shown near the rider: otherwise the game stands still in the middle of a ride. And what takes
// no light at all keeps the program it has. Builds part of the city by day, waits until the lamps are prepared, makes it night and goes to a few places.
// Usage: node tests/lamp-programs.mjs. Build first (npm run build).
// run-all: 90 s, 3 GB
import { spawn, execSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { gameReady } from './lib/frames.mjs';

let failed = 0;
const check = (what, ok, more = '') => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${what} ${more}`); if (!ok) failed++; };
// The platforms wait for trees, masts and shelters (street-details): without those they come much later than in the game.
const ONLY = 'environment,terrain,buildings,roads,furniture,street-details,posts,trees,catenary,shops,trams,tram-platforms,highway-signs,highway-rails,ramp-islands,nordstan-inside,bridges';
const PLACES = { Avenyn: [545, 800], Haga: [-620, 966], Lindholmen: [-1500, -700], Nordstan: [150, -330] };

let pw;
try { pw = await import('playwright'); } catch { pw = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright'); }
const PORT = Number(process.env.TEST_PORT) || 7000 + Math.floor(Math.random() * 1000);
const server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--port', String(PORT), '--strictPort', '--bypass-lock'], { stdio: 'pipe' });
await new Promise((r, j) => { server.stdout.on('data', (d) => String(d).includes(String(PORT)) && r()); server.on('exit', (c) => j(new Error(`vite preview exited ${c}`))); });
const browser = await pw.chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
try {
  const page = await browser.newPage({ viewport: { width: 320, height: 240 } }), errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto(`http://localhost:${PORT}/?ride&x=0&z=0&only=${ONLY}&lang=en`, { waitUntil: 'commit' });
  await gameReady(page);
  // Programs are wanted here, not pictures: so nothing is really drawn from now on.
  await page.evaluate(() => { for (const n of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced']) WebGL2RenderingContext.prototype[n] = () => {}; });
  const still = await page.evaluate(() => { const { sky, stats } = window.__game.ctx; return { lamps: sky.lamps, running: sky.running, left: stats.lampPrograms }; });
  check('it is still day', still.lamps < 0.02 && still.running, JSON.stringify(still));
  await page.waitForFunction(() => { const n = window.__game.ctx.stats.lampPrograms; window.__most = Math.max(window.__most ?? 0, n ?? 0); return window.__most > 20 && n === 0; }, null, { timeout: 240_000, polling: 'raf' });
  const found = await page.evaluate(async (places) => {
    const { ctx } = window.__game, { programs } = ctx.renderer.info, sleep = (ms) => new Promise((r) => { setTimeout(r, ms); });
    const known = new Set(programs.map((p) => p.cacheKey)), before = known.size, again = [], other = [];
    const lamps = [];
    ctx.scene.traverse((o) => { if (o.isPointLight) lamps.push(o); });
    ctx.sky.setTime(21);
    for (const [place, [x, z]] of Object.entries(places)) {
      window.__game.land(x, z);
      for (let i = 0; i < 24; i++) {
        await sleep(250);
        for (const p of programs) {
          if (known.has(p.cacheKey)) continue;
          // Is there one that differs in nothing but the number of lamps?
          const parts = p.cacheKey.split(','), twin = parts.some((v, k) => v === String(lamps.length) && known.has(parts.with(k, '0').join()));
          known.add(p.cacheKey);
          (twin ? again : other).push(`${p.name || p.type} (${place})`);
        }
      }
    }
    return { before, again, other, lamps: lamps.length, lit: ctx.sky.lamps };
  }, PLACES);
  check('the lamps are lit now', found.lit > 0.5 && found.lamps > 0, `${found.lamps} real lights`);
  check('no program is built a second time because of them', !found.again.length, `${found.before} before; ${found.again.join(', ')}`);
  check('nor a new one for what is only near by', !found.other.some((n) => /from-above|gantry|nordstan|tram-|platform/.test(n)), found.other.join(', '));
  check('no errors', !errors.length, errors.join('\n'));
} finally {
  await browser.close();
  server.kill();
}
process.exit(failed ? 1 : 0);
