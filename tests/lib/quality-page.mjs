// The page, checks and clean-up that quality.mjs and cinematic.mjs share.
import { spawn, execSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { paceFrames } from './frames.mjs';

let pw;
try { pw = await import('playwright'); } catch {
  pw = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright');
}
export const out = process.argv.slice(2).find((a) => !a.startsWith('--')) || 'test-results';
mkdirSync(out, { recursive: true });
const PORT = Number(process.env.TEST_PORT) || 7000 + Math.floor(Math.random() * 1000); // this range has no ports Chromium refuses
const server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--port', String(PORT), '--strictPort', '--bypass-lock'], { stdio: 'pipe' });
await new Promise((r, j) => {
  server.stdout.on('data', (d) => String(d).includes(String(PORT)) && r());
  server.on('exit', (c) => j(new Error(`vite preview exited ${c}`)));
});
const browser = await pw.chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
let failed = 0;
export const check = (name, ok, detail = '') => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name} ${detail}`); if (!ok) failed++; };

// Small: Cinematic draws four times as many pixels, and CI draws them on the CPU.
export const page = await (await browser.newContext({ viewport: { width: 640, height: 360 } })).newPage();
page.base = `http://localhost:${PORT}`;
const errors = [];
page.on('pageerror', (e) => errors.push(String(e)));
page.on('console', (m) => { if (/GL_INVALID|Shader Error|^\[feature /.test(m.text())) errors.push(m.text().slice(0, 300)); }); // the browser calls the first two warnings; the last is a feature that gave up
await paceFrames(page);
export const ready = async () => {
  await page.waitForFunction(() => window.__game?.ready, null, { timeout: 400_000 });
  await page.evaluate(() => new Promise((r) => { let n = 0; window.__game.ctx.onUpdate(() => { if (++n === 3) r(); }); }));
};
/** Waits until the graphics side has done all it was asked for. A test that steps the game itself (ctx._update) leaves a long queue behind,
 *  and the browser works through it before it leaves the page: longer than the 30 s that goto() waits, on a busy machine. */
const drained = () => page.evaluate(() => { const gl = window.__game?.ctx.renderer.getContext(); gl?.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); });
export const open = async (query) => { await drained(); await page.goto(`http://localhost:${PORT}/${query}`); await ready(); };
export const state = () => page.evaluate(() => {
  const { ctx, player: p, errors: e } = window.__game;
  return { quality: ctx.quality, mode: ctx.mode, x: p.position.x, z: p.position.z, heading: p.heading, time: ctx.sky.time, rain: ctx.sky.rain, dist: ctx.fly.dist, errors: e };
});

/** Last call of a test: reports errors, cleans up and exits. */
export async function finish() {
  const { errors: inGame } = await state();
  check('no errors', !errors.length && !inGame.length, [...errors, ...inGame].join('\n'));
  await browser.close();
  server.kill();
  process.exit(failed ? 1 : 0);
}
