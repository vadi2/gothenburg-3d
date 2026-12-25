// Looking around while riding: mouse, touch, keys and gamepad turn the view, not the bike. Build first (npm run build).
// Usage: node tests/look-around.mjs [outDir]
// run-all: 37 s
import { spawn, execSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { startUndrawn } from './lib/frames.mjs';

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
try {
  const errors = [];
  /** A page on a bike in an empty city, on its way at an even pace. */
  async function ride(options) {
    const context = await browser.newContext(options), page = await context.newPage();
    page.on('pageerror', (e) => errors.push(String(e)));
    await page.addInitScript(() => {
      const pad = { connected: true, mapping: 'standard', axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })) };
      navigator.getGamepads = () => [pad];
      window.__stick = (x, y) => { pad.axes = [0, 0, x, y]; };
    });
    await startUndrawn(page);
    await page.goto(`http://localhost:${PORT}/?t=19.25&only=roads,gamepad,look-around,touch-controls&ride`);
    await page.waitForFunction(() => window.__game?.ready, null, { timeout: 180_000 });
    await page.evaluate(() => {
      const { ctx } = window.__game;
      window.__t = 0; ctx.onUpdate((dt) => { window.__t += dt; }); // game time: rendering speed must not decide the outcome
    });
    const play = (s) => page.evaluate((d) => { const end = window.__t + d; return new Promise((r) => { const f = () => (window.__t < end ? requestAnimationFrame(f) : r()); f(); }); }, s);
    const throttle = (v) => page.evaluate((k) => { window.__game.player.autopilot = k ? { throttle: k, steer: 0 } : null; }, v);
    /** Degrees the view points to the left of the way ahead and down, and whether the rider is in the picture. */
    const view = () => page.evaluate(() => {
      const { ctx, player: p } = window.__game, c = ctx.camera, d = c.getWorldDirection(new ctx.THREE.Vector3());
      c.updateMatrixWorld();
      const a = Math.atan2(d.x, d.z) - p.heading, r = p.position.clone(); r.y += 1.5; r.project(c);
      return { left: Math.atan2(Math.sin(a), Math.cos(a)) * 57.3, down: -Math.asin(d.y) * 57.3, heading: p.heading, rider: Math.abs(r.x) < 1 && Math.abs(r.y) < 1 && r.z < 1 };
    });
    const start = async () => { await page.evaluate(() => { const p = window.__game.player; p.spawnOnRoad(0, 0, p.heading); }); await play(0.2); };
    return { page, play, throttle, view, start, context };
  }
  const deg = (v) => `${v.left.toFixed(0)}° left, ${v.down.toFixed(0)}° down`;

  const m = await ride({ viewport: { width: 900, height: 500 } });
  const drag = async (dx, dy, keep = false) => {
    await m.page.mouse.move(450, 250); await m.page.mouse.down();
    await m.page.mouse.move(450 + dx, 250 + dy, { steps: 6 });
    if (!keep) await m.page.mouse.up();
    await m.play(0.5);
  };
  await m.start();
  const ahead = await m.view();
  check('looks ahead to begin with', Math.abs(ahead.left) < 8 && ahead.rider, deg(ahead));
  await drag(250, 0);
  let v = await m.view();
  check('dragging right shows what is to the left', v.left - ahead.left > 45 && v.rider, deg(v));
  check('the bike keeps its course', v.heading === ahead.heading);
  await m.play(4);
  let w = await m.view();
  check('standing still, the view stays', Math.abs(w.left - v.left) < 3, deg(w));
  await m.throttle(0.4); await m.play(6);
  v = await m.view();
  check('riding on, it goes back', Math.abs(v.left) < 10, deg(v));
  await drag(-350, 0, true); await m.play(3);
  v = await m.view();
  check('but not while the button is down', v.left < -60 && v.rider, deg(v));
  await m.page.mouse.up(); await m.throttle(0); await m.start();
  await drag(0, 120); v = await m.view();
  check('dragging down looks up', ahead.down - v.down > 8, deg(v));
  await m.start(); await drag(0, -120); v = await m.view();
  check('dragging up looks down on the rider', v.down - ahead.down > 8 && v.rider, deg(v));
  await m.start(); v = await m.view();
  check('a new start looks ahead again', Math.abs(v.left) < 8, deg(v));

  await m.page.keyboard.down('KeyQ'); await m.play(0.6); await m.page.keyboard.up('KeyQ'); await m.play(0.2);
  v = await m.view(); check('Q looks left', v.left > 40, deg(v));
  await m.start();
  await m.page.keyboard.down('KeyE'); await m.play(0.6); await m.page.keyboard.up('KeyE'); await m.play(0.2);
  v = await m.view(); check('E looks right', v.left < -40, deg(v));

  await m.start();
  await m.page.evaluate(() => { dispatchEvent(new Event('gamepadconnected')); window.__stick(1, 0); }); await m.play(0.5);
  await m.page.evaluate(() => window.__stick(0, 0)); await m.play(0.2);
  v = await m.view(); check('the right stick looks right', v.left < -40, deg(v));
  await m.start(); await m.page.evaluate(() => window.__stick(0, -1)); await m.play(0.5);
  await m.page.evaluate(() => window.__stick(0, 0)); await m.play(0.2);
  v = await m.view(); check('the right stick up looks up', ahead.down - v.down > 8, deg(v));
  await m.context.close();

  // Two thumbs: the left one steers, the right one looks around.
  const t = await ride({ viewport: { width: 390, height: 780 }, hasTouch: true, isMobile: true });
  const cdp = await t.context.newCDPSession(t.page);
  const touch = (type, ...points) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: points.map(([id, x, y]) => ({ id, x, y })) });
  await t.start();
  const hint = () => t.page.evaluate(() => { const e = document.querySelector('#touch .around'); return e.getClientRects().length > 0 && e.style.opacity !== '0'; });
  const before = await t.view();
  await touch('touchStart', [1, 100, 600]); await touch('touchMove', [1, 100, 540]);
  await t.play(0.3);
  check('a hint tells you about it', await hint());
  await touch('touchStart', [1, 100, 540], [2, 280, 300]);
  for (let x = 290; x <= 370; x += 10) await touch('touchMove', [1, 100, 540], [2, x, 300]);
  await t.play(1);
  v = await t.view();
  const going = await t.page.evaluate(() => window.__game.player.speed);
  check('the right thumb looks around', v.left - before.left > 25 && v.rider, deg(v));
  check('the hint goes once you know', !(await hint()));
  check('while the left one rides on', going > 2, `${going.toFixed(1)} m/s`);
  await touch('touchEnd', [2, 370, 300]); await touch('touchEnd');
  await t.start();
  await touch('touchStart', [1, 60, 600]);
  for (let x = 70; x <= 120; x += 10) await touch('touchMove', [1, x, 560]);
  await t.play(0.3);
  const look = await t.page.evaluate(() => window.__game.player.look.yaw);
  check('the steering thumb does not look around', look === 0, look.toFixed(2));
  await touch('touchEnd');
  check('no page errors', !errors.length, errors.join('; '));
} catch (e) { check('test ran', false, e.message); }
await browser.close();
server.kill();
process.exit(failed ? 1 : 0);
