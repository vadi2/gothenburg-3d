// Photographed materials (src/core/materials.js): files complete and small enough, loaded after the game is playable,
// and really on the wall. Build first (npm run build). Usage: node tests/materials.mjs [outDir]
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { LEVELS, MATERIALS } from '../src/core/material-table.js';
import { drawing, screenshot } from './lib/frames.mjs';
import { check, finish, out, page } from './lib/quality-page.mjs';

const files = (level) => Object.keys(MATERIALS).filter((n) => level === 'cinematic' || MATERIALS[n].standard !== false)
  .flatMap((n) => ['colour', 'relief'].map((w) => `public/${LEVELS[level].dir}/${n}-${w}.webp`));
for (const level of Object.keys(LEVELS)) {
  const missing = files(level).filter((f) => !existsSync(f));
  check(`every picture is there for ${level}`, !missing.length, missing.join(' '));
}
const size = [...files('standard'), ...['rider', 'backpack', 'helmet'].map((n) => `public/models/${n}.glb`), 'public/sky/street.webp', 'public/sky/houses.webp', ...readdirSync('public/models/people').map((n) => `public/models/people/${n}`)].reduce((s, f) => s + statSync(f).size, 0) / 2 ** 20;
check('Standard fetches at most 8 MB', size <= 8, `${size.toFixed(2)} MB`);
const sources = readFileSync('public/materials/SOURCES.md', 'utf8'), credits = readFileSync('public/credits.html', 'utf8');
const unnamed = Object.entries(MATERIALS).map(([n, m]) => (m.own ? [`| ${n} | Photo of the ground`, `<code>${n}</code> (${m.own})`] : [`polyhaven.com/a/${m.source}`, `polyhaven.com/a/${m.source}`]))
  .filter(([a, b]) => !sources.includes(a) || !credits.includes(b)).map(([a]) => a);
check('every source is named', !unnamed.length, unnamed.join(' '));

const requests = [];
page.on('request', (r) => { if (/materials\/.*webp/.test(r.url())) requests.push(new URL(r.url()).pathname); });
await page.addInitScript(() => { // a wall of our own, half of it without a photo, asked for like any feature does
  let game;
  Object.defineProperty(window, '__game', { get: () => game, set(g) {
    game = g;
    const { ctx } = g, { THREE } = ctx, wall = (m) => new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m);
    window.__walls = [wall(ctx.materials.cover(new THREE.MeshLambertMaterial({ color: '#808080' }), 'brick-red', { loose: false })), wall(new THREE.MeshLambertMaterial({ color: '#808080' }))];
  } });
});
await page.goto(`${page.base}/?ride&x=0&z=0&t=13&quality=standard&only=environment,terrain,buildings`);
await page.waitForFunction(() => window.__game?.ready, null, { timeout: 180_000 });
await drawing(page, false);
await page.waitForFunction(() => window.__game.ctx.timings.materials || window.__game.ctx.stats.later?.failed, null, { timeout: 60_000 });
await page.waitForFunction(() => { const n = (window.__n = (window.__n ?? 0) + 1); return n > 40; }); // faded in
const r = await page.evaluate(() => {
  const { ctx } = window.__game, { THREE, renderer, timings } = ctx, N = 128;
  /** Mean and spread of the light from a wall that fills the picture. */
  const look = (mesh) => {
    const s = new THREE.Scene().add(mesh, new THREE.AmbientLight('#fff', 7)), c = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 10), t = new THREE.WebGLRenderTarget(N, N);
    c.position.z = 2;
    s.updateMatrixWorld(); c.updateMatrixWorld();
    const old = renderer.getRenderTarget(), px = new Uint8Array(4 * N * N);
    renderer.setRenderTarget(t); window.__render.call(renderer, s, c); renderer.setRenderTarget(old);
    renderer.readRenderTargetPixels(t, 0, 0, N, N, px);
    let sum = 0, sq = 0;
    for (let i = 0; i < px.length; i += 4) { sum += px[i]; sq += px[i] ** 2; }
    const mean = sum / N / N;
    return { mean, spread: Math.sqrt(sq / N / N - mean * mean) };
  };
  return { photo: look(window.__walls[0]), plain: look(window.__walls[1]), ready: timings.ready, materials: timings.materials, stats: ctx.stats.later };
});
check('the photos come after the game is playable', r.materials > r.ready && r.stats.failed === 0, JSON.stringify([r.ready, r.materials, r.stats]));
check('Standard fetches the small pictures only', requests.length > 2 && requests.every((p) => p.includes(`/${LEVELS.standard.dir}/`) && !p.includes('cinematic')), `${requests.length} files`);
check('a covered wall shows bricks', r.photo.spread > 8 && r.plain.spread < 1, JSON.stringify([r.photo, r.plain]));
check('and is on average as bright as before', Math.abs(r.photo.mean / r.plain.mean - 1) < 0.15);
// The forest floor is only fetched near a wood.
const fetched = () => requests.filter((p) => p.includes('forest-floor')).length, before = fetched();
await page.evaluate(() => window.__game.land(-1500, 2300)); // Slottsskogen
await page.waitForFunction(() => window.__game.ctx.timings['later:material forest-floor'], null, { timeout: 60_000 }).catch(() => {});
const failed = await page.evaluate(() => window.__game.ctx.stats.later.failed);
check('a photo for few places comes when one is near', before === 0 && fetched() === 2 && failed === 0, JSON.stringify([before, fetched(), failed]));
await page.evaluate(() => window.__game.land(0, 0));
await drawing(page, true);
await page.evaluate(() => new Promise((r) => { let n = 0; window.__game.ctx.onUpdate(() => { if (++n === 3) r(); }); }));
await screenshot(page, { path: `${out}/materials.png`, timeout: 120_000 });
await finish();
