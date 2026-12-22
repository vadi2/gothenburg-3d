// Touch controls test: emulates a phone, uses real multi-touch events. Build first (npm run build).
// Usage: node tests/touch-controls.mjs [outDir]
import { spawn, execSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';

let pw;
try { pw = await import('playwright'); } catch {
  pw = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright');
}
const out = process.argv[2] || 'test-results';
mkdirSync(out, { recursive: true });
const PORT = 7000 + Math.floor(Math.random() * 1000); // this range has no ports Chromium refuses
const server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--port', String(PORT), '--strictPort', '--bypass-lock'], { stdio: 'pipe' });
await new Promise((r, j) => {
  server.stdout.on('data', (d) => String(d).includes(String(PORT)) && r());
  server.on('exit', (c) => j(new Error(`vite preview exited ${c}`)));
});
const browser = await pw.chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
let failed = 0;
const t0 = Date.now();
const check = (name, ok, detail = '') => { console.log(`${((Date.now() - t0) / 1000).toFixed(1).padStart(5)}s ${ok ? 'ok  ' : 'FAIL'} ${name} ${detail}`); if (!ok) failed++; };
const { defaultBrowserType, deviceScaleFactor, ...phone } = pw.devices['Pixel 7'];

async function open(query) {
  const context = await browser.newContext({ ...phone, deviceScaleFactor: 1 }); // 1: software GL is slow
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto(`http://localhost:${PORT}/${query}`);
  await page.waitForFunction(() => window.__game?.ready, null, { timeout: 180_000 });
  // Game time, not wall time or frames: rendering speed must not decide the outcome.
  await page.evaluate(() => { window.__t = 0; window.__game.ctx.onUpdate((dt) => { window.__t += dt; }); });
  const cdp = await context.newCDPSession(page);
  const { width: W, height: H } = page.viewportSize();
  return {
    page, errors, W, H, stick: [96, H - 156],
    touch: (type, ...pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y], id) => ({ x, y, id })) }),
    play: (s) => page.evaluate((d) => { const end = window.__t + d; return new Promise((r) => { const f = () => (window.__t < end ? requestAnimationFrame(f) : r()); f(); }); }, s),
    state: () => page.evaluate(() => {
      const { ctx, player: p } = window.__game, c = ctx.camera.position;
      return { mode: ctx.mode, speed: p.speed, heading: p.heading, auto: !!p.autopilot, cam: [c.x, c.y, c.z] };
    }),
    shot: (name) => page.screenshot({ path: `${out}/touch-${name}.png` }),
    box: async (sel) => { const b = await page.locator(sel).boundingBox(); return [b.x + b.width / 2, b.y + b.height / 2]; },
  };
}
// Input logic needs neither 24k buildings nor pretty pixels; software GL is what makes this test slow.
const LIGHT = 'only=roads,touch-controls';
const lowRes = (page) => page.evaluate(() => { const r = window.__game.ctx.renderer; r.shadowMap.enabled = false; r.setPixelRatio(0.25); });

async function flyChecks() {
  const { page, errors, W, H, touch, play, state } = await open(`?${LIGHT}`);
  await lowRes(page);
  const c = [W / 2, H / 2];
  let a = await state();
  await touch('touchStart', c); await touch('touchMove', [c[0], c[1] - 60]); await play(0.5);
  let b = await state();
  check('drag moves the fly camera', Math.hypot(b.cam[0] - a.cam[0], b.cam[2] - a.cam[2]) > 50);
  await touch('touchEnd'); await play(0.3);
  check('drag does not land', (await state()).mode === 'fly');

  a = await state();
  await touch('touchStart', [c[0] - 40, c[1]], [c[0] + 40, c[1]]);
  await touch('touchMove', [c[0] - 80, c[1]], [c[0] + 80, c[1]]);
  await touch('touchEnd'); await play(0.3);
  b = await state();
  check('pinch out zooms in 2x', Math.abs(b.cam[1] / a.cam[1] - 0.5) < 0.05, (b.cam[1] / a.cam[1]).toFixed(2));
  check('pinch does not land', b.mode === 'fly');

  await page.touchscreen.tap(...c); await play(2.6);
  check('tap lands on a bike', (await state()).mode === 'ride');
  check('no page errors (fly)', !errors.length, errors.join('; '));
}

async function rideChecks() {
  const { page, errors, W, H, stick: s, touch, play, state, box } = await open(`?ride&x=0&z=0&${LIGHT}`);
  await lowRes(page);
  await play(0.2);
  const sprint = await box('#touch .sprint');
  await touch('touchStart', s); await touch('touchMove', [s[0], s[1] - 28]); await play(3);
  let a = await state();
  check('half push holds about half pace', a.speed > 3 && a.speed < 5.5, a.speed.toFixed(1));
  await touch('touchMove', [s[0] - 40, s[1] - 40]); await play(0.6);
  let b = await state();
  check('stick left turns left', b.heading - a.heading > 0.1, (b.heading - a.heading).toFixed(2));
  await touch('touchEnd'); await play(0.2);
  check('release hands control back', !(await state()).auto);

  await touch('touchStart', s, sprint); await touch('touchMove', [s[0], s[1] - 60], sprint); await play(4);
  a = await state();
  check('sprint with two thumbs beats cruise speed', a.speed > 9, a.speed.toFixed(1));
  await touch('touchMove', [s[0], s[1] + 60], sprint); await play(2);
  check('pull back brakes', (await state()).speed <= 0);
  await touch('touchEnd'); await play(0.2);

  await page.evaluate(() => { window.__game.player.autopilot = { throttle: 0, steer: 0, robot: true }; });
  await touch('touchStart', s); await touch('touchMove', [s[0], s[1] - 60]); await play(0.3); await touch('touchEnd'); await play(0.2);
  check('leaves a test autopilot alone', await page.evaluate(() => window.__game.player.autopilot?.robot === true));

  await page.setViewportSize({ width: H, height: W }); await play(0.2);
  const fly = await box('#touch .fly');
  check('buttons fit in landscape', fly[1] - 22 >= 0, `fly button y=${fly[1]}`);
  await page.touchscreen.tap(...fly); await play(0.2);
  check('Fly button returns to fly mode', (await state()).mode === 'fly');
  check('no page errors (ride)', !errors.length, errors.join('; '));
}

/** Other features also draw on the screen: names of controls that overlap them (or each other). */
const overlaps = (page) => page.evaluate(() => {
  const shown = (sel) => [...document.querySelectorAll(sel)].filter((e) => e.getClientRects().length);
  const mine = shown('#touch button, #touch .stick, #touch .hint');
  const others = shown('body > canvas:not(#c), body > button, #hud > div, #credits-link').filter((e) => e.offsetHeight);
  const hit = (a, b) => { const p = a.getBoundingClientRect(), q = b.getBoundingClientRect(); return p.left < q.right - 1 && q.left < p.right - 1 && p.top < q.bottom - 1 && q.top < p.bottom - 1; };
  return mine.flatMap((a, i) => [...others, ...mine.slice(i + 1)].filter((b) => hit(a, b)).map((b) => `${a.className} x ${b.id || b.className || b.tagName}`)).join(', ');
});

/** The whole city with every feature: look at these screenshots. */
async function fullCity() {
  const { page, errors, W, H, stick: s, touch, play, state, shot, box } = await open('');
  await play(0.2); await shot('fly');
  let clash = await overlaps(page); check('nothing overlaps (fly)', !clash, clash);
  await page.evaluate(() => window.__game.land(0, 0)); await play(0.5);
  const sprint = await box('#touch .sprint');
  await touch('touchStart', s, sprint); await touch('touchMove', [s[0] + 15, s[1] - 50], sprint); await play(1);
  check('rides in the full city', (await state()).speed > 1);
  await shot('ride');
  await touch('touchEnd'); await play(0.2);
  clash = await overlaps(page); check('nothing overlaps (ride)', !clash, clash);
  await page.setViewportSize({ width: H, height: W }); await play(0.2); await shot('landscape');
  clash = await overlaps(page); check('nothing overlaps (landscape)', !clash, clash);
  check('no page errors (full city)', !errors.length, errors.join('; '));
}

for (const r of await Promise.allSettled([flyChecks(), rideChecks(), fullCity()])) {
  if (r.status === 'rejected') { console.error(r.reason); failed++; }
}
await browser.close();
server.kill();
process.exit(failed ? 1 : 0);
