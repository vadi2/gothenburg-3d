// skip-hidden.js shortens the walks of three.js through the scene. Here three.js's own full walk checks it on scenes in which
// anything may change between two frames: nothing that shows, casts a shadow or has moved may be missed.
import * as THREE from 'three';
import { skipHidden } from '../src/core/skip-hidden.js';

let failed = 0;
const check = (what, ok, more = '') => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}${more === '' ? '' : ` (${more})`}`); if (!ok) failed++; };
let seed = 7;
const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
const pick = (list) => list[Math.floor(rnd() * list.length)];
const geometry = new THREE.BufferGeometry(), camera = new THREE.PerspectiveCamera();

function mesh(still = rnd() < 0.7) {
  const m = new THREE.Mesh(geometry);
  m.position.set(rnd() * 100, rnd(), rnd() * 100);
  m.castShadow = rnd() < 0.3; m.visible = rnd() < 0.7;
  if (rnd() < 0.5) m.layers.mask = 0;
  if (still) { m.matrixAutoUpdate = false; m.updateMatrix(); }
  return m;
}
/** What three.js visits: its two walks, WebGLRenderer.projectObject and WebGLShadowMap.renderObject. */
function walk(o, wanted, out = new Set()) {
  if (!o.visible) return out;
  if (o.isMesh && o.layers.mask !== 0 && wanted(o)) out.add(o);
  for (const c of o.children) walk(c, wanted, out);
  return out;
}
const shows = () => true, casts = (o) => o.castShadow, equal = (a, b) => a.size === b.size && [...a].every((o) => b.has(o));
/** The matrix of all that shows, worked out from the top. */
function wrong(o, above, bad = []) {
  if (!o.visible) return bad;
  const m = new THREE.Matrix4().compose(o.position, o.quaternion, o.scale).premultiply(above);
  if (o.layers.mask !== 0 && m.elements.some((v, i) => Math.abs(v - o.matrixWorld.elements[i]) > 1e-9)) bad.push(o);
  for (const c of o.children) wrong(c, m, bad);
  return bad;
}

let visited = 0, there = 0, missedPicture = 0, missedShadow = 0, wrongMatrix = 0, notRestored = 0;
const FRAMES = 40, SCENES = 25;
for (let s = 0; s < SCENES; s++) {
  const scene = new THREE.Scene(), hidden = skipHidden(), groups = [scene], all = [];
  const add = (parent, o) => { parent.add(o); all.push(o); return o; };
  for (let i = 0; i < 6; i++) { const g = rnd() < 0.5 ? new THREE.Group() : mesh(); groups.push(add(pick(groups), g)); }
  for (let i = 0; i < 400; i++) { const m = add(pick(groups), mesh()); if (rnd() < 0.1) add(m, mesh()); }
  groups.forEach((g) => { if (rnd() < 0.8) hidden.watch(g); });
  hidden.watch(scene);
  for (let f = 0; f < FRAMES; f++) {
    // Nobody tells of these: things are shown, move, come and go, and a whole group moves.
    for (let i = 0; i < 6; i++) { const o = pick(all); o.visible = !o.visible; }
    for (let i = 0; i < 6; i++) { const o = pick(all); o.position.x += rnd(); if (!o.matrixAutoUpdate) o.updateMatrix(); }
    if (rnd() < 0.3) { const g = pick(groups.slice(1)); g.position.z += 1; if (!g.matrixAutoUpdate) g.updateMatrix(); }
    if (rnd() < 0.5) add(pick(groups), mesh());
    if (rnd() < 0.3) { const o = pick(all.filter((x) => x.parent && !x.children.length && !groups.includes(x))); o.removeFromParent(); all.splice(all.indexOf(o), 1); }
    if (rnd() < 0.2) { for (let i = 0; i < 20; i++) { const o = pick(all); o.layers.mask ^= 1; o.castShadow = !o.castShadow; } hidden.refresh(); }
    if (rnd() < 0.3) { const g = pick(groups), o = pick(all.filter((x) => x.parent && x.parent !== g && !x.children.length && !groups.includes(x))); g.add(o); } // to another group
    const before = new Map([scene, ...all].map((o) => [o, o.children.slice()])), picture = walk(scene, shows), shadow = walk(scene, casts);
    // As in WebGLRenderer.render()
    scene.updateMatrixWorld();
    wrongMatrix += wrong(scene, new THREE.Matrix4()).length;
    hidden.begin(camera);
    if (!equal(walk(scene, shows), picture)) missedPicture++;
    scene.traverse(() => visited++);
    for (const l of before.values()) there += l.length;
    hidden.shadows();
    if (!equal(walk(scene, casts), shadow)) missedShadow++;
    if (rnd() < 0.2) { // a mirror draws the scene once more
      if (rnd() < 0.5) hidden.refresh();
      scene.updateMatrixWorld(); hidden.begin(camera);
      if (!equal(walk(scene, shows), picture)) missedPicture++;
    }
    hidden.end();
    for (const [o, l] of before) if (o.children.length !== l.length || o.children.some((c, i) => c !== l[i])) notRestored++;
  }
}
const frames = `${SCENES * FRAMES} frames`;
check('nothing that shows is missed in the picture', !missedPicture, `${missedPicture} of ${frames}`);
check('nothing that casts a shadow is missed', !missedShadow, `${missedShadow} of ${frames}`);
check('the matrix of all that shows is right', !wrongMatrix, `${wrongMatrix} wrong in ${frames}`);
check('all children are back after the frame', !notRestored, notRestored);
check('and it is worth it', visited < there * 0.65, `visits ${(100 * visited / there).toFixed(0)}%`);

{ // someone changes a matrix without a word and then asks for all of them
  const scene = new THREE.Scene(), hidden = skipHidden();
  for (let i = 0; i < 30; i++) { const m = mesh(true); m.layers.mask = 0; scene.add(m); }
  hidden.watch(scene); scene.updateMatrixWorld();
  scene.children[3].matrix.setPosition(5, 6, 7);
  scene.updateMatrixWorld(true);
  check('scene.updateMatrixWorld(true) means all', scene.children[3].matrixWorld.elements[13] === 6);
}
{ // watched only when the group has its matrix, and its children do not have theirs yet
  const scene = new THREE.Scene(), hidden = skipHidden(), house = mesh(false);
  scene.add(house); house.visible = true; house.position.set(391, 7, 805); house.updateWorldMatrix(true, false);
  const wall = new THREE.Mesh(geometry); wall.matrixAutoUpdate = false; house.add(wall);
  hidden.watch(scene); hidden.watch(house);
  scene.updateMatrixWorld();
  check('children that were there before', wall.matrixWorld.elements[12] === 391, wall.matrixWorld.elements[12]);
}
process.exit(failed ? 1 : 0);
