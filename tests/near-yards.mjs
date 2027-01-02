// The yards beyond the map (src/features/far-yards.js) are in memory only while the rider is near: they come as finished files by the square of 400 m, are there where one lands, are let go of when one leaves, and one whose
// file never comes is built here. That the files hold the same yards as those the browser builds: near-yards-pack.mjs. Build first (npm run build). Usage: node tests/near-yards.mjs [outDir]
// run-all: 150 s, 4 GB
import { copyFileSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { gunzipSync } from 'node:zlib';
import { keepHouses, keepPieces, keptHouses } from '../scripts/keep-baked.mjs';
import { decode } from '../src/core/pieces.js';
import { gameReady } from './lib/frames.mjs';
import { check, finish, open } from './lib/loading-page.mjs';

const START = [545, 800], QUERY = `?ride&x=${START[0]}&z=${START[1]}&t=13&only=environment,terrain,roads,outskirts,far-yards`, site = mkdtempSync(join(tmpdir(), 'near-yards-'));
/** What the rest of the game reads off them. */
const told = (page) => page.evaluate(() => {
  const { ctx } = window.__game, { farYards, farYardsFetched } = ctx.stats;
  return { same: JSON.stringify([farYards, ctx.farContainers.length, ctx.posts.map(({ kind, items }) => `${kind} ${items.length}`), ctx.scene.getObjectByName('far-yards').children.length]), fetched: farYardsFetched ?? 0 };
});

// ---------- Built here, and kept as scripts/bake.mjs does it.
let built, tiles;
{
  const { page, errors } = await open(QUERY, keepHouses);
  await gameReady(page);
  built = await told(page);
  const kept = (await keptHouses(page)).filter((h) => h.group === 'far-yards');
  tiles = kept.filter((h) => h.file).map((h) => ({ ...decode(gunzipSync(h.about)), triangles: decode(gunzipSync(h.file)).map(({ index }) => index.length / 3) }));
  copyFileSync('dist/index.html', join(site, 'index.html'));
  keepPieces(site, 'standard', kept);
  check('without files all yards are built here', tiles.length > 300 && !built.fetched && !errors.length, `${tiles.length} squares ${errors.join()}`);
  await page.context().close();
}

// ---------- Fetched.
const asked = [];
let lost = false;
const { page, errors, said } = await open(QUERY, async (p) => {
  await p.route((url) => url.pathname === '/', (route) => route.fulfill({ contentType: 'text/html', body: readFileSync(join(site, 'index.html')) }));
  await p.route('**/baked/far-yards/**', async (route) => {
    const name = new URL(route.request().url()).pathname.slice(1);
    asked.push(name);
    await route.fulfill(lost ? { status: 404 } : { body: readFileSync(join(site, name)) });
  });
  await p.route('**/baked/far-yards.standard.*', (route) => route.fulfill({ body: readFileSync(join(site, new URL(route.request().url()).pathname)) }));
});
await gameReady(page);
await page.evaluate(() => {
  const of = window.__squares = new Map();
  for (const m of window.__game.ctx.scene.getObjectByName('far-yards').children) { const { piece } = m.userData; if (piece) of.set(piece, [...(of.get(piece) ?? []), m]); }
  /** Of each square: is it in memory, its corners and triangles by the mesh, how far away it is, whether perf.js watches all of its meshes, and is each that is near shown? */
  window.__look = () => [...of].map(([{ here, entries, sphere }, meshes]) => {
    const { position } = window.__game.ctx.camera, away = (s) => s.center.distanceTo(position) - s.radius;
    return {
      here, corners: meshes.map((m) => m.geometry.attributes.position.count), triangles: meshes.map((m) => m.geometry.index.count / 3), away: away(sphere), watched: entries?.length === meshes.length && entries.filter((e) => e.leads).length === 1,
      shown: !!entries?.every((e) => e.object.layers.mask || away(e.sphere) > 300),
    };
  });
});
const squares = () => page.evaluate(() => window.__look());
const same = (list) => list.every((s) => !s.here || tiles.some((t) => String(t.triangles) === String(s.triangles)));
{
  const now = await told(page), all = await squares();
  check('with files none of the squares is built', now.fetched === tiles.length && all.length === tiles.length && !errors.length, `${now.fetched} of ${tiles.length} ${errors.join()}`);
  check('and the rest of the game finds the same', now.same === built.same, now.same === built.same ? '' : `${now.same}, built: ${built.same}`);
  check('far away from them they are not in memory', all.filter((s) => !s.here && s.corners.every((n) => n === 1)).length > all.length / 2, `${all.filter((s) => s.here).length} of ${all.length} are, ${asked.length} files fetched`);
  check('each has somebody who has it fetched', all.every((s) => s.watched), `${all.filter((s) => !s.watched).length} do not`);
}

// ---------- In the middle of the largest, and away again.
const until = (what, arg) => page.waitForFunction(what, arg, { timeout: 240_000 });
const size = ({ triangles }) => triangles.reduce((n, t) => n + t, 0), [first, ...others] = tiles.toSorted((a, b) => size(b) - size(a)).map((t) => t.parts[0].sphere);
const arrive = async ([x, , z]) => {
  await page.evaluate((to) => { window.__game.player.autopilot = null; window.__game.land(...to); }, [x, z]);
  await until(() => { const near = window.__look().filter((s) => s.away < 300); return window.__game.ctx.mode === 'ride' && near.length && near.every((s) => s.here && s.shown); });
};
/** Back to where the game began, and round in a circle there: what was near is let go of once the rider has moved. */
const leave = async () => {
  const around = (await squares()).flatMap((s, i) => (s.away < 300 ? [i] : []));
  await page.evaluate((at) => { window.__game.land(...at); window.__game.player.autopilot = { throttle: 1, steer: 1 }; }, START);
  await until((list) => { const all = window.__look(); return list.every((i) => !all[i].here && all[i].corners.every((n) => n === 1)) && !window.__game.ctx.loading.waiting().length; }, around);
  return around.length;
};
await arrive(first);
{
  const all = await squares();
  check('where one lands they are there, as they were built', same(all), `${all.filter((s) => s.here).length} squares in memory`);
  check('and the others are not', all.filter((s) => !s.here).length > all.length / 3);
}
check('they are let go of when the rider has left', await leave() > 0);

// ---------- No file comes any more.
lost = true;
await arrive(others.find(([x, , z]) => Math.hypot(x - first[0], z - first[2]) > 4000)); // where none of them was asked for yet
check('a square whose file never comes is built here', same(await squares()) && said.some((t) => t.includes('modelling a house here (far-yards)')), said.filter((t) => t.includes('[baked]')).slice(0, 2).join(' | '));
check('nothing failed', !errors.length && !(await page.evaluate(() => window.__game.errors.length)), errors.join());
rmSync(site, { recursive: true, force: true });
await finish();
