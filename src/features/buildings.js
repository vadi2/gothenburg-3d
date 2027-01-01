// Buildings: extruded footprints with procedural facades and pitched roofs, one mesh per 400 m tile.
//
// A worker makes the geometry while the next features build (core/worker-buildings.js runs buildings/extrude.js).
// All facade detail is drawn in the fragment shader (buildings/facade-shader.js), so a wall is still just one quad.
// The rest is in src/buildings/: what a house is (classify.js), its colours, roofs, openings and what is fixed to its walls.
import { findLanes } from '../buildings/garage-lanes.js';
import { groundParts } from '../buildings/ground-parts.js';
import { housesAcross } from '../buildings/houses-across.js';
import { flatToXZArray } from '../core/geo.js';
import { heightField, onGrid } from '../core/height-field.js';
import { createPiece, keepTiles, piecesOf, shapeOf } from '../core/near-pieces.js';
import { markTall } from '../core/tall-fog.js';
import { loadPassages } from './passages.js';
import { applyChanges, watchChanges } from '../buildings/changes.js';
import { colourRoofs } from '../buildings/roof-colours.js';
import { settleHeights } from '../buildings/classify.js';
import { stepCityRows } from '../buildings/stepped-rows.js';
import { facadeMaterial, WALL_PHOTOS } from '../buildings/wall-material.js';
import { toGeometry, TileBuffer } from '../buildings/tile-buffer.js';
import { extruder, tileOf } from '../buildings/extrude.js';
import { balcony, balconySlab, roundBalcony, glassBalcony, ironBalcony, stepModel, canopy } from '../buildings/attached.js';
import { PLAIN, F_RAISED } from '../buildings/styles.js';
import { STACK } from '../buildings/roofs.js';

export default {
  name: 'buildings',
  order: 10,
  async init(ctx) {
    const { THREE } = ctx;
    const farLanes = ctx.load('far-lanes').then(({ lanes }) => lanes, (err) => { console.warn('[buildings] no lanes for the garages farthest out:', err.message); return []; }); // asked for now, so that it does not hold up the houses
    const { buildings } = await ctx.load('buildings');
    const { cols, rows, cell, x0, z0, h, fine } = ctx.terrain ?? {}, grid = h ? { cols, rows, cell, x0, z0, h, fine } : null;
    const landmarks = [...(ctx.modelled ?? []), ...(ctx.openSites ?? [])]; // no longer in the list, but no door may open onto their walls
    const finished = await piecesOf('city'), found = finished.get('common'), list = [buildings.length, buildings.filter((b) => b.open).length, landmarks.length].join();
    const common = found?.list === list ? found : null; // built when the site was published, from the same list of houses: near-pieces.js
    finished.delete('common');
    const keep = globalThis.__keepHouse && !found ? watchChanges(buildings) : null;
    if (common) applyChanges(buildings, common.changes);
    else await ctx.load('roofs').then((roofs) => colourRoofs(buildings, roofs), (err) => console.warn('[buildings] no roof colours:', err.message)); // houses without them are still houses
    const passages = await loadPassages(ctx);
    ctx.progress('Building the houses');
    if (!common) {
      settleHeights(ctx, buildings);
      await Promise.all([ctx.load('roads'), farLanes]).then(([{ segments }, far]) => findLanes(buildings, segments, far), (err) => console.warn('[buildings] no streets for the garages:', err.message)); // they open at either end then
      // Across the edge of the height grid the ground is another one later on, up to 2 m lower: the walls go down to it.
      if (grid) for (const b of buildings) if (b.r[0].some((v, i, r) => i % 2 === 0 && !onGrid(grid, v / 10, -r[i + 1] / 10))) b.deep ??= 3;
    }
    const changes = keep?.();
    // Colliders (outer ring only; passages.js opens the courtyards and gateways).
    for (const b of buildings) if (!b.open) ctx.addCollider(flatToXZArray(b.r[0]), 'building', b);
    for (const b of buildings) for (const o of groundParts(b)) ctx.addCollider(flatToXZArray(o.r[0]), 'building', o);

    // The sky as physically based materials mirror it, borrowed for the window glass (one texture, kept up to date by sky-env.js).
    const mirror = new THREE.MeshStandardMaterial();
    ctx.sky?.reflect?.(mirror);
    const mat = facadeMaterial(THREE, ctx.sky?.uniforms?.lamps ?? { value: 0 }, mirror.envMap, ctx.quality === 'cinematic', ctx.materials.use(WALL_PHOTOS), housesAcross(ctx.later));
    const group = new THREE.Group();
    group.name = 'buildings';
    const add = (tile, into = group) => {
      const m = new THREE.Mesh(tile.geometries?.[0] ?? toGeometry(THREE, tile), mat);
      if (tile.geometries) m.userData.piece = tile;
      m.castShadow = true; m.receiveShadow = true;
      m.userData.depthFirst = true;
      into.add(m);
    };
    /** Walls, roofs and balconies, as the extruder lists them. A tile may also be one of near-pieces.js. */
    const draw = (into, { tiles, stacks, glazed, irons }) => {
      tiles.forEach((t) => add(t, into));
      const colour = (hex) => new THREE.Color(hex);
      if (stacks.length) {
        const [square, round] = byCorners(stacks);
        into.add(addNearby(ctx, mat, 'balconies', square, BALCONY_DIST, (b) => balcony(b, 1.25)));
        into.add(addNearby(ctx, mat, 'balcony slabs', square, SLAB_DIST, (b) => balconySlab(b, 1.25, colour('#a5a198'), colour('#5d6163')), false));
        if (round.length) {
          into.add(addNearby(ctx, mat, 'round balconies', round, BALCONY_DIST, (b) => roundBalcony(b, 1.25)));
          into.add(addNearby(ctx, mat, 'round balcony slabs', round, SLAB_DIST, (b) => roundBalcony(b, 1.25, colour('#a5a198'), colour('#5d6163')), false));
        }
      }
      if (glazed.length) {
        const part = (m, name, panes) => addNearby(ctx, m, name, glazed, BALCONY_DIST, (b) => glassBalcony(b, 1.6, panes, colour('#ffffff'), colour('#8a8f92')));
        const glass = new THREE.MeshLambertMaterial({ vertexColors: true, color: '#a9bfc6', transparent: true, opacity: 0.42, side: THREE.DoubleSide, depthWrite: false });
        into.add(part(new THREE.MeshLambertMaterial({ vertexColors: true }), 'glazed balconies', false), part(glass, 'balcony panes', true));
      }
      if (irons.length) into.add(addNearby(ctx, mat, 'iron balconies', irons, IRON_DIST, ironBalcony));
    };
    add(new TileBuffer(1).arrays()); // empty, but it lets the shader compile while the worker builds
    // Don't draw the city behind the opaque loading screen: updates only start once loading is over.
    group.visible = false;
    let shown = false;
    ctx.onUpdate(() => { if (!shown) shown = group.visible = true; });
    ctx.scene.add(group);

    let cut = null;
    /** The houses as they are drawn: the rows of garages on a slope in pieces. */
    const drawn = () => (cut ??= grid ? stepCityRows(buildings, heightField(grid).heightAt) : buildings);
    /** The walls and all that hangs on them, of these houses. */
    const extrude = (houses) => {
      const runs = new Map(); // number of the house -> the streets through it
      houses.forEach((b, i) => { const e = passages.byBuilding.get(b.of ?? b); if (e?.runs.length) runs.set(i, e.runs); });
      return extrudeInWorker({ buildings: houses, grid, runs, landmarks }).catch((err) => {
        console.warn(`buildings worker: ${err.message || 'did not start'}; building on the main thread`);
        return extruder.build({ THREE, heightAt: grid ? heightField(grid).heightAt : () => 0 }, houses, runs, landmarks);
      });
    };
    const keysOf = (houses) => [...new Set(houses.map(tileOf))]; // in the order of the extruder's tiles
    /** As a file has it, also with the heights by which tall houses stay in view. */
    const finish = (tile) => {
      const geometry = toGeometry(THREE, tile), marking = markTall(geometry, new THREE.Matrix4(), ctx.heightAt);
      while (!marking.next().done);
      return shapeOf(geometry);
    };
    /** Should a file not come, its square is built here, with the houses round it: they decide where walls and doors are. */
    const again = async (key) => {
      const corners = drawn().filter((b) => tileOf(b) === key).flatMap((b) => b.r[0]);
      const [e0, e1, n0, n1] = [0, 1].flatMap((k) => { const at = corners.filter((v, i) => i % 2 === k); return [Math.min(...at) - AROUND, Math.max(...at) + AROUND]; });
      const around = drawn().filter(({ r: [ring] }) => ring.some((e, i) => i % 2 === 0 && e >= e0 && e <= e1 && ring[i + 1] >= n0 && ring[i + 1] <= n1)), tile = (await extrude(around)).tiles[keysOf(around).indexOf(key)];
      ctx.buildings.press?.(tile.position);
      return [finish(tile)];
    };
    const built = common ? Promise.resolve({ ...common.built, tiles: Array.from(finished.values(), ({ file, parts, key }) => Object.assign(createPiece('buildings', file, parts, () => again(key)), { key: `city ${key}` })) }) // key: for sky-far-city.js
      : extrude(drawn()).then(({ hung, gateTops, ...made }) => {
        const number = new Map(buildings.map((b, i) => [b, i]));
        return { ...made, hung: hung.map((v, i) => (i % 4 ? v : number.get(drawn()[v].of ?? drawn()[v]))), gateTops: [...gateTops] };
      });
    if (keep) {
      // Copied at once: shops take away what stands in their way.
      const all = built.then(({ tiles, ...rest }) => ({ tiles, rest: structuredClone(rest) }));
      ctx.later('finished houses', async ({ until }) => {
        const { tiles, rest } = await all;
        await until(() => Object.values(ctx.buildings.found).every(Boolean)); // and bridges.js has pressed down what stands in its way
        await keepTiles('city', tiles.map(finish), keysOf(drawn()), { list, changes, built: rest, found: ctx.buildings.found });
      }, { standard: true });
    }
    const ready = built.then(({ tiles, stacks, glazed, irons, doorsteps, canopies, entrances, edges, walls, hung, ramps, gateTops, stats }) => {
      group.clear();
      draw(group, { tiles, stacks, glazed, irons });
      if (doorsteps.length) group.add(addNearby(ctx, mat, 'doorsteps', doorsteps, STEPS_DIST, stepModel));
      if (canopies.length) {
        const roofs = addNearby(ctx, mat, 'canopies', canopies, CANOPY_DIST, canopy);
        group.add(roofs);
        // Shops open later than this, and some take over a wall with an entrance: no canopy through their sign.
        let done = false;
        ctx.onUpdate(() => {
          if (done || !ctx.shops) return;
          done = true;
          const taken = new Set(), key = (x, z) => Math.floor(x / 12) * 65536 + Math.floor(z / 12);
          for (const s of ctx.shops) for (const i of [-1, 0, 1]) for (const k of [-1, 0, 1]) taken.add(key(s.x + i * 6, s.z + k * 6));
          roofs.userData.drop((x, z) => taken.has(key(x, z)));
        }, 'buildings');
      }
      for (const ring of ramps) ctx.addCollider(Float64Array.from(ring), 'ramp');
      ctx.buildings.entrances = entrances;
      ctx.buildings.edges = edges;
      ctx.buildings.walls = walls;
      ctx.buildings.hung = new Map();
      for (let i = 0; i < hung.length; i += 4) { const b = buildings[hung[i]], own = ctx.buildings.hung.get(b); if (own) own.push(hung.subarray(i + 1, i + 4)); else ctx.buildings.hung.set(b, [hung.subarray(i + 1, i + 4)]); }
      ctx.buildings.gateTops = new Map(gateTops.map(([i, y]) => [buildings[i], y]));
      Object.assign(ctx.stats, stats, common && { cityFetched: tiles.length });
    });
    ctx.background('buildings', ready);
    /** `group` is empty until the promise `ready` is fulfilled, which also brings `entrances` (x, z of every door), `edges` (roof edges round Haga Nygata), `walls`, see extrude.js, `hung` (house -> what its look hangs before its walls at the height of a shop's name, [x, z, metres to either side] each), and `gateTops` (house with gateways -> how high they may reach); `data` is final at once.
     * `drawn()`: `data` with the rows of garages on a slope in pieces, each with `of`, its row (stepped-rows.js).
     * `draw` puts more houses, as the extruder makes them, into a group of another feature (eastern-estates.js).
     * `near`: the squares of houses are in memory only while the rider is near, and nobody can read all corners of the city. Whoever picks walls by their look (house-kit.js, sky-facades.js) keeps what it found in `found`,
     * under its name, with null there from its init on until then: it goes into the file, and is there at once the next time. */
    ctx.buildings = { group, data: buildings, drawn, ready, draw, near: !!common, found: common?.found ?? {} };
    ctx.stats.buildings = buildings.length;
  },
};

function extrudeInWorker(job) {
  return new Promise((resolve, reject) => {
    const worker = new Worker(new URL('../core/worker-buildings.js', import.meta.url), { type: 'module' });
    worker.onmessage = ({ data }) => { worker.terminate(); resolve(data); };
    worker.onerror = (err) => { worker.terminate(); reject(err); };
    worker.postMessage(job);
  });
}

const AROUND = 1500;         // dm round a square: no house further away has a say in how those within it look
const BALCONY_DIST = 600;    // m, beyond this a balcony is about a pixel high
const SLAB_DIST = 260;       // the slab under it and its handrail
const STEPS_DIST = 200;
const IRON_DIST = 260;
const CANOPY_DIST = 500;

/** The stacks with square corners and those with rounded ones, which extrude.js gives a negative width. */
function byCorners(stacks) {
  const lists = [[], []];
  for (let i = 0; i < stacks.length; i += STACK) {
    const one = stacks.slice(i, i + STACK), round = one[5] < 0;
    one[5] = Math.abs(one[5]); lists[Number(round)].push(...one);
  }
  return lists.map((l) => new Float32Array(l));
}

/**
 * All balconies (or all doorsteps) share one small instanced mesh that holds only those around the camera,
 * refilled when it has moved on. There are tens of thousands in the city; as geometry they would cost 100 ms of
 * loading. `build` draws one of them into a TileBuffer, from x = -1 to 1 along the wall and z outwards. `tinted`: each in the colour the list gives it; the others,
 * which hold up a tinted part, leave the shadow to that.
 */
function addNearby(ctx, mat, name, data, dist, build, tinted = true) {
  const { THREE, camera } = ctx;
  const t = new TileBuffer(64);
  t.setColor(new THREE.Color(1, 1, 1)); t.setFac(PLAIN, 0, 1, F_RAISED);
  build(t);
  let cap = 0, mesh = null;
  const holder = new THREE.Group();
  holder.name = name;
  const geometry = toGeometry(THREE, t.arrays()), last = new THREE.Vector3(Infinity, 0, 0);
  function allocate(n) {
    if (mesh) { holder.remove(mesh); mesh.dispose(); }
    cap = Math.ceil(n * 1.5) + 256;
    mesh = new THREE.InstancedMesh(geometry, mat, cap);
    mesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(cap * 3), 3);
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); mesh.instanceColor.setUsage(THREE.DynamicDrawUsage);
    mesh.frustumCulled = false;
    mesh.userData.noTile = true;
    mesh.castShadow = !mat.transparent && tinted; mesh.receiveShadow = true;
    holder.add(mesh);
  }
  holder.userData.drop = (test) => {
    for (let i = 0; i < data.length; i += STACK) if (test(data[i], data[i + 2])) data[i + 7] = 0;
    last.x = Infinity;
  };
  allocate(0); // now, so that boot compiles its shader
  const near = [];
  ctx.onUpdate(() => {
    if (camera.position.distanceToSquared(last) < 50 * 50) return;
    last.copy(camera.position);
    const { x: cx, y: cy, z: cz } = last;
    near.length = 0;
    let n = 0;
    for (let i = 0; i < data.length; i += STACK) {
      const x = data[i] - cx, y = data[i + 1] - cy, z = data[i + 2] - cz;
      if (x * x + y * y + z * z < dist * dist) { near.push(i); n += data[i + 7]; }
    }
    if (n > cap) allocate(n);
    const m = mesh.instanceMatrix.array, c = mesh.instanceColor.array;
    let k = 0;
    for (const i of near) {
      const dx = data[i + 3], dy = data[i + 4], w = data[i + 5];
      for (let f = 0; f < data[i + 7]; f++, k++) {
        const o = k * 16;
        // Columns: along the wall (scaled to the half width), up, out of the wall, position.
        m[o] = dx * w; m[o + 1] = 0; m[o + 2] = -dy * w; m[o + 3] = 0;
        m[o + 4] = 0; m[o + 5] = 1; m[o + 6] = 0; m[o + 7] = 0;
        m[o + 8] = dy; m[o + 9] = 0; m[o + 10] = dx; m[o + 11] = 0;
        m[o + 12] = data[i]; m[o + 13] = data[i + 1] + f * data[i + 6]; m[o + 14] = data[i + 2]; m[o + 15] = 1;
        for (let q = 0; q < 3; q++) c[k * 3 + q] = tinted ? data[i + 8 + q] : 1;
      }
    }
    mesh.count = n;
    mesh.instanceMatrix.clearUpdateRanges(); mesh.instanceMatrix.addUpdateRange(0, n * 16); mesh.instanceMatrix.needsUpdate = true;
    mesh.instanceColor.clearUpdateRanges(); mesh.instanceColor.addUpdateRange(0, n * 3); mesh.instanceColor.needsUpdate = true;
  }, name);
  return holder;
}
