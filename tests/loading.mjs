// The loading screen (src/core/loading.js, src/ui/loading-screen.js): it goes when all of the city is there, and not before; nothing
// arrives afterwards. A file that never comes does not stop the game, and a missing city says so. Build first (npm run build).
// Usage: node tests/loading.mjs [outDir]
import { spawn, execSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { paceFrames, startUndrawn } from './lib/frames.mjs';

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
const check = (name, ok, detail = '') => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name} ${detail}`); if (!ok) failed++; };
const WATCH = 20; // s after the screen has gone

async function open(query, before) {
  const page = await (await browser.newContext({ viewport: { width: 480, height: 270 } })).newPage(), errors = [], requests = [], said = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => said.push(m.text()));
  page.on('request', (r) => { if (r.url().startsWith('http')) requests.push(new URL(r.url()).pathname); });
  await paceFrames(page);
  await startUndrawn(page);
  await before?.(page);
  await page.goto(`http://localhost:${PORT}/${query}`);
  return { page, errors, requests, said };
}
const isReady = (page) => page.waitForFunction(() => window.__game?.ready, null, { timeout: 400_000 });
const shown = (page) => page.evaluate(() => getComputedStyle(document.getElementById('loading')).opacity !== '0' && !document.getElementById('loading').classList.contains('done'));

// ---------- The whole city, with its clock running.
{
  const { page, errors, requests } = await open('', (p) => p.addInitScript(() => {
    window.__bar = [];
    addEventListener('DOMContentLoaded', () => {
      const track = document.querySelector('#loading .bar');
      new MutationObserver(() => window.__bar.push(Number(track.getAttribute('aria-valuenow')))).observe(track, { attributes: true });
    });
  }));
  await page.waitForFunction(() => window.__bar.at(-1) > 25, null, { timeout: 120_000 });
  await page.screenshot({ path: `${out}/loading.png` });
  check('the screen is up while the city is built', await shown(page) && !(await page.evaluate(() => window.__game.ready)));
  await isReady(page);
  const bar = await page.evaluate(() => window.__bar);
  check('the bar never goes back and gets to the end', bar.every((v, i) => !i || v >= bar[i - 1]) && bar.at(-1) === 100, [...new Set(bar)].join(' '));
  check('and moves in small steps', Math.max(...bar.map((v, i) => v - (bar[i - 1] ?? 0))) <= 20, String(Math.max(...bar.map((v, i) => v - (bar[i - 1] ?? 0)))));
  const asked = requests.length;
  const after = await page.evaluate(async (seconds) => {
    const { ctx } = window.__game, { scene, spare } = ctx, known = new Set(), late = new Map(), built = { ms: 0 }, frames = [];
    const look = (fn) => scene.traverse((o) => { if (o.isMesh && !known.has(o)) { known.add(o); fn(o); } });
    look(() => {});
    ctx.spare = (step, weight) => { const t = performance.now(), done = spare(step, weight); built.ms += performance.now() - t; return done; };
    const update = ctx._update;
    ctx._update = (dt) => { const t = performance.now(); update(dt); frames.push(performance.now() - t); };
    for (let s = 0; s < seconds; s++) {
      await new Promise((r) => { setTimeout(r, 1000); });
      look((o) => { const n = o.name || o.parent?.name || o.material?.name || 'a mesh without a name'; late.set(n, (late.get(n) ?? 0) + 1); });
    }
    Object.assign(ctx, { spare, _update: update });
    frames.sort((a, b) => a - b);
    return { late: [...late], built: Math.round(built.ms), frames: frames.length, middle: frames[frames.length >> 1], longest: frames.at(-3), waiting: ctx.loading.waiting() };
  }, WATCH);
  const files = requests.slice(asked);
  check(`no file is fetched in the ${WATCH} s after it`, !files.length, files.join(' '));
  check('no mesh is built', !after.late.length, JSON.stringify(after.late));
  check('no building steps are left', after.built < 200 && !after.waiting.length, `${after.built} ms ${after.waiting}`);
  // Two may be the machine's fault.
  check('no frame is far longer than the others', after.longest < Math.max(60, 6 * after.middle), `${after.frames} frames, the middle one ${after.middle.toFixed(1)} ms, the third longest ${after.longest.toFixed(1)} ms`);
  check('no errors', !errors.length, errors.join('\n'));
  await page.context().close();
}

// ---------- What goes wrong. Few features, and a clock that runs ten times as fast: 30 s of silence take 3 s.
const FEW = 'environment,terrain,roads,sky-ridges';
const fast = (p) => p.addInitScript(() => { const now = performance.now.bind(performance); performance.now = () => now() * 10; });
{
  const { page, errors, said } = await open(`?t=13&only=${FEW}`, async (p) => { await fast(p); await p.route('**/data/roofs.bin', () => {}); await p.route('**/data/roofs.json', () => {}); });
  await isReady(page);
  check('a file that never comes does not keep the game from starting', !(await shown(page)) && !errors.length, errors.join());
  check('and the console says which', said.some((t) => /roofs\.(bin|json)/.test(t)), said.filter((t) => /loading|roofs/.test(t)).join(' | '));
  await page.context().close();
}
{
  const { page, errors } = await open(`?t=13&only=${FEW}`, (p) => p.addInitScript(() => {
    let game;
    Object.defineProperty(window, '__game', { get: () => game, set(g) { game = g; g.ctx.onUpdate(() => { if (g.ctx.loading.active) throw new Error('on purpose'); }); } });
  }));
  await isReady(page);
  check('a feature that fails in every frame does not keep the game from starting', !(await shown(page)));
  check('and is reported, once', errors.length === 1 && /on purpose/.test(errors[0]), errors.join());
  await page.context().close();
}
{
  let broken = true;
  const { page } = await open(`?t=13&only=${FEW}`, (p) => p.route('**/data/roads.*', (r) => (broken ? r.abort() : r.continue())));
  const again = page.getByRole('button', { name: 'Try again' });
  await again.waitFor({ timeout: 60_000 });
  check('without streets there is no game, but a message', await shown(page) && /could not be loaded/.test(await page.locator('#loading').innerText()));
  await page.screenshot({ path: `${out}/failed.png` });
  broken = false;
  await again.click();
  await isReady(page);
  check('and trying again helps', !(await shown(page)));
  await page.context().close();
}

await browser.close();
server.kill();
process.exit(failed ? 1 : 0);
