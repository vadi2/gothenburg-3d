// Keyboard test: plain keys belong to the game, browser shortcuts stay with the browser. Build first.
// Usage: node tests/keyboard.mjs
// Runs in Chromium and checks preventDefault, which is what keeps Firefox's type-to-find bar closed.
import { spawn, execSync } from 'node:child_process';
import { createRequire } from 'node:module';

let pw;
try { pw = await import('playwright'); } catch {
  pw = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright');
}
const PORT = Number(process.env.TEST_PORT) || 7000 + Math.floor(Math.random() * 1000); // this range has no ports Chromium refuses
const server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--port', String(PORT), '--strictPort'], { stdio: 'pipe' });
await new Promise((r, j) => {
  server.stdout.on('data', (d) => String(d).includes(String(PORT)) && r());
  server.on('exit', (c) => j(new Error(`vite preview exited ${c}`)));
});
const browser = await pw.chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
let failed = 0;
const check = (name, ok, detail = '') => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name} ${detail}`); if (!ok) failed++; };
try {
  const page = await browser.newPage({ viewport: { width: 640, height: 360 } });
  await page.goto(`http://localhost:${PORT}/?ride&x=0&z=0&t=19.25&only=roads,audio,minimap`);
  await page.waitForFunction(() => window.__game?.ready, null, { timeout: 180_000 });
  // Sends a key to whatever has focus; true if the game kept it from the browser.
  const taken = (code, key, mods = {}) => page.evaluate(([c, k, m]) => {
    const opts = { code: c, key: k, bubbles: true, cancelable: true, ...m };
    const el = document.activeElement || document.body;
    const kept = !el.dispatchEvent(new KeyboardEvent('keydown', opts));
    el.dispatchEvent(new KeyboardEvent('keyup', opts));
    return kept;
  }, [code, key, mods]);
  const mode = () => page.evaluate(() => window.__game.ctx.mode);

  for (const [code, key] of [['KeyW', 'w'], ['KeyR', 'r'], ['KeyM', 'm'], ['KeyN', 'n'], ['KeyX', 'x'], ['Quote', "'"], ['Slash', '/'], ['Space', ' '], ['ArrowUp', 'ArrowUp']]) {
    check(`${code} belongs to the game`, await taken(code, key));
  }
  for (const mod of ['ctrlKey', 'metaKey']) check(`${mod}+F stays with the browser`, !(await taken('KeyF', 'f', { [mod]: true })));
  check('Tab stays with the browser', !(await taken('Tab', 'Tab')));
  check('shortcuts do not leave the bike', (await mode()) === 'ride', await mode());
  check('K belongs to the game', await taken('KeyK', 'k'));
  const mapOpen = () => page.evaluate(() => window.__game.ctx.minimap.full.open);
  check('K opens the map', await mapOpen());
  for (const [code, key] of [['KeyG', 'g'], ['Quote', "'"], ['Digit0', '0']]) check(`${code} belongs to the game with the map open`, await taken(code, key));
  check('ctrl+F stays with the browser with the map open', !(await taken('KeyF', 'f', { ctrlKey: true })));
  await taken('Escape', 'Escape');
  check('Esc closes the map', !(await mapOpen()));
  check('F belongs to the game', await taken('KeyF', 'f'));
  check('F takes off', (await mode()) === 'fly', await mode());

  await page.evaluate(() => { const b = document.createElement('button'); document.body.append(b); b.focus(); });
  check('Space still presses a focused button', !(await taken('Space', ' ')));
  await page.evaluate(() => { const i = document.createElement('input'); document.body.append(i); i.focus(); });
  check('typing in a field works', !(await taken('KeyW', 'w')));
} catch (e) { check('test ran', false, e.message); }
await browser.close(); server.kill();
console.log(failed ? `${failed} FAILED` : 'keyboard ok');
process.exit(failed ? 1 : 0);
