// Touch controls test: emulates a phone, uses real multi-touch events. Build first (npm run build).
// Usage: node tests/touch-controls.mjs [outDir]
// run-all: 40 s, 3 GB
import { spawn, execSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { featuresFor } from './lib/features.mjs';
import { drawOnce, gameReady, paceFrames, screenshot, startUndrawn } from './lib/frames.mjs';

let pw;
try { pw = await import('playwright'); } catch {
  pw = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright');
}
const out = process.argv[2] || 'test-results';
mkdirSync(out, { recursive: true });
const PORT = Number(process.env.TEST_PORT) || 7000 + Math.floor(Math.random() * 1000); // this range has no ports Chromium refuses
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
  await paceFrames(page);
  await startUndrawn(page);
  await page.goto(`http://localhost:${PORT}/${query}`, { waitUntil: 'commit' });
  await gameReady(page);
  // Game time, not wall time or frames: rendering speed must not decide the outcome.
  await page.evaluate(() => { window.__t = 0; window.__game.ctx.onUpdate((dt) => { window.__t += dt; }); });
  const cdp = await context.newCDPSession(page);
  const { width: W, height: H } = page.viewportSize();
  return {
    page, errors, W, H, cdp, stick: [96, H - 156],
    touch: (type, ...pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y], id) => ({ x, y, id })) }),
    play: (s) => page.evaluate((d) => { const end = window.__t + d; return new Promise((r) => { const f = () => (window.__t < end ? requestAnimationFrame(f) : r()); f(); }); }, s),
    state: () => page.evaluate(() => {
      const { ctx, player: p } = window.__game, c = ctx.camera.position;
      return { mode: ctx.mode, speed: p.speed, heading: p.heading, auto: !!p.autopilot, cam: [c.x, c.y, c.z] };
    }),
    shot: (name) => screenshot(page, { path: `${out}/touch-${name}.png` }),
    box: async (sel) => { const b = await page.locator(sel).boundingBox(); return [b.x + b.width / 2, b.y + b.height / 2]; },
  };
}
// Input logic needs neither 24k buildings nor pixels, and drawing in software is what makes this test slow.
// Everything else in the game loop runs as usual. fullScreen() below does draw its pictures.
const LIGHT = 't=19.25&only=roads,touch-controls,map-gestures';

async function flyChecks() {
  const { page, errors, W, H, cdp, touch, play, state } = await open(`?${LIGHT}`);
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
  await play(0.3); a = await state();
  check('pinch does not fling the map', Math.hypot(b.cam[0] - a.cam[0], b.cam[2] - a.cam[2]) < 1);

  // The ground must stay under the fingers.
  const at = (x, y) => page.evaluate(([px, py]) => {
    const { ctx } = window.__game, { THREE, camera, fly } = ctx, ray = new THREE.Raycaster();
    camera.updateMatrixWorld();
    ray.setFromCamera(new THREE.Vector2((px / innerWidth) * 2 - 1, 1 - (py / innerHeight) * 2), camera);
    const g = ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), -fly.target.y), new THREE.Vector3());
    return [g.x, g.z, fly.yaw, fly.dist];
  }, [x, y]);
  const far = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
  let g = await at(c[0] - 60, c[1] + 90);
  await touch('touchStart', [c[0] - 60, c[1] + 90]);
  for (let i = 1; i <= 8; i++) await touch('touchMove', [c[0] - 60 + i * 14, c[1] + 90 - i * 25]);
  await play(0.2);
  let h = await at(c[0] + 52, c[1] - 110);
  check('dragged ground stays under the finger', far(g, h) < h[3] * 0.02, `${far(g, h).toFixed(1)} m off at ${h[3].toFixed(0)} m height`);
  await touch('touchEnd'); await play(0.5);
  check('a finger that stopped does not fling the map', far(await at(c[0] + 52, c[1] - 110), h) < h[3] * 0.02);

  g = await at(...c);
  const pair = (deg, r = 70) => [0, Math.PI].map((o) => [c[0] + Math.cos((deg * Math.PI) / 180 + o) * r, c[1] + Math.sin((deg * Math.PI) / 180 + o) * r]);
  await touch('touchStart', ...pair(0));
  for (let d = 10; d <= 60; d += 10) await touch('touchMove', ...pair(d));
  await play(0.2);
  h = await at(...c);
  check('twist turns the map with the fingers', Math.abs(h[2] - g[2] - Math.PI / 3) < 0.02, `${((h[2] - g[2]) * 57.3).toFixed(0)}° for 60°`);
  check('twist turns around the fingers', far(g, h) < h[3] * 0.03, `${far(g, h).toFixed(1)} m off`);
  await touch('touchEnd'); await play(0.2);
  check('no idle drift after moving the map', Math.abs((await at(...c))[2] - h[2]) < 0.001);

  // Flicks depend on finger speed, so stamp the events ourselves: 20 px every 16 ms, then a rest before lifting or not.
  const flick = async (rest) => {
    g = await at(...c);
    const t = Date.now() / 1000, send = (type, i, y) => cdp.send('Input.dispatchTouchEvent', { type, timestamp: t + i * 0.016, touchPoints: y === null ? [] : [{ x: c[0], y }] });
    await send('touchStart', 0, c[1]);
    for (let i = 1; i <= 6; i++) await send('touchMove', i, c[1] + i * 20);
    await send('touchEnd', 7 + rest, null); await play(1);
    return far(await at(c[0], c[1] + 120), g) / h[3];
  };
  const flung = await flick(0), rested = await flick(20);
  check('a flick glides on, a rested finger does not', flung > 0.1 && rested < 0.02, `${flung.toFixed(2)} and ${rested.toFixed(2)} of the height`);

  await page.touchscreen.tap(...c);
  await page.waitForFunction(() => { const { ctx } = window.__game; return !ctx.loading.active && ctx.mode !== 'fly'; }, null, { timeout: 60_000 }).catch(() => {}); // first the place is built
  await play(2.6); // then the flight down
  check('tap lands on a bike', (await state()).mode === 'ride');
  check('no page errors (fly)', !errors.length, errors.join('; '));
}

async function rideChecks() {
  const { page, errors, W, H, stick: s, touch, play, state, box } = await open(`?ride&x=0&z=0&${LIGHT}`);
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
  const mine = shown('#touch button, #touch .stick, #touch .hint, #touch .around, #ai-label');
  const others = shown('body > canvas:not(#c), body > button, #hud > div, #hud-menu, #sky-ui .sun i, #sky-ui .sun b, #credits-link, #updates-link, #contact-link').filter((e) => e.offsetHeight);
  const hit = (a, b) => { const p = a.getBoundingClientRect(), q = b.getBoundingClientRect(); return p.left < q.right - 1 && q.left < p.right - 1 && p.top < q.bottom - 1 && q.top < p.bottom - 1; };
  return mine.flatMap((a, i) => [...others, ...mine.slice(i + 1)].filter((b) => hit(a, b)).map((b) => `${a.className} x ${b.id || b.className || b.tagName}`)).join(', ');
});

// What puts something on the screen beside the city itself, by its own file. Without houses, trees and people the screen is the same, and there ten times as soon.
const SCREEN = featuresFor((name, code) => /from '\.\.\/ui\/|document\.(body|head|getElementById|querySelector)\b/.test(code));
check('finds the features with something on the screen', SCREEN.split(',').length > 6 && SCREEN.includes('live-card'), SCREEN);

/** Every feature that has something on the screen: look at these screenshots. */
async function fullScreen() {
  const { page, errors, W, H, stick: s, touch, play, state, shot, box } = await open(`?t=19.25&only=roads,terrain,look-around,map-gestures,${SCREEN}`);
  const picture = async (name) => { await drawOnce(page); await shot(name); };
  await play(1.5); await picture('fly');
  let clash = await overlaps(page); check('nothing overlaps (fly)', !clash, clash);
  await page.evaluate(() => window.__game.land(0, 0)); await play(0.5);
  const sprint = await box('#touch .sprint');
  await touch('touchStart', s, sprint); await touch('touchMove', [s[0] + 15, s[1] - 50], sprint); await play(1);
  check('rides with everything on the screen', (await state()).speed > 1);
  await picture('ride');
  await touch('touchEnd'); await play(0.2);
  clash = await overlaps(page); check('nothing overlaps (ride)', !clash, clash);
  await page.setViewportSize({ width: H, height: W }); await play(0.2); await picture('landscape');
  clash = await overlaps(page); check('nothing overlaps (landscape)', !clash, clash);
  // Turned to the evening sun: there the clock once stood under the thumbs.
  await page.evaluate(() => { const { ctx, player: p } = window.__game, s = ctx.sky.sunDir; p.spawn(p.position.x, p.position.z, Math.atan2(s.x, s.z)); });
  await play(1.5);
  const under = await page.evaluate(() => ['.fly', '.street', '.sprint', '.stick'].filter((sel) => {
    const r = document.querySelector(`#touch ${sel}`).getBoundingClientRect();
    return document.elementFromPoint((r.left + r.right) / 2, (r.top + r.bottom) / 2)?.closest('#sky-ui');
  }).join(' '));
  clash = await overlaps(page); check('nothing overlaps (landscape, towards the sun)', !clash && !under, `${clash} ${under}`);
  check('no page errors (everything on the screen)', !errors.length, errors.join('; '));
}

for (const r of await Promise.allSettled([flyChecks(), rideChecks(), fullScreen()])) {
  if (r.status === 'rejected') { console.error(r.reason); failed++; }
}
await browser.close();
server.kill();
process.exit(failed ? 1 : 0);
