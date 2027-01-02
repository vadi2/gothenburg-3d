// Entry point: renderer, feature loading, fly-over intro, game loop.
// Features live in src/features/*.js and are discovered automatically — add a file, don't edit this one.
import * as THREE from 'three';
import './core/fast-bounds.js';
import { createContext } from './core/context.js';
import { createBike } from './bike/bike.js';
import { createLanding } from './bike/landing.js';
import { keys, isGameKey } from './core/keys.js';
import { firstDraws } from './core/first-draws.js';
import { look } from './core/look.js';
import { optimiseScene, prepareScene } from './core/perf.js';
import { wideFormats } from './core/pack-geometry.js';
import { createPost } from './core/post.js';
import { onePass, warmPrograms } from './core/warm-programs.js';
import { tellIfSoftware } from './core/graphics-card.js';
import { isLight, readQuality, remember, resume } from './core/quality.js';
import { createHud } from './ui/hud.js';
import { createStutters } from './core/stutter.js';
import { createLoadingScreen } from './ui/loading-screen.js';
import { fetchAhead } from './core/ahead.js';
import { fetchBaked } from './core/baked.js';
import { fetchPieces } from './core/near-pieces.js';

const cover = createLoadingScreen();

const canvas = document.getElementById('c');
// Cinematic smooths edges in its own texture (post.js); the canvas would only waste memory on it.
// ?renderer=webgpu: a renderer of our own, with traced light (src/webgpu/); three.js if this browser cannot do it.
const ours = new URLSearchParams(location.search).get('renderer') === 'webgpu' ? await (await import('./webgpu/stand-in.js').catch(notThere)).createStandIn(THREE, canvas, () => ctx) : null;
/** Its file did not come: often a page from just before a new version of the game was published. Loading again gets the new one. */
function notThere(err) { console.error('[webgpu]', err); cover.fail('network'); return new Promise(() => {}); }
const renderer = ours ?? new THREE.WebGLRenderer({ canvas, antialias: readQuality() !== 'cinematic' && !isLight(), powerPreference: 'high-performance' });
if (!ours) wideFormats(renderer.getContext());
renderer.setPixelRatio(Math.min(devicePixelRatio, isLight() ? 1 : 2));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = !look('noshade');
renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(60, innerWidth / innerHeight, 0.3, 5000);
addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});

const ctx = createContext({ renderer, scene, camera, onProgress: (words) => cover.show(words) }), { loading } = ctx;
const params = new URLSearchParams(location.search);
window.__game = { ctx, errors: [], ready: false, stop };

const modules = import.meta.glob('./features/*.js', { eager: true });
const features = Object.entries(modules)
  .map(([path, m]) => ({ path, ...(m.default || {}) }))
  .filter((f) => typeof f.init === 'function')
  .filter((f) => !params.get('only') || params.get('only').split(',').includes(f.name) || f.name === 'environment')
  .sort((a, b) => (a.order ?? 100) - (b.order ?? 100));

const player = ctx._as('bike', () => createBike(ctx));
const updateHud = createHud(ctx);
const draw = ours ? () => ours.render(scene, camera) : createPost(ctx), first = firstDraws(ctx), stutters = createStutters(ctx);
window.__game.stutters = stutters.report;
function drawFrame() {
  try { draw(); } finally { ctx._drawn?.(); } // perf.js: all is as before, also if drawing failed
}
const clock = new THREE.Clock();

// ---------- Fly-over intro: hover above the city, click a street to land on a bike.
const fly = { target: new THREE.Vector3(0, 0, 0), dist: 650, up: 650, yaw: 0.6, pitch: 0.95, keys, landing: null, still: false, place: placeFly };
ctx.fly = fly; // for features that move the fly-over (map-gestures.js)
const zoomFly = (f) => { fly.dist = THREE.MathUtils.clamp(fly.dist * f, 80, 2500); };
addEventListener('wheel', (e) => { if (ctx.mode === 'fly') zoomFly(1 + e.deltaY * 0.001); }, { passive: true });
canvas.addEventListener('click', (e) => {
  if (ctx.mode !== 'fly') return;
  const ndc = new THREE.Vector2((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
  const ray = new THREE.Raycaster(); ray.setFromCamera(ndc, camera);
  const hit = new THREE.Vector3(), plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  if (!ray.ray.intersectPlane(plane, hit)) return;
  // Hills can be in front of the y = 0 plane: walk along the ray to the first ground it meets.
  const end = hit.distanceTo(ray.ray.origin), p = new THREE.Vector3();
  for (let d = 0; d < end; d += 4) if (ray.ray.at(d, p).y <= ctx.heightAt(p.x, p.z)) { hit.copy(p); break; }
  land(hit.x, hit.z);
});
addEventListener('keydown', (e) => {
  if (!isGameKey(e)) return;
  if (ctx.mode === 'fly') {
    if (e.key === '+' || e.key === '=') zoomFly(1 / 1.1);
    else if (e.key === '-') zoomFly(1.1);
  }
  if (e.repeat || landing) return; // F held down must not land and take off again, nor take off while a landing is being prepared
  if (ctx.mode === 'fly' && (e.code === 'KeyF' || (e.code === 'Enter' && !e.target?.closest?.('button, a, summary')))) land(fly.target.x, fly.target.z);
  else if ((e.code === 'KeyF' || e.code === 'Escape') && ctx.mode === 'ride') { ctx.mode = 'fly'; fly.target.copy(player.position); fly.dist = fly.up = 300; player.model.visible = false; }
});

const PREPARE_MS = 4000; // the longest wait before a landing, but for the ground (GROUND_S); whatever else is not there by then comes as you ride
const GROUND_S = 20;     // s more for the ground and streets right there (core/stock.js), on a slow connection: nobody shall land on nothing
let landing = null;

/** On the bike at once, for `?ride` and the tests. */
function landNow(x, z) { player.spawnOnRoad(x, z); ctx.mode = 'ride'; }

/** Down from the air, or (still) away to another place on the map without a flight. along: a street that ctx.nearestRoad() doesn't know runs right here, this way. face: look towards x, z from there. First builds what stands around there, while the picture stays as it is. */
function land(x, z, still = false, along = null, face = false) {
  landing ??= goTo(x, z, still, along, face).catch((err) => { console.error('[landing]', err); landNow(x, z); }).finally(() => { landing = null; });
}
async function goTo(x, z, still, along, face) {
  const swoop = !still && !matchMedia('(prefers-reduced-motion: reduce)').matches;
  // From the air: ride off the way you were looking, so that the view need not swing round.
  const view = swoop ? Math.atan2(x - camera.position.x, z - camera.position.z) : null, back = view !== null && along !== null && Math.cos(along - view) < 0;
  player.spawnOnRoad(x, z, along === null ? view : along + (back ? Math.PI : 0), swoop, along !== null);
  if (face) player.stepBack(x, z);
  const from = camera.position.clone(), facing = camera.quaternion.clone();
  const at = player.position.clone(), { heading } = player;
  await prepare();
  player.spawn(at.x, at.z, heading, at.y);
  if (face) player.faceTo(x, z);
  if (!swoop) return;
  camera.position.copy(from); camera.quaternion.copy(facing);
  ctx.mode = 'landing';
  fly.landing = createLanding(ctx);
}
/** Builds what stands around the player before that is seen, while the picture stays as it is. words: over it, if it takes long. */
async function prepare(words) {
  cover.wait(true, words);
  loading.active = true;
  try {
    await visit({ calm: 8, most: PREPARE_MS, quietly: true });
    for (let s = 0; s < GROUND_S && ctx.gaps?.(); s++) await visit({ calm: 2, most: 1000, quietly: true });
    await renderer.settled?.(2000);
  } finally {
    loading.active = false;
    cover.wait(false);
    clock.getDelta();
  }
}
/** Somewhere else at once, by something that travels on meanwhile (ferry-ride.js): `go` puts the player there, before and after all there is built. */
function arrive(go) {
  return (landing ??= (async () => { go(); await prepare(''); go(); chase(); })().catch((err) => console.error('[arriving]', err)).finally(() => { landing = null; }));
}
/** Builds what belongs around the bike, unseen. */
async function visit(options) {
  chase();
  ctx.mode = 'ride';
  await loading.settle(update, options);
}
/** The camera to where it is while riding. */
function chase() {
  const look = new THREE.Vector3();
  player.chaseView(camera.position, look);
  camera.lookAt(look);
}
/** A step of the game that nobody sees. */
function update(dt) { ctx._update(dt); }

ctx.land = land; // the map sends you places
ctx.arrive = arrive;

function placeFly() {
  const dist = fly.up = Math.min(fly.dist, Math.max(fly.up, ctx.ceiling?.() ?? Infinity)); // after a ride one rises as fast as the city comes back
  camera.position.set(
    fly.target.x + Math.sin(fly.yaw) * Math.cos(fly.pitch) * dist,
    fly.target.y + Math.sin(fly.pitch) * dist,
    fly.target.z + Math.cos(fly.yaw) * Math.cos(fly.pitch) * dist);
  camera.lookAt(fly.target);
}

function updateFly(dt) {
  if (ctx.mode === 'fly') {
    const s = fly.dist * 0.9 * dt;
    const fwd = new THREE.Vector3(-Math.sin(fly.yaw), 0, -Math.cos(fly.yaw)), right = new THREE.Vector3(-fwd.z, 0, fwd.x);
    if (fly.keys.has('KeyW') || fly.keys.has('ArrowUp')) fly.target.addScaledVector(fwd, s);
    if (fly.keys.has('KeyS') || fly.keys.has('ArrowDown')) fly.target.addScaledVector(fwd, -s);
    if (fly.keys.has('KeyD') || fly.keys.has('ArrowRight')) fly.target.addScaledVector(right, s);
    if (fly.keys.has('KeyA') || fly.keys.has('ArrowLeft')) fly.target.addScaledVector(right, -s);
    if (fly.keys.has('KeyQ')) fly.yaw += dt;
    if (fly.keys.has('KeyE')) fly.yaw -= dt;
    if (!fly.keys.size && !fly.still) fly.yaw += dt * 0.03; // gentle drift
    fly.target.y += (ctx.heightAt(fly.target.x, fly.target.z) - fly.target.y) * Math.min(1, dt * 3);
    placeFly();
  } else if (ctx.mode === 'landing' && fly.landing(dt)) ctx.mode = 'ride';
}

/** The game cannot go on (index.html, which says so or loads it again): nothing moves or sounds any more, and another try begins where this one ended. */
function stop() {
  loading.stopped = true;
  renderer.setAnimationLoop(null);
  remember(ctx, window.__game.ready);
  ctx.audio?.context?.close().catch(() => {});
}

// ---------- Boot
const compiled = new WeakSet(), warm = warmPrograms(ctx);
/** Compile shaders for meshes added since the last call, with the lights of the whole scene. */
function compileNew() {
  const fresh = [];
  scene.traverse((o) => { if (o.material && !compiled.has(o)) { compiled.add(o); fresh.push(o); onePass(o.material); ctx.sky?.reflect(o.material); } });
  renderer.compile({ traverse: (fn) => fresh.forEach(fn), traverseVisible() {} }, camera, scene);
  for (const o of fresh) warm.add(o, true); // and what draws their shadows
  warm.flush();
}

// How far the bar is when the features are built, and when the city is finished; and how much work those last steps are, compared with
// building the features (measured on a few machines, where it was 2 to 4: the bar moves evenly if this is about right, and never goes back or jumps if it is not).
const BUILT = 0.3, FINISHED = 0.94, REST = 2.6;
const BASICS = ['meta', 'buildings', 'roads']; // without these there is no city

async function boot() {
  await window.__held; // the last visit ended badly, and the visitor is being asked how to go on (index.html)
  await tellIfSoftware(renderer);
  ctx.mark('bootStart');
  let lost = null;
  for (const name of BASICS) ctx.load(name).catch((err) => { lost ??= err; });
  fetchBaked(ctx.quality);
  fetchPieces(ctx.quality, renderer);
  if (!params.has('only')) fetchAhead(ctx.quality);
  const report = (name, err) => { ctx._lost.add(name); console.error(`[feature ${name}]`, err); window.__game.errors.push(`${name}: ${err.message}`); if (window.__noMemory(err)) cover.fail(err); };
  let i = 0, built = 0;
  for (const f of features) {
    cover.show(f.name, BUILT * (i++ / features.length));
    // Yield so the loading bar repaints between heavy features.
    await loading.breath();
    const t = performance.now();
    ctx._building(f.name);
    try {
      await loading.limited(f.name, Promise.resolve(f.init(ctx)));
      if (lost) break;
      // Submit this feature's shaders now, so they link in parallel while the next feature builds.
      // Not before there is a sun: shaders depend on the lights.
      prepareScene(ctx);
      if (ctx.sun) compileNew();
    } catch (err) { report(f.name, err); } // One broken feature must not take the whole city down.
    if (lost) break;
    ctx.timings[`feature:${f.name}`] = Math.round(performance.now() - t);
    built += performance.now() - t;
  }
  ctx._building('');
  if (lost) { console.error('[loading]', lost); cover.fail(window.__noMemory(lost) ? lost : 'network'); return; }
  const tb = performance.now();
  const early = ctx._background.splice(0);
  ctx._report = report;
  for (const [name, work] of early) await loading.limited(name, work, tb).catch((err) => report(name, err));
  ctx.timings.background = Math.round(performance.now() - tb); // only the time spent waiting
  const tp = performance.now();
  ctx._as('perf', () => optimiseScene(ctx, warm));
  ctx.timings.perf = Math.round(performance.now() - tp);
  let facing = null; // what `&face` asks to look at
  if (!resume(ctx)) { // not after a switch of quality, which goes on where you were
    const sx = parseFloat(params.get('x')), sz = parseFloat(params.get('z'));
    if (params.has('ride') || params.has('walk')) landNow(isNaN(sx) ? 0 : sx, isNaN(sz) ? 0 : sz); else ctx.mode = 'fly';
    if (ctx.mode === 'ride' && params.has('face') && !isNaN(sx + sz)) { facing = [sx, sz]; player.stepBack(sx, sz); }
  }
  const riding = ctx.mode === 'ride', at = player.position.clone(), { heading } = player;
  /** To where the player begins. */
  const start = () => {
    if (riding) {
      player.spawn(at.x, at.z, heading, at.y);
      if (facing) player.faceTo(...facing);
      ctx.mode = 'ride';
    } else { player.model.visible = false; ctx.mode = 'fly'; placeFly(); }
  };
  start();
  compileNew();
  ctx.mark('built');
  // First all of it where most will land, as far more is built and drawn there than for the view from the air.
  if (!riding) { landNow(fly.target.x, fly.target.z); chase(); }
  await finishCity(built);
  if (!riding) { start(); await loading.settle(update); }
  start(); // the game ran for a while, and a tram may have pushed the bike
  await warm.ready();
  for (let k = 1; k < 200 && first.some(); k++) { // what is in view and was never drawn yet, a little at a time, so that the page can answer
    first.finish();
    cover.show('', FINISHED + (1 - FINISHED) * 0.5 * (1 - 0.8 ** k));
    loading.stir();
    await loading.breath();
  }
  first.done();
  await loading.settle(update, { calm: 5 });
  if (loading.complete()) for (const clear of ctx._scraps.splice(0)) clear();
  const settled = performance.now();
  ctx.stats.tidied = await loading.tidy();
  ctx.timings.tidy = Math.round(performance.now() - settled);
  start();
  const gl = renderer.getContext();
  // Two frames nobody sees: whatever still happens at first sight happens here.
  for (let k = 0; k < 2; k++) {
    ctx._update(0.001);
    drawFrame();
    gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); // until it is really drawn
    await ours?.settled();
    cover.show('', FINISHED + (1 - FINISHED) * (k + 3) / 4);
    await loading.breath();
  }
  loading.active = false;
  updateHud(0);
  clock.getDelta();
  ctx.mark('ready');
  window.__game.ready = true;
  window.__mark?.();
  document.getElementById('hud').hidden = false;
  cover.lift();
  console.info('[timings]', JSON.stringify(ctx.timings), '[stats]', JSON.stringify(ctx.stats));
}

/** Builds and downloads all the rest behind the loading screen, round the bike: where the player begins or, from the air, where most will land. `built`: ms the features took. */
async function finishCity(built) {
  ctx._startLater();
  const before = loading.work, all = Math.max(500, built * REST);
  await loading.settle(update, {
    onRound(calmness) {
      first.meanwhile();
      let done = (loading.work - before) / all; // of what is expected: evenly to three quarters, then ever slower
      if (done >= 0.75) done = 1 - 0.25 * Math.exp((0.75 - done) / 0.25);
      done += (1 - done) * Math.max(0, 2 * calmness - 1); // less work than expected: the last quiet rounds take the bar the rest of the way. Not the first: short lulls are common
      cover.show(loading.doing, BUILT + (FINISHED - BUILT) * done);
    },
  });
  ctx.timings.finishing = Math.round(loading.work - before);
}

window.__game.land = landNow;
window.__game.player = player;

renderer.setAnimationLoop(() => {
  if (renderer.behind?.()) return; // only the new renderer (src/webgpu/stand-in.js)
  const dt = Math.min(clock.getDelta(), 0.1);
  stutters.begin();
  if (!loading.active) {
    updateFly(dt);
    ctx._update(dt);
    updateHud(dt);
    stutters.updated();
    // Not while loading (the city is hidden and still changing), nor behind the full map.
    if (!ctx.covered) { drawFrame(); stutters.drawn(); }
  }
});
if (params.has('stutter')) import('./ui/stutter-panel.js').then((m) => m.showStutters(stutters));

window.__booting = true; // from here on, one error need not be the end: see index.html
boot().catch((err) => { console.error('[loading]', err); window.__game.errors.push(err.message); if (ours) ours.usualWay(err); else cover.fail(err); });
