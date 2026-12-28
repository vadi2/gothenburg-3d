// Keyboard test: plain keys belong to the game, browser shortcuts stay with the browser. Build first.
// Usage: node tests/keyboard.mjs
// Runs in Chromium and checks preventDefault, which is what keeps Firefox's type-to-find bar closed.
// run-all: 55 s
import { spawn, execSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { gameReady } from './lib/frames.mjs';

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
const browser = await pw.chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
let failed = 0;
const check = (name, ok, detail = '') => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name} ${detail}`); if (!ok) failed++; };
try {
  const page = await browser.newPage({ viewport: { width: 640, height: 360 } });
  await page.goto(`http://localhost:${PORT}/?ride&x=0&z=0&t=19.25&only=roads,audio,minimap`, { waitUntil: 'commit' });
  await gameReady(page);
  // Sends a key to whatever has focus; true if the game kept it from the browser.
  const taken = (code, key, mods = {}, times = 1) => page.evaluate(([c, k, m, n]) => {
    const opts = { code: c, key: k, bubbles: true, cancelable: true, ...m };
    const el = document.activeElement || document.body;
    let kept;
    for (let i = 0; i < n; i++) {
      kept = !el.dispatchEvent(new KeyboardEvent('keydown', opts));
      el.dispatchEvent(new KeyboardEvent('keyup', opts));
    }
    return kept;
  }, [code, key, mods, times]);
  const mode = () => page.evaluate(() => window.__game.ctx.mode);

  for (const [code, key] of [['KeyW', 'w'], ['KeyR', 'r'], ['KeyV', 'v'], ['KeyN', 'n'], ['KeyX', 'x'], ['Quote', "'"], ['Slash', '/'], ['Space', ' '], ['ArrowUp', 'ArrowUp']]) {
    check(`${code} belongs to the game`, await taken(code, key));
  }
  for (const mod of ['ctrlKey', 'metaKey']) check(`${mod}+F stays with the browser`, !(await taken('KeyF', 'f', { [mod]: true })));
  check('Tab stays with the browser', !(await taken('Tab', 'Tab')));
  check('shortcuts do not leave the bike', (await mode()) === 'ride', await mode());
  check('M belongs to the game', await taken('KeyM', 'm'));
  const mapOpen = () => page.evaluate(() => window.__game.ctx.minimap.full.open);
  check('M opens the map', await mapOpen());
  await page.evaluate(() => { const { audio } = window.__game.ctx; audio.setVolume(audio.volume); }); // from here there is sound; what the keys above asked for may not have begun yet
  await page.waitForFunction(() => window.__game.ctx.audio.on, null, { timeout: 60_000 });
  await taken('KeyV', 'v');
  check('V switches the sound, also with the map open', !(await page.evaluate(() => window.__game.ctx.audio.on)) && await mapOpen());
  for (const [code, key] of [['KeyG', 'g'], ['Quote', "'"], ['Digit0', '0']]) check(`${code} belongs to the game with the map open`, await taken(code, key));
  check('ctrl+F stays with the browser with the map open', !(await taken('KeyF', 'f', { ctrlKey: true })));
  await taken('Escape', 'Escape');
  check('Esc closes the map, and no more than that', !(await mapOpen()) && (await mode()) === 'ride', await mode());
  await taken('KeyM', ',');
  check('on a French keyboard the comma, where others have M, opens nothing', !(await mapOpen()));
  await taken('Semicolon', 'm');
  check('and its M opens the map', await mapOpen());
  await page.evaluate(() => document.getElementById('contact').showPopover());
  await page.keyboard.press('Escape');
  check('Esc closes the note with the address first, and the map stays', !(await page.locator('#contact').isVisible()) && await mapOpen());
  await taken('Escape', 'Escape');
  check('F belongs to the game', await taken('KeyF', 'f'));
  check('F takes off', (await mode()) === 'fly', await mode());

  const fly = () => page.evaluate(() => { const { target, dist, yaw } = window.__game.ctx.fly; return { x: target.x, z: target.z, dist, yaw }; });
  const volume = () => page.evaluate(() => window.__game.ctx.audio.volume);
  await page.evaluate(() => { window.__game.ctx.fly.still = true; }); // no idle drift
  const high = await fly(), loud = await volume();
  await taken('Equal', '+');
  check('+ zooms in while flying', (await fly()).dist < high.dist * 0.95);
  await taken('Minus', '-');
  check('- zooms out again, and the volume stays', Math.abs((await fly()).dist - high.dist) < 1 && (await volume()) === loud);
  const frames = (n) => page.evaluate((left) => new Promise((done) => { window.__game.ctx.onUpdate(() => { if (--left === 0) done(); }); }), n); // a slow machine may draw none in 700 ms
  const held = async (code) => { const a = await fly(); await page.keyboard.down(code); await page.waitForTimeout(700); await frames(10); await page.keyboard.up(code); const b = await fly(); return { moved: Math.hypot(b.x - a.x, b.z - a.z), turned: Math.abs(b.yaw - a.yaw) }; };
  const arrow = await held('ArrowRight'), turn = await held('KeyE');
  check('the right arrow moves like D', arrow.moved > 5 && arrow.turned < 0.01, JSON.stringify(arrow));
  check('E turns', turn.turned > 0.05 && turn.moved < 0.01, JSON.stringify(turn));
  await taken('KeyF', 'f', { repeat: true });
  check('F held down does not land again', (await mode()) === 'fly', await mode());
  // The second F comes while the landing is being prepared: it must not take off again (which sets the height to 300 m).
  // Both in one call: between two calls a busy machine finishes a short landing, and then F rightly takes off.
  const impatient = async () => { await taken('KeyF', 'f', {}, 2); return (await fly()).dist; };
  await taken('Equal', '+');
  check('F lands, and an impatient second F does nothing', (await impatient()) !== 300);
  for (const next of ['landing', 'ride']) await page.waitForFunction((m) => window.__game.ctx.mode === m, next, { timeout: 60_000 });
  check('on the bike after the flight down', (await mode()) === 'ride');
  await page.emulateMedia({ reducedMotion: 'reduce' }); // lands without a flight
  await taken('Escape', 'Escape');
  check('Esc takes off too', (await mode()) === 'fly', await mode());
  await taken('Equal', '+');
  await impatient();
  await page.waitForFunction(() => !window.__game.ctx.loading.active, null, { timeout: 60_000 });
  check('the same without a flight', (await mode()) === 'ride', await mode());

  const shown = () => page.evaluate(() => [...document.querySelectorAll('#hud-help li')].map((li) => [...li.querySelectorAll('kbd')].map((k) => k.textContent).join(' ') + ': ' + li.lastChild.textContent));
  await frames(3); // the list takes over a new mode in the next frame, and a landing without a flight is over sooner
  await taken('KeyH', 'h');
  const riding = await shown();
  check('the list shows the keys while riding', ['M: Map', 'V: Sound', 'F Esc: Fly over the city', 'T: Weather'].every((k) => riding.includes(k)), riding.join(', '));
  const note = page.locator('#contact');
  await page.click('#contact-link');
  check('a click on Contact shows the address', await note.isVisible() && /^mailto:.+@/.test(await note.locator('a').getAttribute('href')));
  await page.keyboard.press('Escape');
  check('Esc closes that note, and no more than that', !(await note.isVisible()) && (await mode()) === 'ride', await mode());
  await page.keyboard.press('Space');
  check('and Space brakes again, it does not open it', !(await note.isVisible()));
  await page.focus('#contact-link'); await page.keyboard.press('Enter'); await page.keyboard.press('Tab');
  check('with keys one gets from the button to the address', await note.locator('a').evaluate((a) => a === document.activeElement));
  await page.keyboard.press('Escape'); await page.evaluate(() => document.activeElement.blur());
  await taken('KeyF', 'f');
  await page.waitForFunction(() => /Scroll/.test(document.getElementById('hud-help').textContent), null, { timeout: 20_000 });
  const flying = await shown();
  await page.evaluate(() => document.getElementById('help-toggle').focus());
  await taken('Enter', 'Enter');
  check('Enter on a focused button does not land', (await mode()) === 'fly', await mode());
  await page.evaluate(() => document.activeElement.blur());
  check('and while flying', ['M: Map', 'V: Sound', 'F: Land in the middle', 'Scroll + -: Zoom'].every((k) => flying.includes(k)) && !riding.some((k) => /zoom/i.test(k)), flying.join(', '));

  await page.evaluate(() => { const b = document.createElement('button'); document.body.append(b); b.focus(); });
  check('Space still presses a focused button', !(await taken('Space', ' ')));
  await page.evaluate(() => { const i = document.createElement('input'); document.body.append(i); i.focus(); });
  check('typing in a field works', !(await taken('KeyW', 'w')));
} catch (e) { check('test ran', false, e.message); }
await browser.close(); server.kill();
console.log(failed ? `${failed} FAILED` : 'keyboard ok');
process.exit(failed ? 1 : 0);
