// Gamepad test: feeds a fake standard-layout pad to the game. Build first (npm run build).
// Usage: node tests/gamepad.mjs [outDir]
// run-all: 36 s
import { spawn, execSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { drawing, gameReady, startUndrawn } from './lib/frames.mjs';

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
  const page = await browser.newPage({ viewport: { width: 640, height: 360 } });
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.addInitScript(() => {
    const pad = { connected: true, mapping: 'standard', axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })) };
    window.__rumbles = 0; pad.vibrationActuator = { playEffect: async () => { window.__rumbles++; } };
    navigator.getGamepads = () => [null, pad];
    window.__pad = (buttons = {}, axes = [0, 0, 0, 0]) => {
      pad.axes = axes; pad.connected = true;
      pad.buttons.forEach((b, i) => { b.value = buttons[i] ?? 0; b.pressed = b.value > 0.1; });
    };
    window.__unplug = () => { pad.connected = false; };
  });
  await startUndrawn(page); // input logic needs no pixels: draw only for the screenshots
  await page.goto(`http://localhost:${PORT}/?t=19.25&only=roads,gamepad,audio`, { waitUntil: 'commit' });
  await gameReady(page);
  await page.evaluate(() => {
    const { ctx } = window.__game;
    window.__t = 0; ctx.onUpdate((dt) => { window.__t += dt; }); // game time: rendering speed must not decide the outcome
    ctx.renderer.shadowMap.enabled = false;
  });
  const play = (s) => page.evaluate((d) => { const end = window.__t + d; return new Promise((r) => { const f = () => (window.__t < end ? requestAnimationFrame(f) : r()); f(); }); }, s);
  const pad = async (buttons, axes, s = 0.3) => { await page.evaluate(([b, a]) => window.__pad(b, a), [buttons, axes]); await play(s); };
  const state = () => page.evaluate(() => {
    const { ctx, player: p } = window.__game, c = ctx.camera.position, help = document.getElementById('hud-help');
    return { mode: ctx.mode, speed: p.speed, heading: p.heading, auto: !!p.autopilot, cam: [c.x, c.y, c.z], pad: /Left stick/.test(help.textContent), help: /Shift|Scroll/.test(help.textContent), shown: help.classList.contains('shown') };
  });
  const moved = (a, b) => Math.hypot(b.cam[0] - a.cam[0], b.cam[2] - a.cam[2]);

  let a = await state();
  check('keyboard help without a pad', a.help && !a.pad);
  await page.evaluate(() => dispatchEvent(new Event('gamepadconnected')));
  await pad({}, [0.1, -0.1, 0, 0]);
  check('a drifting stick is ignored', !(await state()).pad);

  a = await state(); await pad({}, [0, -1, 0, 0], 0.6); let b = await state();
  check('left stick flies', moved(a, b) > 50, moved(a, b).toFixed(0));
  check('pad help replaces keyboard help', b.pad && !b.help && b.shown);
  await drawing(page, true); await play(0.5);
  await page.screenshot({ path: `${out}/gamepad-fly.png` });
  await drawing(page, false);
  await pad({}); a = await state(); await pad({ 7: 1 }, undefined, 0.5); b = await state();
  check('right trigger zooms in', b.cam[1] < a.cam[1] * 0.75, (b.cam[1] / a.cam[1]).toFixed(2));
  await pad({}); await pad({ 0: 1 }, undefined, 0.1); await pad({}, undefined, 3);
  check('A lands', (await state()).mode === 'ride', (await state()).mode);

  await pad({ 7: 0.5 }, undefined, 4); a = await state();
  check('half trigger is half pace', Math.abs(a.speed - 4.25) < 0.4, a.speed.toFixed(2));
  await pad({ 7: 0.5 }, [-1, 0, 0, 0], 0.6); b = await state();
  check('stick left turns left', b.heading - a.heading > 0.2, (b.heading - a.heading).toFixed(2));
  await pad({ 0: 1 }, undefined, 4); a = await state();
  check('A sprints', a.speed > 11, a.speed.toFixed(1));
  await pad({ 6: 1 }, undefined, 2); a = await state();
  check('left trigger brakes', a.speed <= 0, a.speed.toFixed(1));
  await pad({}); check('idle pad hands control back', !(await state()).auto);
  const shown = [];
  for (let i = 0; i < 3; i++) { shown.push((await state()).shown); await pad({ 8: 1 }, undefined, 0.2); await pad({}); }
  check('View shows and hides the list', shown[0] !== shown[1] && shown[1] !== shown[2], shown.join(' '));

  await page.keyboard.down('KeyW'); await play(1); a = await state(); await page.keyboard.up('KeyW');
  check('keyboard still works, with its own help', a.speed > 2 && a.help && !a.pad, a.speed.toFixed(1));

  // The clue hunt listens to these three keys; its own test is clue-hunt.mjs.
  await page.evaluate(() => { window.__keys = []; addEventListener('keydown', (e) => window.__keys.push(e.code)); });
  for (const button of [4, 11, 9]) { await pad({ [button]: 1 }, undefined, 0.1); await pad({}, undefined, 0.1); }
  const keys = await page.evaluate(() => window.__keys.join(' '));
  check('LB, the right stick pressed and Menu: this is it, a hint, the album', keys === 'KeyX KeyI KeyJ', keys);

  // A large picture over the city (public/updates/viewer.js) is a dialog.
  const dialog = (open) => page.evaluate((on) => { if (on) document.body.append(Object.assign(document.createElement('dialog'), { id: 'over' })); const d = document.getElementById('over'); if (on) d.showModal(); else { d.close(); d.remove(); } }, open);
  await pad({ 7: 1 }, undefined, 2);
  await dialog(true); await pad({ 7: 1 }, [-1, 0, 0, 0]); a = await state(); await pad({ 3: 1, 7: 1 }, [-1, 0, 0, 0], 1); b = await state();
  check('behind a dialog it neither rides, turns nor takes off', !b.auto && b.speed < a.speed && b.heading === a.heading && b.mode === 'ride', JSON.stringify([a, b]));
  // The controller's way through a dialog: past a disabled button, press with A, close with B.
  await page.evaluate(() => {
    const d = document.getElementById('over');
    d.innerHTML = '<button id="b1">1</button><button id="b2" disabled>2</button><button id="b3">3</button>';
    d.querySelector('#b3').onclick = () => { d.dataset.pressed = '3'; };
    d.querySelector('#b1').focus();
  });
  const over = () => page.evaluate(() => { const d = document.getElementById('over'); return [document.activeElement?.id, d.dataset.pressed ?? '', d.open]; });
  await pad({}); await pad({ 15: 1 }, undefined, 0.1); let at = await over();
  check('d-pad right goes past a disabled button', at[0] === 'b3', at.join());
  await pad({}, undefined, 0.1); await pad({ 0: 1 }, undefined, 0.1); at = await over();
  check('A presses the button', at[1] === '3', at.join());
  await pad({}, undefined, 0.1); await pad({ 1: 1 }, undefined, 0.1); at = await over();
  check('B closes the dialog, and still rides', !at[2] && (await state()).mode === 'ride', at.join());
  await page.evaluate(() => document.getElementById('over').showModal());
  await pad({ 3: 1, 7: 1 });
  await dialog(false); await pad({ 3: 1, 7: 1 }); b = await state();
  check('then it rides on, and a button held since then does nothing', b.auto && b.mode === 'ride', b.mode);

  await pad({ 7: 1 }, undefined, 0.5);
  await page.evaluate(() => { const { ctx } = window.__game; ctx.blockedAt = () => ({ kind: 'building' }); }); await play(0.2);
  check('hitting a wall rumbles', (await page.evaluate(() => window.__rumbles)) === 1);

  await page.evaluate(() => window.__unplug()); await play(0.2); a = await state();
  check('unplugging lets go', !a.auto && a.help && !a.pad);
  await page.evaluate(() => { window.__pad({}); dispatchEvent(new Event('gamepadconnected')); }); await play(0.1);
  await page.evaluate(() => { window.__game.player.autopilot = { throttle: 0, robot: true }; }); await pad({ 7: 1 });
  check('leaves a test autopilot alone', await page.evaluate(() => window.__game.player.autopilot?.robot === true));
  await pad({}); await pad({ 3: 1 }, undefined, 0.2); a = await state();
  check('Y flies again', a.mode === 'fly');
  await drawing(page, true); await play(0.2);
  await page.screenshot({ path: `${out}/gamepad.png` });
  check('no page errors', !errors.length, errors.join(' '));
} catch (e) { console.error(e); failed++; }
await browser.close();
server.kill();
process.exit(failed ? 1 : 0);
