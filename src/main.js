// Entry point: renderer, feature loading, fly-over intro, game loop.
// Features live in src/features/*.js and are discovered automatically — add a file, don't edit this one.
import * as THREE from 'three';
import './core/fast-bounds.js';
import { createContext } from './core/context.js';
import { createBike } from './bike/bike.js';
import { createLanding } from './bike/landing.js';
import { keys, isGameKey } from './core/keys.js';
import { optimiseScene, prepareScene } from './core/perf.js';
import { createPost } from './core/post.js';
import { onePass, warmPrograms } from './core/warm-programs.js';
import { readQuality } from './core/quality.js';
import { createHud } from './ui/hud.js';

const canvas = document.getElementById('c');
// Cinematic smooths edges in its own texture (post.js); the canvas would only waste memory on it.
const renderer = new THREE.WebGLRenderer({ canvas, antialias: readQuality() !== 'cinematic', powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(60, innerWidth / innerHeight, 0.3, 5000);
addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});

const bar = document.getElementById('loading-bar'), msg = document.getElementById('loading-msg');
const ctx = createContext({
  renderer, scene, camera,
  onProgress(m, f) { msg.textContent = m; if (f != null) bar.style.width = `${Math.round(f * 100)}%`; },
});
const params = new URLSearchParams(location.search);
window.__game = { ctx, errors: [], ready: false };

const modules = import.meta.glob('./features/*.js', { eager: true });
const features = Object.entries(modules)
  .map(([path, m]) => ({ path, ...(m.default || {}) }))
  .filter((f) => typeof f.init === 'function')
  .filter((f) => !params.get('only') || params.get('only').split(',').includes(f.name) || f.name === 'environment')
  .sort((a, b) => (a.order ?? 100) - (b.order ?? 100));

const player = createBike(ctx);
const updateHud = createHud(ctx);
const drawFrame = createPost(ctx);
const clock = new THREE.Clock();

// ---------- Fly-over intro: hover above the city, click a street to land on a bike.
const fly = { target: new THREE.Vector3(0, 0, 0), dist: 650, yaw: 0.6, pitch: 0.95, keys, landing: null, still: false, place: placeFly };
ctx.fly = fly; // for features that move the fly-over (map-gestures.js)
addEventListener('wheel', (e) => { if (ctx.mode === 'fly') fly.dist = THREE.MathUtils.clamp(fly.dist * (1 + e.deltaY * 0.001), 80, 2500); }, { passive: true });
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
  if (e.code === 'Enter' && ctx.mode === 'fly') land(fly.target.x, fly.target.z);
  if (e.code === 'KeyF' && ctx.mode === 'ride') { ctx.mode = 'fly'; fly.target.copy(player.position); fly.dist = 300; player.model.visible = false; }
});

function land(x, z, instant = false) {
  const swoop = !instant && !matchMedia('(prefers-reduced-motion: reduce)').matches;
  // From the air: ride off the way you were looking, so that the view need not swing round.
  player.spawnOnRoad(x, z, swoop ? Math.atan2(x - camera.position.x, z - camera.position.z) : null, swoop);
  if (!swoop) { ctx.mode = 'ride'; return; }
  ctx.mode = 'landing';
  fly.landing = createLanding(ctx);
}

ctx.land = land; // the map sends you places

function placeFly() {
  camera.position.set(
    fly.target.x + Math.sin(fly.yaw) * Math.cos(fly.pitch) * fly.dist,
    fly.target.y + Math.sin(fly.pitch) * fly.dist,
    fly.target.z + Math.cos(fly.yaw) * Math.cos(fly.pitch) * fly.dist);
  camera.lookAt(fly.target);
}

function updateFly(dt) {
  if (ctx.mode === 'fly') {
    const s = fly.dist * 0.9 * dt;
    const fwd = new THREE.Vector3(-Math.sin(fly.yaw), 0, -Math.cos(fly.yaw)), right = new THREE.Vector3(-fwd.z, 0, fwd.x);
    if (fly.keys.has('KeyW') || fly.keys.has('ArrowUp')) fly.target.addScaledVector(fwd, s);
    if (fly.keys.has('KeyS') || fly.keys.has('ArrowDown')) fly.target.addScaledVector(fwd, -s);
    if (fly.keys.has('KeyD')) fly.target.addScaledVector(right, s);
    if (fly.keys.has('KeyA')) fly.target.addScaledVector(right, -s);
    if (fly.keys.has('ArrowLeft') || fly.keys.has('KeyQ')) fly.yaw += dt;
    if (fly.keys.has('ArrowRight') || fly.keys.has('KeyE')) fly.yaw -= dt;
    if (!fly.keys.size && !fly.still) fly.yaw += dt * 0.03; // gentle drift
    fly.target.y += (ctx.heightAt(fly.target.x, fly.target.z) - fly.target.y) * Math.min(1, dt * 3);
    placeFly();
  } else if (ctx.mode === 'landing' && fly.landing(dt)) ctx.mode = 'ride';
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

async function boot() {
  ctx.mark('bootStart');
  let i = 0;
  for (const f of features) {
    ctx.progress(`Building ${f.name}`, 0.1 + 0.85 * (i++ / features.length));
    const t = performance.now();
    try {
      // Yield so the loading bar repaints between heavy features.
      await new Promise((r) => setTimeout(r, 0));
      await f.init(ctx);
      // Submit this feature's shaders now, so they link in parallel while the next feature builds.
      // Not before there is a sun: shaders depend on the lights.
      prepareScene(ctx);
      if (ctx.sun) compileNew();
    } catch (err) {
      // One broken feature must not take the whole city down.
      console.error(`[feature ${f.name}]`, err);
      window.__game.errors.push(`${f.name}: ${err.message}`);
    }
    ctx.timings[`feature:${f.name}`] = Math.round(performance.now() - t);
  }
  const tb = performance.now();
  for (const [name, work] of ctx._background) {
    try { await work; } catch (err) {
      console.error(`[feature ${name}]`, err);
      window.__game.errors.push(`${name}: ${err.message}`);
    }
  }
  ctx.timings.background = Math.round(performance.now() - tb); // only the time spent waiting
  const tp = performance.now();
  optimiseScene(ctx, warm);
  ctx.timings.perf = Math.round(performance.now() - tp);
  ctx.mode = 'fly';
  const sx = parseFloat(params.get('x')), sz = parseFloat(params.get('z'));
  if (params.has('ride')) land(isNaN(sx) ? 0 : sx, isNaN(sz) ? 0 : sz, true);
  compileNew();
  ctx.mark('ready');
  window.__game.ready = true;
  document.getElementById('loading').classList.add('done');
  document.getElementById('hud').hidden = false;
  ctx._startLater();
  console.info('[timings]', JSON.stringify(ctx.timings), '[stats]', JSON.stringify(ctx.stats));
}

window.__game.land = (x, z) => land(x, z, true);
window.__game.player = player;

renderer.setAnimationLoop(() => {
  const dt = Math.min(clock.getDelta(), 0.1);
  if (ctx.mode !== 'loading') {
    updateFly(dt);
    ctx._update(dt);
    updateHud(dt);
    // Not while loading (the city is hidden and still changing), nor behind the full map.
    if (!ctx.covered) drawFrame();
  }
});

boot();
