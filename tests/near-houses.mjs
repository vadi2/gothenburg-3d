// The finished shapes of our landmark houses (src/core/near-pieces.js) are the same houses as those the browser models itself; each is in memory only while the rider is near, its far version
// stands there until it has come, and a file that never comes leaves no hole. Build first (npm run build). Usage: node tests/near-houses.mjs [outDir]
// run-all: 120 s, 3 GB
import { copyFileSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { keepPieces } from '../scripts/keep-baked.mjs';
import { gameReady } from './lib/frames.mjs';
import { check, finish, open } from './lib/loading-page.mjs';

const QUERY = '?ride&x=545&z=800&t=13&only=environment,terrain,roads,landmarks-buildings', site = mkdtempSync(join(tmpdir(), 'near-houses-'));
/** Name -> [corners, triangles] of what our houses are made of, and the counts. `name` of two houses can be the same: then it is numbered. */
const houses = (page) => page.evaluate(() => {
  const { ctx } = window.__game, found = {};
  ctx.scene.traverse((m) => {
    if (!m.userData.house) return;
    let name = m.name, n = 1;
    while (name in found) name = `${m.name} ${++n}`;
    const { index, attributes: { position } } = m.geometry, { piece } = m.userData;
    found[name] = { size: [position.count, (index ?? position).count / 3], here: !piece || piece.here };
  });
  const { landmarkBuildings, landmarkBuildingsTriangles, landmarkBuildingsFetched } = ctx.stats;
  return { found, counts: `${landmarkBuildings} meshes, ${Math.round(landmarkBuildingsTriangles)} triangles`, fetched: landmarkBuildingsFetched };
});

// ---------- Modelled here, and kept as scripts/bake.mjs does it.
let count, modelled;
{
  const { page, errors } = await open(QUERY, (p) => p.addInitScript(() => { const kept = window.__houses = []; window.__keepHouse = (house) => kept.push(house); }));
  await gameReady(page);
  modelled = await houses(page);
  const kept = [];
  while (kept.length < await page.evaluate(() => window.__houses.length)) {
    const some = await page.evaluate((from) => window.__houses.slice(from, from + 50).map((h) => [h.file, h.about].map((b) => b && Array.from(b, (v) => String.fromCharCode(v)).join(''))), kept.length);
    kept.push(...some.map(([file, about]) => ({ file: file && Buffer.from(file, 'latin1'), about: Buffer.from(about, 'latin1') })));
  }
  count = kept.length;
  copyFileSync('dist/index.html', join(site, 'index.html'));
  keepPieces(site, 'standard', kept);
  check('without files all houses are modelled here', count > 300 && modelled.fetched === 0 && !errors.length, `${count} houses, ${modelled.counts} ${errors.join()}`);
  await page.context().close();
}

// ---------- Fetched. held: files that do not come before they are let go; lost: files that never come.
const held = new Map(), lost = new Set(), asked = [];
let holding = false;
const { page, errors, said } = await open(QUERY, async (p) => {
  await p.route((url) => url.pathname === '/', (route) => route.fulfill({ contentType: 'text/html', body: readFileSync(join(site, 'index.html')) }));
  await p.route('**/baked/houses*/**', async (route) => { // the worker's requests too
    const name = new URL(route.request().url()).pathname.slice(1);
    asked.push(name);
    if (holding) await new Promise((r) => { held.set(name, r); });
    if (lost.has(name)) await route.fulfill({ status: 404 }); else await route.fulfill({ body: readFileSync(join(site, name)) });
  });
  await p.route('**/baked/houses.standard.*', (route) => route.fulfill({ body: readFileSync(join(site, new URL(route.request().url()).pathname)) }));
});
await gameReady(page);
/** Of every house with a fine and a far version: how far away it is, whether the fine one is in memory, and which of them is shown. */
const pieces = () => page.evaluate(() => {
  const { ctx } = window.__game, all = new Set();
  ctx.scene.traverse((m) => { if (m.userData.piece) all.add(m.userData.piece); });
  return [...all].map((piece) => {
    const lead = piece.entries?.find((e) => e.leads), center = lead?.sphere.center.clone().applyMatrix4(lead.object.matrixWorld);
    const shown = (coarse) => piece.entries.some((e) => (e.minDist > 0) === coarse && e.object.layers.mask);
    return lead ? { name: lead.object.name, away: center.distanceTo(ctx.camera.position) - lead.sphere.radius, reach: lead.maxDist, here: piece.here, stub: piece.geometries.some((g, k) => piece.far[k] && g.attributes.position.count === 1), fine: shown(false), coarse: shown(true) } : { name: 'not placed' };
  });
});
const names = (list) => list.slice(0, 5).map((p) => `${p.name} ${Math.round(p.away)} m`).join(', ');
{
  const now = await houses(page), all = await pieces(), sizes = Object.entries(now.found).filter(([, h]) => h.here), wrong = sizes.filter(([name, h]) => String(h.size) !== String(modelled.found[name]?.size));
  check('with files none is modelled', now.fetched === count && !errors.length, `${now.fetched} of ${count} ${errors.join()}`);
  check('and it is the same city', now.counts === modelled.counts, `${now.counts}, modelled ${modelled.counts}`);
  check('the fine shapes are those that are modelled', sizes.length > 50 && !wrong.length, `${sizes.length} compared, ${wrong.slice(0, 5).map(([n]) => n).join(', ')}`);
  const close = all.filter((p) => p.away < p.reach), far = all.filter((p) => p.away > p.reach + 700);
  check('at the start every near house is fine', close.length > 50 && close.every((p) => p.here && p.fine && !p.coarse), names(close.filter((p) => !p.fine)));
  check('and those far away are not in memory', far.length > 50 && far.every((p) => p.stub && !p.fine), names(far.filter((p) => !p.stub)));
  check('nor were they fetched', new Set(asked).size === asked.length && asked.length < all.length - far.length + 1, `${asked.length} files, ${all.length} houses`);
}

// ---------- Somewhere else, with a slow connection, and one file that never comes.
const until = (what, arg) => page.waitForFunction(what, arg, { timeout: 120_000 });
const placed = () => until(() => { // the camera has arrived, and what it sees was sorted for the new place
  const { ctx } = window.__game, { x, y, z } = ctx.camera.position, at = `${x.toFixed(1)} ${y.toFixed(1)} ${z.toFixed(1)}`;
  window.__still = window.__at === at && ctx.mode === 'ride' ? (window.__still ?? 0) + 1 : 0; window.__at = at;
  return window.__still > 10;
});
holding = true;
await page.evaluate(() => window.__game.land(-1500, -700));
await placed();
{
  const near = (await pieces()).filter((p) => p.away < p.reach && !p.here);
  check('until a house has come its far version stands there', near.length > 5 && near.every((p) => p.coarse && !p.fine), `${near.length} on the way, ${names(near.filter((p) => !p.coarse || p.fine))}`);
  check('and its file was asked for', held.size >= near.length, `${held.size} files`);
}
const [first] = held.keys();
lost.add(first);
holding = false;
for (const go of held.values()) go();
await until(() => { let all = true; window.__game.ctx.scene.traverse((m) => { const e = m.userData.piece?.entries?.find((p) => p.leads); if (e && !m.userData.piece.here && e.object.matrixWorld && e.sphere.center.clone().applyMatrix4(e.object.matrixWorld).distanceTo(window.__game.ctx.camera.position) - e.sphere.radius < e.maxDist) all = false; }); return all; });
await placed();
{
  const all = await pieces(), close = all.filter((p) => p.away < p.reach), behind = all.filter((p) => p.away > p.reach + 700), now = await houses(page);
  const wrong = Object.entries(now.found).filter(([name, h]) => h.here && String(h.size) !== String(modelled.found[name]?.size));
  check('then the fine one does, also where the file never came', close.length > 5 && close.every((p) => p.here && p.fine && !p.coarse) && !wrong.length, `${close.length} houses, ${names(close.filter((p) => !p.fine))} ${wrong.map(([n]) => n)}`);
  check('that one was modelled here, and the console says so', asked.filter((n) => n === first).length === 2 && said.filter((t) => t.includes('modelling a house here')).length === 1, said.filter((t) => t.includes('[baked]')).join(' | '));
  check('the houses left behind are out of memory again', behind.length > 50 && behind.every((p) => p.stub && !p.here), names(behind.filter((p) => !p.stub)));
  check('nothing failed', !errors.length && !(await page.evaluate(() => window.__game.errors.length)), errors.join());
}
rmSync(site, { recursive: true, force: true });
await finish();
