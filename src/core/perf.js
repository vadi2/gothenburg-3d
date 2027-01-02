// Frame-rate work that needs no cooperation from features. Runs after every feature has built its meshes, and
// then looks for new meshes about once a second:
//  1. City-wide merged meshes (roads, land use, ...) and static InstancedMeshes (lamps, trees, ...) are split
//     into square tiles, so three.js can frustum-cull them in both the main and the shadow pass.
//  2. Tiles that are lost in the fog, or whose instances would only be a few pixels big, are skipped.
//  3. Sun shadows are drawn in two cascades that move in whole texels (sun-shadow.js).
//  4. Moving InstancedMeshes are drawn through copies that hold only the visible instances (perf-instances.js).
//  5. In large groups three.js does not even look at meshes that are hidden, by 2 or by a feature, and a group that has not moved does
//     not make its children work out their matrices again (skip-hidden.js).
//  6. Large and high-DPI screens get fewer pixels while the frame rate is poor (sharpness.js).
//  7. Walls close by are drawn as bare depth first, so that no colour is worked out for what they hide (depth-first.js).
//  8. Finely modelled houses far away are drawn in a coarse version (far-models.js).
//  9. What is tall stays in view beyond the fog (tall-fog.js).
// 10. The fine shapes of our landmark houses, and houses and yards by the square, are in memory only while the rider is near (near-pieces.js).
// 11. So is every other shape that has a file (stock.js).
// 12. The matrices of instances that stand still are kept in less memory (slim-instances.js).
// Feature code keeps its own mesh: tiles are children of it that read its material and shadow flags live.
// If a feature later rewrites instance matrices/colours/count or swaps the geometry, the mesh is un-tiled.
//
// Opt out per mesh with `mesh.userData.noTile = true`. InstancedMeshes with per-instance geometry attributes
// are left alone, as they may be moved by a shader. `userData.maxDist` (m) hides a mesh beyond that distance.
// `userData.onCard = true` besides noTile: it never changes, and nobody reads its numbers while riding. Only the graphics card keeps them (one-copy.js).
// `?perf=off` disables everything, for A/B measurements.
import * as THREE from 'three';
import { installSunShadow, swapSun } from './sun-shadow.js';
import { MOVING_LAYER, SHADOW_LAYER, apparentSize, canCompact, compactInstances } from './perf-instances.js';
import { isIn, skipHidden } from './skip-hidden.js';
import { joinWhenRead, splitTiles } from './tile-split.js';
import { createSharpness } from './sharpness.js';
import { GAP, keepStock, stockMarks, takeStock } from './stock.js';
import { depthFirst } from './depth-first.js';
import { FAR, coarse } from './far-models.js';
import { LINGER, hasPieces, late, nextArrived, piecesOf, someArrived, unanswered } from './near-pieces.js';
import { oneCopy } from './one-copy.js';
import { packed, shared, toAttribute } from './pack-geometry.js';
import { CODED, LAID } from './ribbons.js';
import { makeWhenRead, slimInstances } from './slim-instances.js';
import { CLEAR, HANDOVER, SIGHT, markTall } from './tall-fog.js';

const TILE = 250;            // m, instances (merged geometry: tile-split.js)
const MIN_VERTS = 15000, MIN_INSTANCES = 400;
const MIN_TRIS = 10000;      // fewer instances are worth tiling too when they add up to this many triangles
const MIN_SPREAD = 400;      // m; smaller meshes are culled well enough as a whole
const ROUNDS = 8;            // looks after which every tile was looked at, also those that the distance cannot have changed: some move, some are taken out
const LOOSE = new Set(['roads', 'pitches', 'cemetery-wall', 'cemetery-gate']); // meshes with every corner once per triangle, if they have no index
const MANY = 16;             // children that make a group worth watching, also if none of them is ever culled here
const FLYING = 4;            // shapes that come back in one frame seen from the air: after a ride hundreds are missing, and one rises only as they come
const IDLE = 5;              // frames in which nothing was left to fold: what stands round the player can be unfolded
const SHADOW_ONLY = [1 << SHADOW_LAYER, 1 << MOVING_LAYER];
const MIN_PIXELS = { standard: 3, cinematic: 1 };        // skip instances smaller than this (measured at 720 px height, 60° fov)
const PX = 720 / (2 * Math.tan(Math.PI / 6));

const off = () => new URLSearchParams(location.search).get('perf') === 'off';

/** Call after each feature, before compiling its shaders. */
export function prepareScene(ctx) {
  if (!off()) swapSun(ctx);
}

export function optimiseScene(ctx, warm) {
  const stats = { tiledMeshes: 0, tiles: 0, untiled: 0, compacted: 0, farModels: 0, slimmed: 0 };
  ctx.stats.perf = stats;
  if (off()) return;
  const { scene, camera, renderer } = ctx;
  const minPixels = MIN_PIXELS[ctx.quality];
  scene.updateMatrixWorld(true);
  const shadow = installSunShadow(ctx);

  const tiled = [];  // {mesh, tiles, mask, same()}
  const culled = []; // {object, sphere, maxDist, mask, minDist, until: how far the camera has to go before it may change, piece: of near-pieces.js, leads: is it the one that has it fetched}
  const fine = [];   // meshes with userData.farVersion whose far version has not been asked for yet
  const unmeasured = []; // of `culled`, those that may be tall
  const compacted = [];
  const hidden = skipHidden(scene);
  const walls = depthFirst();
  const seen = new WeakSet();
  if (shadow) shadow.onCascade = (i, frustum, layers) => {
    if (!i) hidden.shadows();
    for (const c of compacted) c.cascade(i, frustum, layers);
  };
  const { shadowMap } = renderer, cast = shadowMap.render;
  shadowMap.render = (...args) => { cast.apply(shadowMap, args); hidden.picture(); };
  ctx._drawn = () => hidden.end();

  const smaller = [new WeakMap(), new WeakMap()]; // attribute -> the packed one, or itself: several meshes may share it. The second: with exact colours
  /** Its attributes in less memory, and the corners of our own models (landmark-kit.js), paving and pitches once instead of once per triangle. Not what changes. */
  function pack({ geometry: g, name: meshName, isInstancedMesh }) {
    const exact = isInstancedMesh || meshName === LAID; // cars/rubber.js finds a hubcap by its colour
    const { attributes } = g, still = (a) => !a.isInstancedBufferAttribute && !a.isInterleavedBufferAttribute && !a.version && a.usage === THREE.StaticDrawUsage;
    if ((attributes.aKind || LOOSE.has(meshName)) && !g.index && !g.userData.tiles && !g.isInstancedBufferGeometry && Object.values(attributes).every(still)) {
      const fewer = shared(attributes);
      if (fewer) {
        for (const name in fewer.attributes) attributes[name] = toAttribute(THREE, fewer.attributes[name]);
        g.setIndex(new THREE.BufferAttribute(fewer.index, 1));
      }
    }
    for (const name in attributes) {
      const a = attributes[name];
      if (name === 'position' || (name === 'color' && CODED.has(meshName)) || !still(a)) continue;
      const made = smaller[+exact];
      if (!made.has(a)) { const to = packed(name, a, exact); made.set(a, to ? toAttribute(THREE, to) : a); }
      attributes[name] = made.get(a);
    }
  }
  const near = new Set(); // objects that have come into reach, and may be drawn any moment: unfolded in spare time, before that
  let standing = false, preparing = false, idle = 0; // the start is over; a landing is being prepared; frames of the start without anything to fold
  const keeping = !!globalThis.__keepHouse && !hasPieces('stock'), stocked = hasPieces('stock') || keeping; // __keepHouse: the site is being published
  const once = renderer.isWebGLRenderer ? oneCopy(renderer.getContext(), stocked) : null; // our WebGPU renderer reads the arrays, for its rays
  if (once) ctx.whenBuilt(() => { for (const { mesh } of tiled) delete mesh.geometry.userData.tiles; once.again(); }); // the squares have the lists themselves
  let files = null, stock = null; // squares that have a file; generator: looks for what is in them
  const lookedAt = new WeakSet(); // those of `culled` that it has looked at
  const pieces = []; // what it found
  if (once && stocked && !keeping) piecesOf('stock').then((all) => { if (all.size) files = all; });
  if (keeping) {
    globalThis.__stockMarks = () => stockMarks(scene, culled, once.sign);
    globalThis.__keepStock = (marks) => keepStock(scene, culled, once.sign, marks);
  }
  /** See slim-instances.js. */
  const slim = (mesh) => { const rows = slimInstances(mesh); stats.slimmed += rows.saved; return rows; };
  const slimIfStill = (mesh) => { if (once && ctx.loading.active && mesh.isInstancedMesh && mesh.frustumCulled && isStatic(mesh)) slim(mesh); }; // what is never culled is refilled round the rider
  function adopt(mesh) {
    const { active } = ctx.loading; // what comes while riding is little, and goes again: not worth making a frame longer
    if (active) { pack(mesh); if (!mesh.userData.read) once?.keep(mesh.geometry); }
    if (mesh.userData.farVersion) fine.push(mesh);
    const first = walls.add(mesh);
    if (first) { seen.add(first); warm.add(first); }
    if (shadow && canCompact(mesh)) {
      compacted.push(compactInstances(mesh, mirror, { pixels: minPixels, px: PX }));
      stats.compacted++;
      return;
    }
    const entry = !mesh.isMesh ? null : mesh.isInstancedMesh ? tileInstances(mesh, minPixels, once && active ? slim : null) : tileGeometry(mesh);
    if (entry) {
      entry.mask = mesh.layers.mask;
      mesh.layers.mask = 0; // hides only the original; children are still visited
      for (const t of entry.tiles) {
        t.object.layers.mask = entry.mask;
        mirror(t.object, mesh);
        mesh.add(t.object);
        seen.add(t.object);
        const c = { ...t, mask: entry.mask };
        culled.push(c);
        if (!t.object.isInstancedMesh) { unmeasured.push(c); if (active && !mesh.userData.read) once?.keep(t.object.geometry); }
      }
      tiled.push(entry);
      stats.tiledMeshes++; stats.tiles += entry.tiles.length;
    } else if (mesh.frustumCulled && usesFog(mesh)) {
      // Already-tiled things such as building blocks: only distance applies.
      const still = mesh.isInstancedMesh && isStatic(mesh);
      if (mesh.isInstancedMesh && !still) return;
      const owner = still ? mesh : mesh.geometry;
      if (!owner.boundingSphere) owner.computeBoundingSphere();
      const sphere = owner.boundingSphere;
      let maxDist = mesh.userData.maxDist ?? Infinity;
      if (still) maxDist = Math.min(maxDist, (apparentSize(mesh.geometry) * maxScale(mesh) * PX) / minPixels);
      const { piece, farVersion } = mesh.userData;
      if (sphere && sphere.radius < 1000 && (sphere.radius > 50 || maxDist < Infinity || farVersion || piece)) {
        const c = { object: mesh, sphere, maxDist, mask: mesh.layers.mask };
        if (piece && !farVersion) { // the others: farVersions()
          if (!piece.entries || piece.entries.some((e) => e.object === mesh)) piece.entries = []; // it is new, or has come back
          Object.assign(c, { piece, leads: !piece.entries.length });
          piece.entries.push(c);
        }
        culled.push(c);
        if (!still && !farVersion && maxDist === Infinity) unmeasured.push(c);
      }
    }
    if (!entry) slimIfStill(mesh); // last: what is above reads its matrices
  }
  /** For userData.onCard. What is only seen from nearby (maxDist) waits folded, as houses do. All else goes to the card with the first picture, which is behind the loading screen, also what lies behind the camera. */
  function handOver(mesh) {
    const { geometry } = mesh, { maxDist } = mesh.userData;
    if (!geometry.boundingSphere) geometry.computeBoundingSphere(); // later it would ask the card for the numbers
    once.keep(geometry, maxDist !== undefined);
    if (maxDist !== undefined) { culled.push({ object: mesh, sphere: geometry.boundingSphere, maxDist, mask: mesh.layers.mask }); return; }
    mesh.frustumCulled = false;
    mesh.onAfterRender = () => { mesh.frustumCulled = true; delete mesh.onAfterRender; };
  }
  const made = []; // [family, its far versions]: from the worker, not yet in the scene
  /** Has the far versions of all in `fine` made. */
  function askForFar() {
    // The largest first: until then a tower beyond the fog is a pale patch in the sky.
    const size = (o) => o.geometry.boundingSphere?.radius ?? 0;
    for (const mesh of fine.splice(0).sort((a, b) => size(b) - size(a))) {
      if (!mesh.parent || mesh.parent.userData.farVersion) continue; // window frames go together with their house
      const family = [mesh, ...mesh.children.filter((o) => o.userData.farVersion)];
      for (const { geometry: g } of family) if (!g.boundingSphere) g.computeBoundingSphere();
      const { piece } = mesh.userData;
      if (piece) { made.push([family, piece.far]); continue; }
      ctx.background('far-models', coarse(family.map((o) => o.geometry)).then((far) => { made.push([family, far]); }));
    }
  }
  /** Puts them into the scene, a little per frame. */
  function* farVersions() {
    while (made.length) {
      const [family, versions] = made.shift();
      if (!family[0].parent) continue; // taken away meanwhile
      const tall = new Set();
      for (const [i, o] of family.entries()) if (yield* markTall(versions[i] ?? o.geometry, o.matrixWorld, ctx.heightAt)) tall.add(o);
      family.forEach((o, i) => {
        const entry = culled.find((c) => c.object === o);
        if (!entry) return; // cut into tiles, or without fog
        entry.until = 0; // its distances change below
        if (!versions[i]) { entry.tall = tall.has(o); return; }
        const far = new THREE.Mesh(versions[i], o.material), reach = FAR[ctx.quality];
        far.name = 'far version';
        far.raycast = () => {};
        mirror(far, o);
        o.add(far);
        far.matrixWorld.copy(o.matrixWorld); // the distance is measured before the next picture sets it
        seen.add(far);
        const { piece } = family[0].userData, beyond = { object: far, sphere: entry.sphere, maxDist: entry.maxDist, mask: entry.mask, minDist: reach, tall: tall.has(o), piece };
        culled.push(beyond);
        if (piece) { once.keep(versions[i], false); entry.piece = piece; entry.leads = !piece.entries; (piece.entries ??= []).push(entry, beyond); }
        entry.maxDist = Math.min(entry.maxDist, reach);
        entry.early = tall.has(o);
        far.layers.mask = 0;
        stats.farModels++;
      });
      lastFog = -1;
      yield;
    }
  }
  /** Looks for the tall ones among the rest, a little per frame. */
  function* tallOnes() {
    while (unmeasured.length) {
      const c = unmeasured.pop(), { geometry } = c.object;
      if (c.object.parent && (yield* markTall(geometry, c.object.matrixWorld, ctx.heightAt))) { c.tall = true; c.until = 0; lastFog = -1; }
      const next = unmeasured.at(-1)?.object.geometry;
      if (next?.attributes.position !== geometry.attributes.position) once?.again(geometry); // the last tile that shares these corners
      yield;
    }
  }
  let making = null, measuring = null, even = false;
  let starting = true; // main.js compiles these itself
  /** Look under `roots` for meshes that have not been handled yet. */
  function scan(roots) {
    const found = [], before = culled.length;
    for (const root of roots) root.traverse((o) => {
      if (!(o.isMesh || o.isLineSegments) || seen.has(o)) return;
      seen.add(o);
      hidden.touch(o);
      warm.add(o, starting || SHADOW_ONLY.includes(o.layers.mask));
      if (o.isSkinnedMesh || o.isBatchedMesh) return;
      if (!o.userData.noTile) found.push(o);
      else if (o.isInstancedMesh) slimIfStill(o);
      else if (ctx.loading.active) { pack(o); if (once && o.userData.onCard) handOver(o); }
    });
    for (const o of found) { o.updateWorldMatrix(true, false); adopt(o); }
    if (!found.length && culled.length === before) return false;
    for (let i = before; i < culled.length; i++) hidden.watch(culled[i].object.parent);
    for (const root of [scene, ...roots]) if (root.children.length >= MANY) hidden.watch(root);
    return true;
  }
  scan([scene]);
  starting = false;
  const known = new WeakSet(scene.children);

  const last = new THREE.Vector3(Infinity, 0, 0);
  let lastFog = -1; // -1: something has arrived or changed
  let reach = Infinity, travelled = 0, round = 0; // reach: fogLimit() at the last look; travelled: m the camera has moved between the looks, and how far the fog has
  /** m from the camera, at the last look, to where one of `culled` begins. */
  function awayFrom({ object }, { center, radius }) {
    const m = object.matrixWorld.elements, { x, y, z } = center; // written out, as this runs for thousands of tiles
    const dx = m[0] * x + m[4] * y + m[8] * z + m[12] - last.x, dy = m[1] * x + m[5] * y + m[9] * z + m[13] - last.y, dz = m[2] * x + m[6] * y + m[10] * z + m[14] - last.z;
    const scale = Math.sqrt(Math.max(m[0] * m[0] + m[1] * m[1] + m[2] * m[2], m[4] * m[4] + m[5] * m[5] + m[6] * m[6], m[8] * m[8] + m[9] * m[9] + m[10] * m[10]));
    // 10 m margin: this only re-runs after the camera has moved 5 m.
    return Math.sqrt(dx * dx + dy * dy + dz * dz) - radius * scale - 10;
  }
  /** Shows or hides one of `culled` by its distance. */
  function place(c, fog) {
    const { object, maxDist, mask, minDist = -Infinity, tall, early, piece } = c, soon = fog * HANDOVER, away = awayFrom(c, c.sphere);
    // Tall ones change to the far version while the fog is still the same on both (tall-fog.js).
    const from = tall ? Math.min(minDist, soon) : minDist, to = Math.min(early ? Math.min(maxDist, soon) : maxDist, tall ? fog * SIGHT : fog);
    c.until = travelled + Math.min(Math.abs(away - from), Math.abs(away - to)); // before that it cannot change
    if (c.leads) {
      const reaches = () => to + (piece.stock && ctx.mode === 'fly' ? Infinity : piece.ahead), comes = reaches(), goes = comes + LINGER; // whoever flies may soon see all of it
      const far = () => awayFrom(c, piece.sphere ?? c.sphere), all = far(); // of several meshes in a square another one may be nearer
      const alone = piece.stock && (unanswered() || !navigator.onLine); // nobody can make the ground again without its file
      const stays = piece.here && all > goes && (ctx.mode === 'landing' || ctx.loading.active || alone); // the camera was at the place already and comes back to where it was: what one sees from there stays
      if (all < comes) piece.want({ far, goes: () => reaches() + LINGER, skipped: () => { c.until = 0; } }); else if (all > goes && !stays) piece.drop(once.forget);
      if (piece.bare && !piece.here && all < to) late.add(piece); else late.delete(piece);
      c.until = stays ? travelled : Math.min(c.until, travelled + Math.min(Math.abs(all - comes), Math.abs(all - goes)));
    }
    const now = away < to && (piece && !piece.here ? minDist > 0 : away >= from) ? mask : 0; // until the fine shape is there, the far version stands at any distance
    if (object.layers.mask === now) return;
    object.layers.mask = now;
    if (now && standing && ctx.mode === 'ride') near.add(object); // from the air, also gliding down, far more comes into reach than is ever drawn
    hidden.touch(object);
  }
  function unfoldNext() {
    const [object] = near;
    near.delete(object);
    if (object?.layers.mask) once.unfold(object.geometry);
    return !near.size;
  }
  let room = 1; // how many more may come in this frame, as the graphics card gets all of them in the next picture; behind the loading screen as many as there is time for
  /** Puts one fine shape that has come into its house. */
  function arrive() {
    const piece = nextArrived();
    piece.arrive();
    for (const g of piece.geometries) once.keep(g, true, true);
    if (piece.stock && piece.entries.length && awayFrom(piece.entries[0], piece.sphere) < GAP) ctx.groundLaid = (ctx.groundLaid ?? 0) + 1; // terrain-grass.js looks again, or its grass is black where nothing lay yet
    for (const c of piece.entries) place(c, reach); // only this one: looking through the whole city for every house that comes made the first seconds after a landing stutter
    return !someArrived() || !ctx.loading.active && --room < 1;
  }
  /** Is anything of stock.js missing close to the rider, and worth waiting for? */
  ctx.gaps = () => unanswered() < 10_000 && pieces.some(({ here, sphere, entries: [c] }) => !here && c && awayFrom(c, sphere) < Math.min(GAP, c.maxDist));
  /** m from which one may look down (main.js): the haze clears up with the height, and shall not show where something of stock.js has not come back yet. */
  ctx.ceiling = () => {
    if (unanswered() >= 10_000) return Infinity;
    const room = Math.min(...pieces.flatMap(({ here, sphere, entries: [c] }) => { const away = here || !c ? Infinity : awayFrom(c, sphere); return away < (c?.maxDist ?? 0) ? [away] : []; }));
    return Math.max(0, room - CLEAR) / 2.5; // as environment.js does
  };
  let flying = false;
  const cull = () => {
    if (flying !== (ctx.mode === 'fly')) {
      flying = !flying;
      for (const { entries: [c] } of pieces) if (c) c.until = 0;
      lastFog = -1;
    }
    const fog = fogLimit(scene.fog), way = camera.position.distanceTo(last), moved = way >= 5;
    if (fog === lastFog && !moved) return;
    travelled += way + (fog === reach ? 0 : Math.abs(fog - reach) * Math.max(1, HANDOVER, SIGHT));
    if (!(travelled < 1e9)) { travelled = 0; for (const c of culled) c.until = 0; } // the first time, or from no fog to some
    last.copy(camera.position); lastFog = reach = fog;
    round = (round + 1) % ROUNDS;
    for (let i = culled.length; i-- > 0;) {
      const c = culled[i], turn = i % ROUNDS === round;
      if (!turn && c.until > travelled) continue;
      if (!turn || c.piece?.stock || isIn(scene, c.object)) { place(c, fog); continue; } // stock: if it comes back, somebody must have it fetched
      const { object, mask } = c; // let go of it, or the memory fills up as one rides. As it was, in case it comes back
      culled.splice(i, 1);
      object.layers.mask = mask;
      seen.delete(object);
      if (object.name === 'far version') object.removeFromParent();
    }
    stats.depthFirst = walls.update(last);
    if (moved) hidden.renew(); // features hide and show by distance as well
  };
  const untile = (i) => {
    const e = tiled[i], own = new Set(e.tiles.map((t) => t.object));
    e.mesh.remove(...own);
    e.mesh.layers.mask = e.mask;
    for (let k = culled.length - 1; k >= 0; k--) {
      if (!own.has(culled[k].object)) continue;
      const [gone] = culled.splice(k, 1), { piece } = gone;
      if (!piece?.stock) continue;
      piece.entries = piece.entries.filter((c) => c !== gone);
      if (gone.leads && piece.entries.length) Object.assign(piece.entries[0], { leads: true, until: 0 }); // or nobody would have the rest fetched any more
    }
    tiled.splice(i, 1);
    stats.untiled++;
    hidden.refresh(); // its group may have left it out, with all of its tiles hidden
  };

  const adapt = ctx.quality === 'cinematic' && !ctx.renderer.pace ? null : adaptivePixelRatio(ctx); // Cinematic asks the player instead: quality-control.js
  let turn = 0; // the scene is looked through a little per frame, all of it about once a second
  ctx.onUpdate(() => {
    for (let i = tiled.length - 1; i >= 0; i--) {
      const { mesh, tiles, same } = tiled[i], gone = !isIn(scene, mesh);
      if (same() && !gone) continue;
      untile(i);
      if (!gone) continue;
      seen.delete(mesh);
      for (const { object: t } of tiles) if (t.isInstancedMesh) t.dispose(); else t.geometry.dispose(); // what the graphics card has of it
    }
    const roots = scene.children, some = Math.ceil(roots.length / 60);
    if (turn >= roots.length) turn = 0;
    const look = roots.slice(turn, turn + some);
    turn += some;
    // A group that just arrived may hold a whole city of tiles: hide the far ones before they are ever drawn.
    for (const o of roots) if (!known.has(o)) { known.add(o); look.push(o); }
    if (scan(look)) lastFog = -1;
    warm.step();
    if (fine.length) askForFar();
    if (made.length) making ??= farVersions();
    if (unmeasured.length) measuring ??= tallOnes();
    even = !even && stats.farModels > 3; // the largest, then turn and turn about
    if (measuring && (even || !making)) { if (ctx.spare(() => measuring.next().done)) measuring = null; }
    else if (making && ctx.spare(() => making.next().done)) making = null;
    else if (once && !standing && !making) ctx.spare(() => {
      const more = once.foldNext();
      idle = more ? 0 : idle + 1;
      return !more;
    });
    room = ctx.mode === 'fly' ? FLYING : 1;
    if (someArrived()) ctx.spare(arrive);
    nearPlane(ctx);
    cull();
    if (once) {
      const { active } = ctx.loading, arriving = standing ? active && !preparing : idle === IDLE && ctx.mode === 'ride'; // main.js begins every start where one will land
      if (arriving) for (const { object } of culled) if (object.layers.mask) near.add(object); // also what was in reach before, but behind you
      if (!standing && !active) { standing = true; once.enough(); } // also if a download was given up: then whenBuilt() never comes
      preparing = standing && active;
      if (near.size) ctx.spare(unfoldNext);
      if (files && !stock && (standing || idle >= IDLE && !ctx.loading.waiting().length) && !making && !measuring && !unmeasured.length) {
        if (!lookedAt.has(culled.at(-1))) stock = takeStock(scene, culled, once.sign, files, lookedAt, (piece) => { stats.stock = pieces.push(piece); }); // while loading again and again, as features bring more until the end
        if (standing) files = null;
      }
      if (stock && ctx.spare(() => stock.next().done)) { stock = null; lastFog = -1; }
    }
    hidden.step();
    adapt?.();
  });
  // Right before drawing, when every feature has moved its instances: some register their update after ours.
  const before = scene.onBeforeRender;
  scene.onBeforeRender = function (r, s, cam, ...rest) {
    before.call(this, r, s, cam, ...rest);
    for (let i = compacted.length - 1; i >= 0; i--) {
      if (compacted[i].same()) { compacted[i].view(cam); continue; }
      seen.delete(compacted[i].mesh); // its buffers were replaced: start over at the next scan
      compacted[i].restore();
      compacted.splice(i, 1);
    }
    hidden.begin(cam);
  };
  const after = scene.onAfterRender;
  scene.onAfterRender = function (...args) {
    hidden.end();
    after.apply(this, args);
  };
}

/** Nothing is close to the camera high up. A farther near plane stops water, ground and roads flickering through each other. */
function nearPlane({ camera, heightAt }) {
  const near = Math.max(0.3, (camera.position.y - heightAt(camera.position.x, camera.position.z)) * 0.02);
  if (Math.abs(near - camera.near) < 0.1 * camera.near && near !== 0.3 || near === camera.near) return;
  camera.near = near;
  camera.updateProjectionMatrix();
}

const materials = (mesh) => (Array.isArray(mesh.material) ? mesh.material : [mesh.material]);
const isStatic = (mesh) => mesh.instanceMatrix.usage === THREE.StaticDrawUsage && (mesh.instanceColor?.usage ?? THREE.StaticDrawUsage) === THREE.StaticDrawUsage;
function maxScale(mesh) {
  const m = new THREE.Matrix4();
  let s = 0;
  for (let i = 0; i < mesh.count; i++) s = Math.max(s, m.fromArray(mesh.instanceMatrix.array, 16 * i).getMaxScaleOnAxis());
  return (s || 1) * mesh.matrixWorld.getMaxScaleOnAxis(); // all of size 0: hidden for now, while detailed models stand in (furniture.js)
}
const usesFog = (mesh) => materials(mesh).every((m) => m?.fog);

/** Distance beyond which everything has the flat fog colour. */
function fogLimit(fog) {
  if (fog?.isFog) return fog.far;
  if (fog?.isFogExp2 && fog.density > 0) return Math.sqrt(-Math.log(0.01)) / fog.density;
  return Infinity;
}

/** Tiles follow whatever a feature does to the original mesh's look. */
function mirror(tile, mesh) {
  for (const k of ['material', 'castShadow', 'receiveShadow', 'renderOrder', 'customDepthMaterial', 'onBeforeRender', 'onAfterRender'])
    Object.defineProperty(tile, k, { get: () => mesh[k], configurable: true });
  tile.matrixAutoUpdate = false;
}

/** Bucket n items by tile key. Returns arrays of item numbers. */
function bucket(n, xOf, zOf, size) {
  const map = new Map();
  for (let i = 0; i < n; i++) {
    const key = Math.floor(xOf(i) / size) * 100003 + Math.floor(zOf(i) / size);
    let b = map.get(key);
    if (!b) map.set(key, (b = []));
    b.push(i);
  }
  return map.values();
}

/** Two corners further apart than its diameter prove that the sphere is too big, and are quickly found. Not inside tileGeometry: `same` there would keep `p` in memory. */
function wide(p, stride) {
  for (let i = stride; i < p.length; i += stride) if ((p[i] - p[0]) ** 2 + (p[i + 2] - p[2]) ** 2 > (2 * MIN_SPREAD) ** 2) return true;
  return false;
}

/** Each tile shares the original vertex buffers and has its own small index. */
function tileGeometry(mesh) {
  const g = mesh.geometry, pos = g.attributes.position;
  if (!pos?.isBufferAttribute || pos.isInterleavedBufferAttribute || pos.count < MIN_VERTS) return null;
  if (!mesh.frustumCulled || Array.isArray(mesh.material) || g.isInstancedBufferGeometry || Object.keys(g.morphAttributes).length) return null;
  if (g.drawRange.start !== 0 || g.drawRange.count !== Infinity || !usesFog(mesh)) return null;
  const p = pos.array, stride = pos.itemSize, idx = g.index?.array;
  if (g.boundingSphere || !wide(p, stride)) {
    if (!g.boundingSphere) g.computeBoundingSphere();
    if (!(g.boundingSphere.radius > MIN_SPREAD)) return null;
  }

  const { lists, lo, hi } = g.userData.tiles ?? splitTiles(p, stride, idx); // terrain-drape.js has it done by its workers
  const tiles = lists.map((list, n) => {
    const tg = new THREE.BufferGeometry();
    for (const name in g.attributes) tg.setAttribute(name, g.attributes[name]);
    tg.setIndex(new THREE.BufferAttribute(list, 1));
    tg.boundingBox = new THREE.Box3(new THREE.Vector3().fromArray(lo, 3 * n), new THREE.Vector3().fromArray(hi, 3 * n));
    tg.boundingSphere = tg.boundingBox.getBoundingSphere(new THREE.Sphere());
    return { object: new THREE.Mesh(tg, mesh.material), sphere: tg.boundingSphere, maxDist: mesh.userData.maxDist ?? Infinity };
  });
  if (g.index && !g.index.version) joinWhenRead(g.index, tiles.map((t) => t.object.geometry.index));
  return { mesh, tiles, same: () => mesh.geometry === g };
}

/** slim: keeps the matrices and colours of a tile in less memory, or null. Those of the original are then put together from its tiles, if somebody does ask for them. */
function tileInstances(mesh, minPixels, slim) {
  const g = mesh.geometry, im = mesh.instanceMatrix, ic = mesh.instanceColor, n = mesh.count;
  if (n < MIN_INSTANCES && ((g.index ?? g.attributes.position).count / 3) * n < MIN_TRIS) return null;
  if (!mesh.frustumCulled || mesh.morphTexture || !usesFog(mesh)) return null;
  if (!isStatic(mesh)) return null;
  if (Object.values(g.attributes).some((a) => a.isInstancedBufferAttribute)) return null;
  if (materials(mesh).some((m) => /gl_InstanceID/.test(m.vertexShader || '') || /gl_InstanceID/.test(String(m.onBeforeCompile)))) return null;
  mesh.computeBoundingSphere();
  if (!(mesh.boundingSphere.radius > MIN_SPREAD)) return null;

  if (!g.boundingSphere) g.computeBoundingSphere();
  const size = apparentSize(g);
  const reach = g.boundingSphere.center.length() + g.boundingSphere.radius;

  const m = im.array, tiles = [], orders = [], v = new THREE.Vector3(), mat = new THREE.Matrix4();
  for (const list of bucket(n, (i) => m[16 * i + 12], (i) => m[16 * i + 14], TILE)) {
    const t = new THREE.InstancedMesh(g, mesh.material, list.length);
    const box = new THREE.Box3();
    let scale = 0;
    list.forEach((i, k) => {
      t.instanceMatrix.array.set(m.subarray(16 * i, 16 * i + 16), 16 * k);
      scale = Math.max(scale, mat.fromArray(m, 16 * i).getMaxScaleOnAxis());
      box.expandByPoint(v.set(m[16 * i + 12], m[16 * i + 13], m[16 * i + 14]));
    });
    if (ic) {
      const s = ic.itemSize, a = new ic.array.constructor(list.length * s);
      list.forEach((i, k) => a.set(ic.array.subarray(s * i, s * i + s), s * k));
      t.instanceColor = new THREE.InstancedBufferAttribute(a, s, ic.normalized);
    }
    t.userData.shadowSize = size * scale;
    t.boundingBox = box.expandByScalar(reach * scale);
    t.boundingSphere = box.getBoundingSphere(new THREE.Sphere());
    tiles.push({ object: t, sphere: t.boundingSphere, maxDist: (size * scale * PX) / minPixels });
    orders.push(list);
  }
  if (slim) gatherWhenRead(mesh, tiles.map(({ object }) => slim(object)), orders);
  return { mesh, tiles, same: unchanged(mesh) };
}

/** Apart from tileInstances(): what it returns keeps in memory whatever stands around it, there all matrices. */
function unchanged(mesh) {
  const { geometry: g, count: n, instanceMatrix: im, instanceColor: ic } = mesh, mv = im.version, cv = ic?.version;
  return () => mesh.geometry === g && mesh.count === n && mesh.instanceMatrix === im && im.version === mv
    && mesh.instanceColor === ic && ic?.version === cv;
}

/** rows: of each tile, from slimInstances(); orders: which instances it has. */
function gatherWhenRead({ count, instanceMatrix, instanceColor }, rows, orders) {
  const places = new (count > 65536 ? Uint32Array : Uint16Array)(count), starts = [];
  let at = 0;
  for (const list of orders) { starts.push(at); places.set(list, at); at += list.length; }
  for (const [name, a] of [['matrix', instanceMatrix], ['colour', instanceColor]]) {
    if (!a || a.count !== count) continue; // those left over are in no tile
    const Type = a.array.constructor, { length } = a.array;
    makeWhenRead(a, () => {
      const all = new Type(length);
      rows.forEach((r, i) => r[name].put(all, places, starts[i]));
      return all;
    });
  }
}

/** Fewer pixels while the graphics card cannot keep up: sharpness.js decides, from the frame rate and the time our own code takes. */
function adaptivePixelRatio(ctx) {
  const { renderer, _update: update } = ctx, { pace } = renderer; // pace: the WebGPU renderer's own (src/webgpu/pace.js)
  const sharpness = createSharpness(pace?.top ?? renderer.getPixelRatio(), pace?.lowest);
  let work = 0;
  ctx._update = (dt) => { const t = performance.now(); update(dt); work = performance.now() - t; };
  return () => {
    if (ctx.covered || ctx.loading.active) return; // nothing is drawn behind the full map or the loading screen
    const ratio = sharpness(performance.now(), work, innerWidth, innerHeight);
    if (ratio !== null) { if (pace) pace.share = ratio; else renderer.setPixelRatio(ratio); ctx.stats.perf.pixelRatio = ratio; }
  };
}
