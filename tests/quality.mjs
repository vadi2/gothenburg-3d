// The Standard / Cinematic switch: brings the player back to the same place, time and weather, and the whole city
// boots in Cinematic without errors. Build first (npm run build).
// Usage: node tests/quality.mjs [outDir]
import { spawn, execSync } from 'node:child_process';
import { mkdirSync, readFileSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { drawing, paceFrames, screenshot } from './lib/frames.mjs';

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
const check = (name, ok, detail = '') => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name} ${detail}`); if (!ok) failed++; };

const page = await (await browser.newContext({ viewport: { width: 960, height: 540 } })).newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(String(e)));
page.on('console', (m) => { if (/GL_INVALID|Shader Error/.test(m.text())) errors.push(m.text().slice(0, 300)); }); // the browser calls these warnings
await paceFrames(page);
const ready = async () => {
  await page.waitForFunction(() => window.__game?.ready, null, { timeout: 180_000 });
  // The player is put back on the first update after loading.
  await page.evaluate(() => new Promise((r) => { let n = 0; window.__game.ctx.onUpdate(() => { if (++n === 3) r(); }); }));
};
const open = async (query) => { await page.goto(`http://localhost:${PORT}/${query}`); await ready(); };
const state = () => page.evaluate(() => {
  const { ctx, player: p, errors: e } = window.__game;
  return { quality: ctx.quality, mode: ctx.mode, x: p.position.x, z: p.position.z, heading: p.heading, time: ctx.sky.time, rain: ctx.sky.rain, dist: ctx.fly.dist, errors: e };
});
const SWITCH = '#sky-ui label:has-text("Cinematic") input';
const flip = async () => {
  await drawing(page, false); // unfinished frames of the old page would hold up the new one
  await page.keyboard.press('t');
  await Promise.all([page.waitForNavigation(), page.click(SWITCH)]);
  await ready();
};

// The scene's directional light is swapped for one with cascaded shadows, so shader code that asks for it is skipped silently.
const lost = readdirSync('src', { recursive: true }).filter((f) => f.endsWith('.js') && !f.endsWith('sun-shadow.js')
  && /directionalLights|NUM_DIR_LIGHTS/.test(readFileSync(`src/${f}`, 'utf8')));
check('shaders read the sun from SUN_DIRECTION and SUN_COLOR (src/core/sun-shadow.js)', !lost.length, lost.join(', '));

// Only what the switch needs: this part is about being put back, not about the picture.
await open('?ride&x=0&z=0&only=environment,roads,quality-control');
check('starts in Standard', (await state()).quality === 'standard');
await page.evaluate(() => {
  const { ctx, player: p } = window.__game;
  p.spawn(p.position.x + 40, p.position.z + 25, 2.5);
  ctx.sky.setTime(21.5);
  ctx.sky.setRain(true);
});
const a = await state();
await flip();
const b = await state();
check('switches to Cinematic', b.quality === 'cinematic' && await page.isChecked(SWITCH));
check('comes back to the same place', b.mode === 'ride' && Math.hypot(a.x - b.x, a.z - b.z) < 1 && Math.abs(a.heading - b.heading) < 0.05, JSON.stringify([a, b]));
check('keeps time and weather', Math.abs(b.time - 21.5) < 0.1 && !!b.rain);

await page.evaluate(() => { const { ctx } = window.__game; ctx.mode = 'fly'; ctx.fly.dist = 420; ctx.fly.still = true; });
await flip();
const c = await state();
check('switches back to Standard, still flying', c.quality === 'standard' && c.mode === 'fly' && Math.abs(c.dist - 420) < 5, JSON.stringify(c));

await page.setViewportSize({ width: 640, height: 360 }); // Cinematic draws four times as many pixels, and CI draws them on the CPU
await page.evaluate(() => localStorage.setItem('gothenburg3d.quality', 'cinematic'));
await open('?ride&x=0&z=0&t=13');
await screenshot(page, { path: `${out}/cinematic.png`, timeout: 120_000 });
// The picture goes through several textures on its way to the screen (post.js): it must not get lost there.
const picture = await page.evaluate(() => new Promise((r) => {
  const { renderer } = window.__game.ctx, gl = renderer.getContext(), px = new Uint8Array(4), seen = [];
  const { render } = renderer;
  renderer.render = function (...args) { // read right after the last drawing of a frame: the canvas is cleared later
    render.apply(this, args);
    if (renderer.getRenderTarget() || seen.length) return;
    const { width: w, height: h } = renderer.domElement;
    for (const y of [0.2, 0.4, 0.6, 0.95]) for (const x of [0.2, 0.5, 0.8]) {
      gl.readPixels(w * x, h * y, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
      seen.push(px[0] + px[1] + px[2]);
    }
    renderer.render = render;
    r(seen);
  };
}));
check('Cinematic shows a picture', Math.max(...picture) > 200 && new Set(picture).size > 6, picture.join(' '));
const d = await state();
check('remembers the choice and boots the whole city in Cinematic', d.quality === 'cinematic' && d.mode === 'ride');
const ratio = () => page.evaluate(() => window.__game.ctx.renderer.getPixelRatio());
check('draws at a higher resolution', await ratio() === 2);
// Software rendering is slow enough for the question to come up by itself.
await page.waitForSelector('#slow-ui', { timeout: 90_000 });
check('asks when it stays choppy, without lowering the resolution', await ratio() === 2);
await screenshot(page, { path: `${out}/cinematic-slow.png`, timeout: 120_000 });
await drawing(page, false); // seconds per frame would also delay the answer to a click
await page.click('#slow-ui button:last-of-type');
check('keeps Cinematic when told to', await page.locator('#slow-ui').count() === 0 && (await state()).quality === 'cinematic');
check('no errors', !errors.length && !d.errors.length, [...errors, ...d.errors].join('\n'));

await browser.close();
server.kill();
process.exit(failed ? 1 : 0);
