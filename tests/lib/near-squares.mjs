// Squares of finished houses (src/core/near-pieces.js) are the same houses as those the browser builds itself: also one whose file never comes, which is built alone. Each is in memory only while the rider is near.
// For tests/near-estates.mjs and tests/near-city.mjs. group: of the files; feature: the name of the group of meshes in the scene; query: with what the game opens, far away from the largest square, at `start` [x, z];
// city(page): what the rest of the game reads off these houses: { houses: how many, fetched: squares, plain: [text of each house], doors, meshes }.
import { copyFileSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { gunzipSync } from 'node:zlib';
import { keepHouses, keepPieces, keptHouses } from '../../scripts/keep-baked.mjs';
import { decode } from '../../src/core/pieces.js';
import { gameReady } from './frames.mjs';
import { check, finish, open } from './loading-page.mjs';

export async function nearSquares({ group, feature, query, start, city }) {
  const QUERY = `?ride&x=${start[0]}&z=${start[1]}&t=13&only=${query}`, site = mkdtempSync(join(tmpdir(), `near-${group}-`));

  // ---------- Built here, and kept as scripts/bake.mjs does it.
  let built, tiles;
  {
    const { page, errors } = await open(QUERY, keepHouses);
    await gameReady(page);
    built = await city(page);
    const kept = (await keptHouses(page)).filter((h) => h.group === group);
    tiles = kept.filter((h) => h.file).map((h) => ({ ...decode(gunzipSync(h.about)), shape: decode(gunzipSync(h.file))[0] }));
    copyFileSync('dist/index.html', join(site, 'index.html'));
    keepPieces(site, 'standard', kept);
    check('without files all houses are built here', tiles.length > 30 && built.houses > 1000 && built.fetched === undefined && !errors.length, `${built.houses} houses in ${tiles.length} squares ${errors.join()}`);
    await page.context().close();
  }

  // ---------- Fetched.
  const asked = [];
  let lost = false, held = null; // held: files that are on their way until somebody calls these
  const { page, errors, said } = await open(QUERY, async (p) => {
    await p.route((url) => url.pathname === '/', (route) => route.fulfill({ contentType: 'text/html', body: readFileSync(join(site, 'index.html')) }));
    await p.route(`**/baked/${group}/**`, async (route) => {
      const name = new URL(route.request().url()).pathname.slice(1);
      asked.push(name);
      if (held) await new Promise((go) => { held.push(go); });
      await route.fulfill(lost ? { status: 404 } : { body: readFileSync(join(site, name)) });
    });
    await p.route(`**/baked/${group}.standard.*`, (route) => route.fulfill({ body: readFileSync(join(site, new URL(route.request().url()).pathname)) }));
  });
  await gameReady(page);
  await page.evaluate((name) => {
    window.__squares = window.__game.ctx.scene.getObjectByName(name).children.map((m) => m.userData.piece).filter(Boolean);
    /** Of each square: is it in memory, how many corners, how far away is it, does perf.js watch it, is it tall (then it is in view from kilometres away), and is it shown? */
    window.__look = () => window.__squares.map(({ here, geometries: [g], entries }) => {
      const [e] = entries ?? [];
      return { here, corners: g.attributes.position.count, watched: !!e, tall: !!e?.tall, away: g.boundingSphere.center.distanceTo(window.__game.ctx.camera.position) - g.boundingSphere.radius, shown: !!e?.object.layers.mask };
    });
  }, feature);
  const squares = () => page.evaluate(() => window.__look());
  {
    const now = await city(page), all = await squares(), other = now.plain.findIndex((text, i) => text !== built.plain[i]);
    check('with files none is built', now.fetched === tiles.length && all.length === tiles.length && !errors.length, `${now.fetched} of ${tiles.length} ${errors.join()}`);
    check('and it is the same city', now.houses === built.houses && now.meshes === built.meshes && now.doors === built.doors, `${now.houses} houses, ${now.meshes} meshes, built ${built.houses}, ${built.meshes}`);
    check('every other feature reads the same off each house', other < 0 && now.plain.length === built.plain.length, other < 0 ? '' : `${now.plain[other]}, built: ${built.plain[other]}`);
    check('far away from them they are not in memory', all.filter((s) => !s.here && s.corners === 1).length > all.length / 2 && asked.length === all.filter((s) => s.here).length, `${asked.length} of ${all.length} fetched`);
    check('each has somebody who has it fetched', all.every((s) => s.watched), `${all.filter((s) => !s.watched).length} do not`);
  }

  // ---------- In the middle of them.
  const until = (what, arg) => page.waitForFunction(what, arg, { timeout: 240_000 });
  /** Back to where the game began, and round in a circle there: what was near is let go of once the rider has moved. */
  const leave = () => page.evaluate((at) => { window.__game.land(...at); window.__game.player.autopilot = { throttle: 1, steer: 1 }; }, start);
  const [x, , z] = tiles.reduce((a, b) => (b.shape.index.length > a.shape.index.length ? b : a)).parts[0].sphere;
  await page.evaluate(([to, by]) => { window.__game.player.autopilot = null; window.__game.land(to, by); }, [x, z]);
  await until(() => { const { ctx } = window.__game, near = window.__look().filter((s) => s.away < 300); return ctx.mode === 'ride' && near.length && near.every((s) => s.here && s.shown); });
  check('where one lands they are there', true, `${(await squares()).filter((s) => s.here).length} squares in memory`);
  const around = (await squares()).flatMap((s, i) => (s.away < 300 && !s.tall ? [i] : []));
  await leave();
  await until((list) => { const all = window.__look(); return list.every((i) => !all[i].here && all[i].corners === 1); }, around);
  check('and they are let go of when the rider has left', around.length > 0, `${around.length} squares`);

  // ---------- Somebody is there before the files: the plain houses of sky-far-city.js stand in for them, also close by.
  /** How many pixels they change, looking over the square from a little way off. */
  const standIns = () => page.evaluate(([to, by]) => {
    const { ctx } = window.__game, { renderer, scene, camera } = ctx, boxes = scene.getObjectByName('sky-far-city'), gl = renderer.getContext(), ground = ctx.farGround ?? ctx.heightAt, shots = [];
    camera.position.set(to, ground(to, by + 250) + 90, by + 250); camera.lookAt(to, ground(to, by), by); camera.updateMatrixWorld();
    const { drawingBufferWidth: w, drawingBufferHeight: h } = gl, near = boxes.children.filter((m) => m.visible && m.geometry.boundingBox.distanceToPoint(camera.position) < 300), all = boxes.children.filter((m) => m.visible);
    for (const show of [near, []]) {
      for (const m of all) m.visible = show.includes(m);
      window.__render.call(renderer, scene, camera); // drawing is off
      gl.readPixels(0, 0, w, h / 2, gl.RGBA, gl.UNSIGNED_BYTE, shots[shots.push(new Uint8Array(4 * w * (h / 2))) - 1]); // the lower half: what is near
    }
    for (const m of all) m.visible = true;
    return shots[0].reduce((n, v, i) => n + (i % 4 === 0 && Math.abs(v - shots[1][i]) > 6), 0);
  }, [x, z]);
  await until(() => window.__game.ctx.scene.getObjectByName('sky-far-city').children.length > 20);
  held = [];
  await page.evaluate(([to, by]) => { window.__game.player.autopilot = null; window.__game.land(to, by); }, [x, z]);
  await until(([to, by]) => window.__game.ctx.scene.getObjectByName('sky-far-city').children.some(({ visible, name, geometry: { boundingBox: b } }) => visible && name === 'instead of a square' && b.min.x < to && b.max.x > to && b.min.z < by && b.max.z > by), [x, z]);
  const instead = await standIns();
  check('until they have come, plain houses stand there', instead > 500, `${instead} pixels`);
  for (const go of held.splice(0)) go();
  held = null;
  await until(() => window.__look().filter((s) => s.away < 300).every((s) => s.here && s.shown) && !window.__game.ctx.scene.getObjectByName('sky-far-city').children.some((m) => m.visible && m.name === 'instead of a square')); // the others come one a frame
  check('and when all have come, none of these stands in them', true);
  await leave();
  await until((list) => { const all = window.__look(); return list.every((i) => !all[i].here) && !window.__game.ctx.loading.waiting().length; }, around); // or the files of the squares here would be missed below

  // ---------- No file comes any more: a square is built alone, and is the same as when all are built together. Every so many of them.
  lost = true;
  const EACH = 12, AT_ONCE = 12, some = tiles.keys().filter((i) => i % EACH === 5).toArray(), wrong = [];
  const differs = (a, b, by) => a.length !== b?.length || a.some((v, i) => Math.abs(v - b[i]) > by);
  for (let from = 0; from < some.length; from += AT_ONCE) {
    const now = some.slice(from, from + AT_ONCE);
    await page.evaluate((list) => {
      window.__alone = {};
      for (const i of list) {
        const piece = window.__squares[i];
        piece.drop(() => {});
        let shapes = piece.shapes; // one may still be on its way from the landing. The game puts them into the scene in one of the next frames, and then they are on the graphics card only
        Object.defineProperty(piece, 'shapes', { configurable: true, get: () => shapes, set(to) { shapes = to; if (to) window.__alone[i] = structuredClone(to[0]); } });
        if (shapes) window.__alone[i] = structuredClone(shapes[0]);
        piece.want();
      }
    }, now);
    for (const i of now) {
      const alone = await page.evaluate(async (n) => {
        const end = performance.now() + 120_000;
        while (!window.__alone[n] && performance.now() < end) await new Promise((r) => { setTimeout(r, 20); });
        const { attributes, index } = window.__alone[n] ?? {};
        return attributes && { index: [...index], ...Object.fromEntries(Object.entries(attributes).map(([name, { array }]) => [name, [...array]])) };
      }, i);
      const { key, parts, shape: { attributes, index } } = tiles[i], all = { index, ...Object.fromEntries(Object.entries(attributes).map(([name, { array }]) => [name, array])) };
      const bad = Object.keys(all).filter((name) => !alone || differs(all[name], alone[name], name === 'position' || name === 'aTall' ? 0.002 : 0));
      if (bad.length) wrong.push(`${key} at ${parts[0].sphere.map(Math.round)}: ${bad} (${alone?.index.length} of ${index.length})`);
    }
  }
  check('a square built alone is the same', some.length > 20 && !wrong.length, `${some.length} compared${wrong.length ? `, ${wrong.length} are not: ${wrong.slice(0, 8).join('; ')}` : ''}`);
  check('the console says so', said.filter((t) => t.includes(`modelling a house here (${feature})`)).length > some.length / 2, said.filter((t) => t.includes('[baked]')).slice(0, 3).join(' | '));
  check('nothing failed', !errors.length && !(await page.evaluate(() => window.__game.errors.length)), errors.join());
  rmSync(site, { recursive: true, force: true });
  await finish();
}
