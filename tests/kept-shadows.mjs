// While riding, the far half of the shadow map is drawn in every other frame (sun-shadow.js): never more seldom, and in every frame when the camera turns or jumps, when frames
// take long, and while the city is being built. The half that is kept must not be cleared, and the shaders always need both.
// From the air all is drawn four times a second, and in between the traffic, over a copy of the near half without it, so that no car runs away from its shadow.
// run-all: 1 s
import * as THREE from 'three';

let failed = 0;
const check = (what, ok, more = '') => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${what} (${more})`); if (!ok) failed++; };
globalThis.location ??= { search: '' };
const { installSunShadow, swapSun } = await import('../src/core/sun-shadow.js');

let now = 1000;
performance.now = () => now;
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(60, 16 / 9, 0.3, 5000), src = new THREE.DirectionalLight(), updates = [], frames = [];
src.position.set(50, 100, 30); src.castShadow = true;
scene.add(src, src.target);
let broken = false;
const log = []; // what the graphics card is asked to do, in turn
const renderer = {
  capabilities: { maxTextureSize: 8192 }, initRenderTarget() {}, setRenderTarget(t) { log.push(t === shadow.map ? 'bind' : 'bind something else'); },
  copyTextureToTexture(from, to, box) { if (box.max.x !== shadow.map.width / 2) log.push('too wide'); log.push(from === shadow.map.depthTexture ? 'keep' : to === shadow.map.depthTexture ? 'put back' : 'copy something else'); },
  shadowMap: {
    render(lights, s, view) { // as three.js does it
      if (!lights.length) return; // as three.js does
      const { shadow } = lights[0];
      if (!shadow.autoUpdate && !shadow.needsUpdate) { frames.push({ count: 0 }); return; }
      shadow.map ??= new THREE.WebGLRenderTarget(shadow.mapSize.x * 2, shadow.mapSize.y, { depthTexture: new THREE.DepthTexture(shadow.mapSize.x * 2, shadow.mapSize.y) });
      const count = shadow.getViewportCount(), { map } = shadow, drew = [];
      if (broken) throw new Error('on purpose');
      shadow.updateMatrices(lights[0], view);
      log.push(`clear ${map.scissorTest ? map.scissor.toArray().join('/') : 'all'}`);
      for (let i = 0; i < count; i++) {
        shadow.getViewport(i);
        const { mask } = shadow.camera.layers;
        log.push(`${i ? 'far' : 'near'}: ${(mask & 1 ? 'houses' : '') + (mask & 8 ? 'cars' : '')}`);
      }
      frames.push({ count, cleared: map.scissorTest ? map.scissor.toArray().join() : 'all', far: shadow.getMatrix(1).elements.join(), near: shadow.getMatrix(0).elements.join() });
      shadow.needsUpdate = false;
    },
  },
};
const ctx = { scene, camera, renderer, sun: src, quality: 'standard', mode: 'ride', heightAt: () => 0, loading: { active: false }, player: { position: new THREE.Vector3() }, onUpdate: (f) => updates.push(f) };
swapSun(ctx);
const shadow = installSunShadow(ctx), sun = scene.children.find((o) => o.name === 'sun');
let turn = 0, moved;
shadow.onCascade = (i, frustum, layers) => log.push(`fill ${i}:${layers}`);
/** Frames of `ms`: what each drew. */
function ride(n, ms, { step = 0.13, angle = 0, high = 2 } = {}) {
  frames.length = 0;
  for (let i = 0; i < n; i++) {
    now += ms; turn += angle;
    camera.position.x += step; camera.position.y = high; camera.rotation.y = turn;
    updates.forEach((u) => u(ms / 1000));
    camera.updateMatrixWorld(); sun.updateMatrixWorld();
    renderer.shadowMap.render([sun], scene, camera);
    if (shadow.getViewportCount() !== 2) failed++;
  }
  return frames.map((f) => f.count).join('');
}
ride(4, 16);
const steady = ride(8, 16);
check('every other frame', steady === '12121212' || steady === '21212121', steady);
check('only the near half is cleared then', frames.every((f) => f.cleared === (f.count === 1 ? `0,0,${shadow.map.width / 2},${shadow.map.height}` : 'all')), frames.slice(0, 2).map((f) => f.cleared).join(' | '));
check('and the matrix of the far half stays the one it was drawn with', frames.every((f, i) => !i || (f.count === 1) === (f.far === frames[i - 1].far)), 'compared from frame to frame');
check('the near half follows in every frame', frames.every((f, i) => f.count && (!i || f.near !== frames[i - 1].near)), 'its matrix, from frame to frame');
if (frames.at(-1).count !== 2) ride(1, 16);
const spare = shadow._cascadeData[0].z - shadow._frustums[1].used.begin;
check('the far half begins early enough for the way it may be kept', frames.at(-1).count === 2 && spare >= 1.5, `${spare.toFixed(2)} m before it is seen, 1.5 needed`);
const all = '22222222';
for (const [what, got] of [
  ['a turn of 3° a frame', ride(8, 16, { angle: 0.052 })], ['jumps of 5 m', ride(8, 16, { step: 5 })], ['frames of 70 ms', ride(8, 70)],
  ['while the city is being built', (ctx.loading.active = true, ride(8, 16))],
]) check(`always all: ${what}`, got.slice(1) === all.slice(1), got);
ctx.loading.active = false;
ride(4, 16, { high: 40 });
const HALF = `clear 0/0/${shadow.map.width / 2}/${shadow.map.height}`, WHOLE = `fill 0:3,${HALF},near: houses,keep,fill 0:8,fill 1:11,clear all,put back,bind,near: cars,far: housescars`, CARS = `fill 0:8,${HALF},put back,bind,near: cars`;
/** What each of n frames drew from 40 m: W the whole map, c the cars, - nothing. */
const air = (n, how) => {
  let all = '';
  for (let i = 0; i < n; i++) { log.length = 0; ride(1, 16, { high: 40, step: 0, ...how }); const did = log.join(); all += did === WHOLE ? 'W' : did === CARS ? 'c' : did ? `(${did})` : '-'; }
  return all;
};
const hover = air(64), at = () => [0, 1].map((i) => shadow.getMatrix(i).elements.join()).join();
check('from 40 m up the cars in every frame, over the houses, and all four times a second', /^[Wc]+$/.test(hover) && [3, 4, 5].includes(hover.split('W').length - 1), hover);
check('and from 40 m up all of it as soon as the view has moved', (moved = air(8, { step: 5 })) === 'WWWWWWWW', moved);
air(1, { step: 5 });
check('the far half begins where the near one fades, also when that was begun before', shadow._cascadeData[1].x === shadow._cascadeData[0].z);
const drawnWith = at(); src.position.x += 1; // the sun goes on
check('the cars are drawn from where the houses were', (moved = air(3)) === 'ccc' && at() === drawnWith, moved);
ctx.loading.active = true; ride(1, 16, { high: 40, step: 50 }); ctx.loading.active = false; log.length = 0;
check('no copy is used that belongs to an older map', (moved = air(2)) === '--', moved);
air(1, { high: 500, step: 5 });
check('from 500 m, where one still sees them drive, the cars too', (moved = air(3, { high: 500 })) === 'ccc', moved);
shadow.needsUpdate = shadow._split = true; shadow._stillFits = shadow._onlyMoving = false; log.length = 0;
renderer.shadowMap.render([], scene, camera);
check('a picture without lights, drawn in between, neither draws nor copies', !log.length, log.join());
ride(4, 16, { high: 1000 });
const high = ride(8, 16, { high: 1000, step: 0 });
check('from 1000 m up, where a car is a dot, nothing in between', !high.includes('1') && high.includes('0') && shadow.camera.layers.mask === 11, high);
ride(4, 16);
broken = true;
for (let i = 0; i < 2; i++) try { ride(1, 16); } catch { /* on purpose */ }
check('all is as before when drawing fails', shadow.getViewportCount() === 2 && !shadow.map.scissorTest, `${shadow.getViewportCount()} halves`);
process.exit(failed ? 1 : 0);
