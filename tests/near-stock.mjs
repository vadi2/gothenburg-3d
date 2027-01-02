// Ground and streets are in memory only while the rider is near (src/core/stock.js): what has a file with the same content is let go of far away, is the same as before when the rider comes, a landing waits for it,
// and a file that does not come is asked for until it does. Build first (npm run build). Usage: node tests/near-stock.mjs [outDir]
// run-all: 150 s, 4 GB
import { copyFileSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { gunzipSync, gzipSync } from 'node:zlib';
import { keepHouses, keepPieces, keptHouses } from '../scripts/keep-baked.mjs';
import { decode, encode } from '../src/core/pieces.js';
import { gameReady } from './lib/frames.mjs';
import { check, finish, open } from './lib/loading-page.mjs';

const START = [545, 800], QUERY = `?ride&x=${START[0]}&z=${START[1]}&t=13&only=environment,terrain,roads`, site = mkdtempSync(join(tmpdir(), 'near-stock-'));
/** In the page: each mesh of the city by where it is: its number of corners, m from the camera, is it shown, and if that is less than `near`, some of its corners and a number for everything else. */
const look = () => {
  window.__look = (near) => {
    const { scene, camera } = window.__game.ctx, found = {};
    scene.traverse((o) => {
      const { boundingSphere: s, attributes = {}, index } = o.geometry ?? {}, { position } = attributes;
      if (!o.isMesh || o.isInstancedMesh || !s || !position || o.name === 'depth-first') return;
      const m = found[[o.parent?.name, o.name, ...[...s.center, s.radius].map((v) => v.toFixed(1))].join()] = { count: position.count, away: s.center.distanceTo(camera.position) - s.radius, shown: !!o.layers.mask };
      if (m.away > near) return;
      const { array } = position;
      m.some = Array.from({ length: 30 }, (_, k) => array[Math.floor(k * array.length / 30)]);
      m.rest = Object.entries({ ...attributes, index }).filter(([name, a]) => a && name !== 'position').map(([name, a]) => {
        let sum = 7;
        for (const v of new Uint8Array((a.data ?? a).array.slice().buffer)) sum = (Math.imul(sum, 31) + v) | 0;
        return `${name} ${sum}`;
      }).sort().join();
    });
    return found;
  };
};

// ---------- Kept as scripts/bake.mjs does it, and all that stands there.
let built, kept, strange;
{
  const { page, errors } = await open(QUERY, keepHouses);
  await gameReady(page);
  await page.evaluate(look);
  built = await page.evaluate(() => window.__look(Infinity));
  kept = (await keptHouses(page)).filter((h) => h.group === 'stock');
  // One that is not the same any more: its file holds something else.
  const other = kept.at(-1), about = decode(gunzipSync(other.about));
  strange = about.shapes.length;
  about.shapes.forEach((shape) => { shape.mark += 'x'; });
  other.about = gzipSync(encode(about));
  copyFileSync('dist/index.html', join(site, 'index.html'));
  keepPieces(site, 'standard', kept);
  check('ground and streets are kept', kept.length > 50 && !errors.length, `${kept.length} squares, ${kept.reduce((n, h) => n + decode(gunzipSync(h.about)).shapes.length, 0)} shapes ${errors.join()}`);
  await page.context().close();
}

// ---------- With the files.
let lost = false, refused = 0, held = null;
const { page, errors, said } = await open(QUERY, async (p) => {
  await p.route((url) => url.pathname === '/', (route) => route.fulfill({ contentType: 'text/html', body: readFileSync(join(site, 'index.html')) }));
  await p.route('**/baked/stock**', async (route) => {
    await held;
    if (lost) { refused++; await route.fulfill({ status: 404 }); } else await route.fulfill({ body: readFileSync(join(site, new URL(route.request().url()).pathname)) });
  });
});
const until = (what, arg) => page.waitForFunction(what, arg, { timeout: 240_000 });
const gone = () => page.evaluate(() => Object.entries(window.__look(-Infinity)).filter(([, { count }]) => count === 1).map(([name]) => name));
await gameReady(page);
await page.evaluate(look);
await page.evaluate(() => { window.__game.player.autopilot = { throttle: 1, steer: 1 }; }); // what is far away goes once the rider has moved
await until(() => {
  const n = Object.values(window.__look(-Infinity)).filter((m) => m.count === 1).length;
  window.__same = n > 50 && n === window.__before ? window.__same + 1 : 0;
  window.__before = n;
  return window.__same > 60; // no more go
});
const away = await gone(), used = await page.evaluate(() => window.__game.ctx.stats.perf.stock);
check('far away they leave memory', away.length > 50, `${away.length} shapes of ${Object.keys(built).length}`);
check('each of them is known', away.every((name) => built[name]?.count > 1), away.filter((name) => !built[name]).slice(0, 3).join(' | '));
check('one that differs from its file stays', used === kept.length - 1, `${used} of ${kept.length} squares, ${strange} shapes differ`);
check('nothing is missing round the rider', await page.evaluate(() => Object.values(window.__look(-Infinity)).every((m) => m.count > 1 || m.away > 300)));

/** Have those round here come back as they were built, and are they shown? */
async function compare(title) {
  const now = Object.entries(await page.evaluate(() => window.__look(200))).filter(([name, m]) => m.some && away.includes(name));
  const other = now.filter(([name, m]) => !m.shown || m.count !== built[name].count || m.rest !== built[name].rest || m.some.some((v, k) => Math.abs(v - built[name].some[k]) > 7e-4));
  check(title, now.length > 0 && !other.length, `${now.length} came back, ${other.length} differ ${other.slice(0, 2).map(([name]) => name).join(' | ')}`);
}
/** The middle, [x, z], of each that has gone, but for those at the edge of the map. */
const places = away.toSorted().map((name) => name.split(',').slice(-4).map(Number)).filter(([x, , z]) => Math.abs(x) < 3000 && Math.abs(z) < 2500).map(([x, , z]) => [x, z]);
const [first] = places, second = places.toSorted((a, b) => Math.hypot(b[0] - first[0], b[1] - first[1]) - Math.hypot(a[0] - first[0], a[1] - first[1]))[0];
// As the map does it: with the curtain that waits.
const jump = (to) => page.evaluate((at) => { window.__game.player.autopilot = null; window.__game.ctx.land(...at, true); }, to);
const there = ([x, z]) => { const { ctx } = window.__game; return Math.hypot(ctx.camera.position.x - x, ctx.camera.position.z - z) < 300 && !ctx.loading.active; };
let give;
const laid = await page.evaluate(() => window.__game.ctx.groundLaid ?? 0);
held = new Promise((r) => { give = r; });
await jump(first);
await until(([x, z]) => { const { ctx } = window.__game; return Math.hypot(ctx.camera.position.x - x, ctx.camera.position.z - z) < 300 && ctx.gaps(); }, first);
await page.waitForTimeout(6000); // longer than a landing waits for anything else
check('a landing waits for what is missing', await page.evaluate(() => window.__game.ctx.loading.active));
give();
await until(there, first);
await until(() => !window.__game.ctx.gaps());
await compare('where one lands they are as they were built');
check('the grass is told of ground that comes', await page.evaluate((n) => window.__game.ctx.groundLaid > n, laid));

// ---------- Up from the bike and all the way out.
held = new Promise((r) => { give = r; });
await page.keyboard.press('KeyF');
await page.evaluate(() => { window.__game.ctx.fly.dist = 2500; });
await page.waitForTimeout(3000);
/** How far out one is, and how many that are not there would be seen. */
const above = () => page.evaluate(() => {
  const { fly, scene } = window.__game.ctx;
  return { up: fly.up, holes: Object.values(window.__look(-Infinity)).filter((m) => m.count === 1 && m.away < scene.fog.far).length };
});
const waiting = await above();
give();
const rising = [];
do { rising.push(await above()); } while (rising.at(-1).up < 2500 && rising.length < 2000);
check('one rises only as the city comes back', waiting.up < 2500 && rising.at(-1).up === 2500 && ![waiting, ...rising].some((a) => a.holes), `waited at ${Math.round(waiting.up)} m, ${rising.length} looks, at most ${Math.max(waiting.holes, ...rising.map((a) => a.holes))} holes`);

await page.evaluate((to) => { window.__game.land(...to); window.__game.player.autopilot = { throttle: 1, steer: 1 }; }, first);
await until((n) => Object.values(window.__look(-Infinity)).filter((m) => m.count === 1).length > n, away.length / 2);
check('back on the bike what is far away goes once more', true);

// ---------- No connection.
lost = true;
await jump(second);
await until(there, second);
check('without an answer a landing goes ahead in the end', refused > 0);
await until(() => window.__game.ctx.gaps() === false); // not worth waiting for any more
check('the game says so and goes on', said.some((t) => t.includes('still asking for')) && !errors.length, errors.join());
const before = (await gone()).length;
await page.evaluate((to) => { window.__game.land(...to); window.__game.player.autopilot = { throttle: 1, steer: 1 }; }, first);
await page.waitForTimeout(5000);
check('meanwhile nothing more leaves memory', (await gone()).length <= before);
lost = false;
await jump(second);
await until(there, second);
await until(() => !window.__game.ctx.gaps() && !window.__game.ctx.loading.waiting().length);
await compare('and they come once there is a connection again');
check('nothing failed', !(await page.evaluate(() => window.__game.errors.length)) && !errors.length, errors.join());
rmSync(site, { recursive: true, force: true });
await finish();
