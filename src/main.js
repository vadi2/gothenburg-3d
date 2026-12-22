// Entry point: renderer, feature loading, fly-over intro, game loop.
// Features live in src/features/*.js and are discovered automatically — add a file, don't edit this one.
import * as THREE from 'three';
import { createContext } from './core/context.js';
import { createBike } from './bike/bike.js';
import { optimiseScene } from './core/perf.js';

const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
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
const clock = new THREE.Clock();

// ---------- Fly-over intro: hover above the city, click a street to land on a bike.
const fly = { target: new THREE.Vector3(0, 0, 0), dist: 650, yaw: 0.6, pitch: 0.95, keys: new Set(), anim: null };
addEventListener('keydown', (e) => fly.keys.add(e.code));
addEventListener('keyup', (e) => fly.keys.delete(e.code));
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
  if (e.code === 'Enter' && ctx.mode === 'fly') land(fly.target.x, fly.target.z);
  if (e.code === 'KeyF' && ctx.mode === 'ride') { ctx.mode = 'fly'; fly.target.copy(player.position); fly.dist = 300; player.model.visible = false; }
});

function land(x, z, instant = false) {
  player.spawnOnRoad(x, z);
  if (instant) { ctx.mode = 'ride'; return; }
  ctx.mode = 'landing';
  fly.anim = { t: 0, from: camera.position.clone(), fromLook: fly.target.clone() };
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
    if (!fly.keys.size) fly.yaw += dt * 0.03; // gentle drift
    fly.target.y += (ctx.heightAt(fly.target.x, fly.target.z) - fly.target.y) * Math.min(1, dt * 3);
    camera.position.set(
      fly.target.x + Math.sin(fly.yaw) * Math.cos(fly.pitch) * fly.dist,
      fly.target.y + Math.sin(fly.pitch) * fly.dist,
      fly.target.z + Math.cos(fly.yaw) * Math.cos(fly.pitch) * fly.dist);
    camera.lookAt(fly.target);
  } else if (ctx.mode === 'landing') {
    const a = fly.anim; a.t += dt / 2.2;
    const k = THREE.MathUtils.smootherstep(Math.min(a.t, 1), 0, 1);
    const p = player.position, h = player.heading;
    const end = new THREE.Vector3(p.x - Math.sin(h) * 5.5, p.y + 2.3, p.z - Math.cos(h) * 5.5);
    camera.position.lerpVectors(a.from, end, k);
    camera.lookAt(new THREE.Vector3().lerpVectors(a.fromLook, p, k));
    if (a.t >= 1) ctx.mode = 'ride';
  }
}

// ---------- HUD
const hud = document.getElementById('hud');
const hudStreet = document.getElementById('hud-street'), hudSpeed = document.getElementById('hud-speed'), hudHelp = document.getElementById('hud-help');
let hudT = 0;
function updateHud(dt) {
  if ((hudT += dt) < 0.25) return; hudT = 0;
  if (ctx.mode === 'ride') {
    const r = ctx.nearestRoad(player.position.x, player.position.z, 25, (s) => !!s.name);
    hudStreet.textContent = r ? r.seg.name : '';
    hudSpeed.textContent = `${Math.round(Math.abs(player.speed) * 3.6)} km/h`;
    hudHelp.textContent = 'W/S ride · A/D steer · Shift sprint · R back to street · F fly';
  } else {
    hudStreet.textContent = 'Göteborg'; hudSpeed.textContent = '';
    hudHelp.textContent = 'Click a street to land on a bike · WASD move · Q/E rotate · wheel zoom · Enter land here';
  }
}

// ---------- Boot
async function initFeature(f) {
  const t = performance.now();
  try {
    // Yield so the loading bar repaints between heavy features.
    await new Promise((r) => setTimeout(r, 0));
    await f.init(ctx);
  } catch (err) {
    // One broken feature must not take the whole city down.
    console.error(`[feature ${f.name}]`, err);
    window.__game.errors.push(`${f.name}: ${err.message}`);
  }
  ctx.timings[`feature:${f.name}`] = Math.round(performance.now() - t);
}

async function boot() {
  ctx.mark('bootStart');
  // Features marked `deferred: true` start once the player can ride (HUD extras, never scene geometry).
  const now = features.filter((f) => !f.deferred);
  let i = 0;
  for (const f of now) {
    ctx.progress(`Building ${f.name}`, 0.1 + 0.85 * (i++ / now.length));
    await initFeature(f);
  }
  const tp = performance.now();
  optimiseScene(ctx);
  ctx.timings.perf = Math.round(performance.now() - tp);
  ctx.mode = 'fly';
  const sx = parseFloat(params.get('x')), sz = parseFloat(params.get('z'));
  if (params.has('ride')) land(isNaN(sx) ? 0 : sx, isNaN(sz) ? 0 : sz, true);
  renderer.compile(scene, camera);
  ctx.mark('ready');
  window.__game.ready = true;
  document.getElementById('loading').classList.add('done');
  hud.hidden = false;
  console.info('[timings]', JSON.stringify(ctx.timings), '[stats]', JSON.stringify(ctx.stats));
  for (const f of features) if (f.deferred) await initFeature(f);
}

window.__game.land = (x, z) => land(x, z, true);
window.__game.player = player;

renderer.setAnimationLoop(() => {
  const dt = Math.min(clock.getDelta(), 0.1);
  if (ctx.mode !== 'loading') {
    updateFly(dt);
    ctx._update(dt);
    updateHud(dt);
    renderer.render(scene, camera); // not while loading: the city is hidden and still changing
  }
});

boot();
