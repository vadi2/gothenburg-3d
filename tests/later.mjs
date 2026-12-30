// ctx.later (src/core/later.js): heavy Cinematic extras load behind the loading screen, and cost Standard nothing.
// Build first (npm run build).
// Usage: node tests/later.mjs [outDir]
// run-all: 70 s, 2.1 GB
import { spawn, execSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { gameReady, paceFrames, screenshot } from './lib/frames.mjs';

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

/** Four jobs, handed over before any feature builds. */
function jobs() {
  const log = (window.__log = []);
  // The browser fails to unpack the picture inside ball.glb (116 bytes) the first time, as one short of memory does.
  const unpack = window.createImageBitmap;
  window.__unpacked = 0;
  window.createImageBitmap = (blob, options) => (blob.size === 116 && options.imageOrientation !== 'flipY' && ++window.__unpacked === 1 ? Promise.reject(new Error('on purpose')) : unpack(blob, options));
  let game;
  Object.defineProperty(window, '__game', {
    get: () => game,
    set(g) {
      game = g;
      const { ctx } = g, { THREE } = ctx;
      const job = (name, fn) => ctx.later(name, async (tools) => { log.push({ name, ready: g.ready, at: performance.now() }); await fn(tools); log.push({ name, end: true }); });
      // Two urgent ones from before the start. The later one waits for the other, as house-kit waits for the buildings while the sky is due.
      const late = new Promise((r) => setTimeout(r, 60_000, 'waited in vain'));
      const small = new Promise((r) => ctx.later('small', async () => r('small'), { first: true }));
      ctx.later('held', async () => { window.__held = await Promise.race([small, late]); }, { first: true });
      let hung; // the jobs run beside each other, and the model hangs next to the sign
      const sign = new Promise((r) => { hung = r; });
      job('texture', async ({ texture, add }) => {
        const map = await texture('cinematic/halves.webp', { srgb: true });
        window.__sign = await add(new THREE.Mesh(new THREE.PlaneGeometry(4, 4), new THREE.MeshStandardMaterial({ map, name: 'sign' })));
        hung(window.__sign);
      });
      job('missing', ({ texture }) => texture('cinematic/no-such-file.webp'));
      job('broken', () => { throw new Error('on purpose'); });
      job('model', async ({ model, add }) => {
        const { scene } = await model('cinematic/ball.glb');
        window.__ball = scene;
        const p = ctx.player.position, h = ctx.player.heading;
        for (const [o, side] of [[scene, -3], [await sign, 3]]) {
          o.position.set(p.x + Math.sin(h) * 9 + Math.cos(h) * side, p.y + 3, p.z + Math.cos(h) * 9 - Math.sin(h) * side);
          o.rotation.y = h + Math.PI;
        }
        await add(scene);
      });
    },
  });
}

async function open(query) {
  const page = await (await browser.newContext({ viewport: { width: 480, height: 270 } })).newPage();
  const errors = [], requests = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('request', (r) => requests.push(new URL(r.url()).pathname));
  for (const f of ['halves.webp', 'ball.glb']) await page.route(`**/cinematic/${f}`, (r) => r.fulfill({ path: `tests/fixtures/later/${f}` }));
  await page.addInitScript(jobs);
  await paceFrames(page);
  await page.goto(`http://localhost:${PORT}/${query}`, { waitUntil: 'commit' });
  await gameReady(page);
  return { page, errors, requests };
}
const EXTRA = /cinematic\/|\.glb|GLTFLoader|meshopt/;
const RIDER = /\/models\/(rider|backpack|helmet)\.glb|GLTFLoader|meshopt/; // the cyclist, backpack and helmet, which Standard loads too, and what reads them

const std = await open('?ride&x=0&z=0&quality=standard&only=environment,roads');
await std.page.waitForTimeout(2000); // long enough for a job to have started
const extra = std.requests.filter((r) => EXTRA.test(r) && !RIDER.test(r));
check('Standard runs no job and downloads nothing extra but the rider', (await std.page.evaluate(() => window.__log.length)) === 0 && !extra.length, extra.join());
await std.page.close();

// A few features are enough here, and quality.mjs boots the whole city in Cinematic.
const { page, errors, requests } = await open('?ride&x=0&z=0&t=13&quality=cinematic&only=environment,terrain,roads');
const r = await page.evaluate(async () => {
  const { ctx, errors } = window.__game, { THREE, renderer } = ctx;
  /** Colour of the top and the bottom of an object, seen from the front without light. */
  const halves = (o) => {
    let map; o.traverse((m) => { map ??= m.material?.map; });
    const copy = o.clone();
    copy.position.set(0, 0, 0); copy.rotation.set(0, 0, 0);
    copy.traverse((m) => { if (m.isMesh) m.material = new THREE.MeshBasicMaterial({ map, side: THREE.DoubleSide }); });
    const s = new THREE.Scene().add(copy), c = new THREE.OrthographicCamera(-2, 2, 2, -2, 0.1, 20), t = new THREE.WebGLRenderTarget(64, 64);
    c.position.z = 10;
    const old = renderer.getRenderTarget(), px = [new Uint8Array(4), new Uint8Array(4)];
    renderer.setRenderTarget(t); renderer.render(s, c); renderer.setRenderTarget(old);
    renderer.readRenderTargetPixels(t, 32, 48, 1, 1, px[0]); renderer.readRenderTargetPixels(t, 32, 16, 1, 1, px[1]);
    return px.map((p) => (p[0] > p[2] + 50 ? 'red' : p[2] > p[0] + 50 ? 'blue' : [...p].join()));
  };
  const names = [];
  window.__ball.traverse((m) => { if (m.isMesh) names.push(m.material.name); });
  return {
    log: window.__log, ready: ctx.timings.ready, built: ctx.timings.built, stats: ctx.stats.later, firstDraws: ctx.stats.firstDraws, errors, names,
    // Jobs of the city itself, such as the photographed materials: they must all succeed.
    city: Object.keys(ctx.timings).filter((k) => k.startsWith('later:') && !['texture', 'missing', 'broken', 'model'].includes(k.slice(6))),
    sign: halves(window.__sign), ball: halves(window.__ball),
    unpacked: window.__unpacked, drawn: [window.__sign, window.__ball].every((o) => o.parent === ctx.scene),
  };
});
await page.evaluate(() => new Promise((r) => { let n = 0; window.__game.ctx.onUpdate(() => { if (++n === 3) r(); }); })); // drawn with the extras
await screenshot(page, { path: `${out}/later.png`, timeout: 120_000 });
const starts = r.log.filter((l) => !l.end);
check('jobs run before the game is ready, once the features are built', starts.length === 4 && starts.every((l) => !l.ready && l.at > r.built && l.at < r.ready), JSON.stringify([r.built, r.ready, r.log]));
check('in order, and all of them at once', starts.map((l) => l.name).join() === 'texture,missing,broken,model' && r.log.findIndex((l) => l.end) >= 4, JSON.stringify(r.log));
check('a failing job stops neither the others nor the game', r.stats.done === 2 + r.city.length && r.stats.failed === 2 && !errors.length && !r.errors.length, JSON.stringify([r.stats, r.city, errors, r.errors]));
check('extras are in the scene', r.drawn);
check('all kinds of things were drawn once behind the screen', r.firstDraws > 20, r.firstDraws); // first-draws.js
check('a texture is the right way up', r.sign.join() === 'red,blue', r.sign.join());
check('a compressed model has its texture the right way up and its material name', r.ball.join() === 'red,blue' && r.names.join() === 'ball', `${r.ball} ${r.names}`);
check('a model whose picture could not be unpacked is read once more', r.unpacked === 2, r.unpacked);
check('the model loader is only fetched when needed', requests.some((q) => EXTRA.test(q)));

const held = await page.evaluate(() => window.__held);
check('an urgent job from before the start does not wait for another', held === 'small', held);

const order = await page.evaluate(async () => {
  const { ctx } = window.__game, seen = [];
  await new Promise((done) => {
    ctx.later('long', async () => {
      seen.push('long');
      await new Promise((r) => ctx.later('urgent', async () => { seen.push('urgent'); r(); }, { first: true })); // would hang here if it had to queue
      seen.push('long ends');
    });
    ctx.later('next', async () => { seen.push('next'); done(); });
  });
  return seen.join();
});
check('an urgent small job runs beside a long one, the others wait', order === 'long,urgent,long ends,next', order);

await browser.close();
server.kill();
process.exit(failed ? 1 : 0);
