// Ground and streets are in memory only while the rider is near (src/core/stock.js): what has a file with the same content is let go of far away, is the same as before when the rider comes, a landing waits for it,
// and a file that does not come is asked for until it does. Build first (npm run build). Usage: node tests/near-stock.mjs [outDir]
// run-all: 150 s, 4 GB
import { copyFileSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { gunzipSync } from 'node:zlib';
import { keepHouses, keepPieces, keptHouses } from '../scripts/keep-baked.mjs';
import { decode } from '../src/core/pieces.js';
import { gameReady } from './lib/frames.mjs';
import { check, finish, open } from './lib/loading-page.mjs';

const START = [545, 800], QUERY = `?ride&x=${START[0]}&z=${START[1]}&t=13&only=environment,terrain,roads`, site = mkdtempSync(join(tmpdir(), 'near-stock-'));
/** In the page: each mesh of the city by where it is, with its number of corners and, of those within `near` m of the rider, some of the corners themselves. */
const look = () => {
  window.__look = (near) => {
    const { scene, camera } = window.__game.ctx, found = {};
    scene.traverse((o) => {
      const { boundingSphere: s, attributes: { position } = {} } = o.geometry ?? {};
      if (!o.isMesh || o.isInstancedMesh || !s || !position || o.name === 'depth-first') return;
      const name = [o.parent?.name, o.name, ...s.center, s.radius].map((v) => (typeof v === 'number' ? v.toFixed(1) : v)).join(), { array } = s.center.distanceTo(camera.position) - s.radius < near ? position : {};
      found[name] = { count: position.count, shown: !!o.layers.mask, some: array && Array.from({ length: 30 }, (_, k) => array[Math.floor(k * array.length / 30)]) };
    });
    return found;
  };
};

// ---------- Kept as scripts/bake.mjs does it, and all that stands there.
let built, kept;
{
  const { page, errors } = await open(QUERY, keepHouses);
  await gameReady(page);
  await page.evaluate(look);
  built = await page.evaluate(() => window.__look(Infinity));
  kept = (await keptHouses(page)).filter((h) => h.group === 'stock');
  copyFileSync('dist/index.html', join(site, 'index.html'));
  keepPieces(site, 'standard', kept);
  check('ground and streets are kept', kept.length > 50 && !errors.length, `${kept.length} squares, ${kept.reduce((n, h) => n + decode(gunzipSync(h.about)).shapes.length, 0)} shapes ${errors.join()}`);
  await page.context().close();
}

// ---------- With the files.
let lost = false, refused = 0;
const { page, errors, said } = await open(QUERY, async (p) => {
  await p.route((url) => url.pathname === '/', (route) => route.fulfill({ contentType: 'text/html', body: readFileSync(join(site, 'index.html')) }));
  await p.route('**/baked/stock**', async (route) => {
    if (lost) { refused++; await route.fulfill({ status: 404 }); } else await route.fulfill({ body: readFileSync(join(site, new URL(route.request().url()).pathname)) });
  });
});
const until = (what, arg) => page.waitForFunction(what, arg, { timeout: 240_000 });
await gameReady(page);
await page.evaluate(look);
await page.evaluate(() => { window.__game.player.autopilot = { throttle: 1, steer: 1 }; }); // what is far away goes once the rider has moved
const gone = () => page.evaluate(() => Object.entries(window.__look(0)).filter(([, { count }]) => count === 1).map(([name]) => name));
await until(() => window.__game.ctx.stats.perf.stock > 0 && Object.values(window.__look(0)).filter((m) => m.count === 1).length > 50);
const away = await gone();
check('far away they leave memory', away.length > 50, `${away.length} shapes of ${Object.keys(built).length}`);
check('each of them is known', away.every((name) => built[name]?.count > 1), away.filter((name) => !built[name]).slice(0, 3).join(' | '));

/** Are the ones near here as they were built? */
async function compare(title) {
  const now = Object.entries(await page.evaluate(() => window.__look(200))).filter(([name, m]) => m.some && away.includes(name));
  const other = now.filter(([name, m]) => m.count !== built[name].count || m.some.some((v, k) => Math.abs(v - built[name].some[k]) > 7e-4));
  check(title, now.length > 0 && !other.length, `${now.length} came back, ${other.length} differ ${other.slice(0, 2).map(([name]) => name).join(' | ')}`);
}
/** The middle of one that has gone, m away from `from`. */
const places = away.map((name) => name.split(',').slice(-4).map(Number)).filter(([x, , z]) => Math.abs(x) < 3000 && Math.abs(z) < 2500).map(([x, , z]) => [x, z]);
const [first] = places, second = places.toSorted((a, b) => Math.hypot(b[0] - first[0], b[1] - first[1]) - Math.hypot(a[0] - first[0], a[1] - first[1]))[0];
// As the map does it: with the curtain that waits.
const jump = (to) => page.evaluate((at) => { window.__game.player.autopilot = null; window.__game.ctx.land(...at, true); }, to);
const there = ([x, z]) => { const { ctx } = window.__game; return Math.hypot(ctx.camera.position.x - x, ctx.camera.position.z - z) < 300 && !ctx.loading.active; };
await jump(first);
await until(there, first);
check('a landing has waited for what was missing', !await page.evaluate(() => window.__game.ctx.gaps()));
await compare('where one lands they are as they were built');

lost = true;
await jump(second);
await until(there, second);
check('without an answer a landing goes ahead in the end', await page.evaluate(() => window.__game.ctx.gaps()));
while (refused < 3) await page.waitForTimeout(200);
check('without their files the game says so and goes on', said.some((t) => t.includes('still asking for')) && !errors.length, errors.join());
lost = false;
await until(() => !window.__game.ctx.gaps() && !window.__game.ctx.loading.waiting().length);
await compare('and they come once there is a connection again');
check('nothing failed', !(await page.evaluate(() => window.__game.errors.length)) && !errors.length, errors.join());
rmSync(site, { recursive: true, force: true });
await finish();
