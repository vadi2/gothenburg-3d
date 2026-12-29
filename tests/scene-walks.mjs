// skip-hidden.js shortens the walks of three.js through the scene. Here full walks, written as three.js does them, check it on
// scenes that change between frames: things are shown, hidden, moved, added and removed without a word, `layers` and `castShadow`
// with a touch() or refresh(). Nothing that shows, casts a shadow or has moved may be missed. And then how perf.js uses it.
// run-all: 1 s
import * as THREE from 'three';
import { skipHidden } from '../src/core/skip-hidden.js';
import { depthFirst } from '../src/core/depth-first.js';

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
  const scene = new THREE.Scene(), hidden = skipHidden(scene), groups = [scene], all = [];
  const add = (parent, o) => { parent.add(o); all.push(o); return o; };
  for (let i = 0; i < 6; i++) { const g = rnd() < 0.5 ? new THREE.Group() : mesh(); groups.push(add(pick(groups), g)); }
  for (let i = 0; i < 400; i++) { const m = add(pick(groups), mesh()); if (rnd() < 0.1) add(m, mesh()); }
  groups.forEach((g) => { if (rnd() < 0.8) hidden.watch(g); });
  hidden.watch(scene);
  /** What can be taken out or moved by itself. */
  const loose = () => all.filter((o) => o.parent && !o.children.length && !groups.includes(o));
  for (let f = 0; f < FRAMES; f++) {
    // Nobody tells of these: things are shown, move, come and go, and a whole group moves.
    for (let i = 0; i < 6; i++) { const o = pick(all); o.visible = !o.visible; }
    for (let i = 0; i < 6; i++) { const o = pick(all); o.position.x += rnd(); if (!o.matrixAutoUpdate) o.updateMatrix(); }
    if (rnd() < 0.3) { const g = pick(groups.slice(1)); g.position.z += 1; if (!g.matrixAutoUpdate) g.updateMatrix(); }
    if (rnd() < 0.5) add(pick(groups), mesh());
    if (rnd() < 0.3) { const o = pick(loose()); o.removeFromParent(); all.splice(all.indexOf(o), 1); }
    if (rnd() < 0.2) {
      const each = rnd() < 0.5; // told one by one, or all at once
      for (let i = 0; i < 20; i++) { const o = pick(all); o.layers.mask ^= 1; o.castShadow = !o.castShadow; if (each) hidden.touch(o); }
      if (!each) hidden.refresh();
    }
    if (rnd() < 0.2) hidden.renew();
    hidden.step();
    if (rnd() < 0.3) { const g = pick(groups), o = pick(loose().filter((x) => x.parent !== g)); g.add(o); } // to another group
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
    hidden.picture();
    if (!equal(walk(scene, shows), picture)) missedPicture++; // the water draws the scene once more, without begin(): water-mirror.js
    if (rnd() < 0.2) { // and something else with it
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
  const scene = new THREE.Scene(), hidden = skipHidden(scene);
  for (let i = 0; i < 30; i++) { const m = mesh(true); m.layers.mask = 0; scene.add(m); }
  hidden.watch(scene); scene.updateMatrixWorld();
  scene.children[3].matrix.setPosition(5, 6, 7);
  scene.updateMatrixWorld(true);
  check('scene.updateMatrixWorld(true) means all', scene.children[3].matrixWorld.elements[13] === 6);
}
{ // watched only when the group has its matrix, and its children do not have theirs yet
  const scene = new THREE.Scene(), hidden = skipHidden(scene), house = mesh(false);
  scene.add(house); house.visible = true; house.position.set(391, 7, 805); house.updateWorldMatrix(true, false);
  const wall = new THREE.Mesh(geometry); wall.matrixAutoUpdate = false; house.add(wall);
  hidden.watch(scene); hidden.watch(house);
  scene.updateMatrixWorld();
  check('children that were there before', wall.matrixWorld.elements[12] === 391, wall.matrixWorld.elements[12]);
}
{ // How much each walk visits in a scene where nothing changes
  const scene = new THREE.Scene(), hidden = skipHidden(scene);
  const add = (mask, visible, castShadow) => { const m = new THREE.Mesh(geometry); m.layers.mask = mask; Object.assign(m, { visible, castShadow, matrixAutoUpdate: false }); scene.add(m); };
  for (let i = 0; i < 50; i++) { add(0, true, true); add(1, false, true); add(1, true, false); add(1, true, true); }
  hidden.watch(scene); scene.updateMatrixWorld();
  let visits = 0, forced = 0;
  for (const o of scene.children) { const own = o.updateMatrixWorld; o.updateMatrixWorld = function (force) { visits++; if (force) forced++; own.call(this, force); }; }
  scene.updateMatrixWorld();
  check('matrices: only what shows, and none worked out again', visits === 100 && !forced, `${visits}, ${forced}`);
  hidden.begin(camera); const seen = scene.children.length; hidden.shadows(); const cast = scene.children.length; hidden.end();
  check('the picture: what shows; the shadows: what casts one', seen === 100 && cast === 50, `${seen}, ${cast}`);
  const own = new THREE.PerspectiveCamera(); own.layers.set(5);
  hidden.begin(own);
  check('a camera with a layer of its own sees all', scene.children.length === 200, scene.children.length);
  hidden.end();
}
{ // What has long stood still is visited in every 8th frame only, but found when it moves after all, or gets a child, or its group moves
  const scene = new THREE.Scene(), hidden = skipHidden(scene), group = new THREE.Group(), frames = (n) => { for (let i = 0; i < n; i++) { hidden.step(); scene.updateMatrixWorld(); } };
  for (let i = 0; i < 40; i++) { const house = new THREE.Group(); house.position.set(i, 0, 0); house.add(new THREE.Mesh(geometry)); group.add(house); }
  scene.add(group); group.position.x = 3; hidden.watch(group); hidden.watch(scene);
  let visits = 0; for (const o of group.children) { const own = o.updateMatrixWorld; o.updateMatrixWorld = function (force) { visits++; own.call(this, force); }; }
  frames(1); hidden.renew(); frames(1); visits = 0; frames(8);
  check('still, but not for long: visited in every frame', visits === 320, visits);
  frames(200); hidden.renew(); frames(2); visits = 0; frames(8);
  check('still for long: once in eight frames', visits === 40, visits);
  const [a, b, c, d, e] = group.children, late = new THREE.Object3D(), x = (o) => o.matrixWorld.elements[12];
  a.position.x = 50; late.position.x = 7; b.add(late); c.children[0].position.x = 9; frames(8);
  check('found within 8 frames when it moves, or gets a child, or something in it moves', x(a) === 53 && x(late) === 11 && x(c.children[0]) === 14, [x(a), x(late), x(c.children[0])]);
  d.visible = false; frames(9); d.position.x = 60; d.visible = true; frames(1);
  check('what was hidden and is shown somewhere else is there at once', x(d) === 63, x(d));
  d.position.x = 3;
  let behind = 0; for (let i = 0; i < 30; i++) { a.position.x += 1; frames(1); if (x(a) !== a.position.x + 3) behind++; }
  check('and then in every frame', behind === 0, behind);
  group.position.x = 4; frames(1);
  check('at once when its group moves', x(d) === 7 && x(d.children[0]) === 7 && x(e) === 8);
}
{ // The copy that is drawn first (depth-first.js) stands where its wall does as soon as it is there: nobody may visit it for some frames
  const walls = depthFirst(), wall = new THREE.Mesh(geometry), house = new THREE.Group(); wall.userData.depthFirst = true; wall.position.x = 40; house.position.x = 100; house.add(wall); house.updateMatrixWorld();
  const copy = walls.add(wall); walls.update(new THREE.Vector3(100, 0, 0));
  check('a wall drawn first stands in its place at once', copy.parent === wall && copy.matrixWorld.elements[12] === 140, copy.matrixWorld.elements[12]);
}
{ // The same for a watched group in another, and for what goes from one group to another after a long rest
  const scene = new THREE.Scene(), hidden = skipHidden(scene), x = (o) => o.matrixWorld.elements[12], frames = (n) => { for (let i = 0; i < n; i++) { hidden.step(); scene.updateMatrixWorld(); hidden.begin(camera); hidden.end(); } };
  const row = (parent) => { for (let i = 0; i < 40; i++) { const o = new THREE.Group(); o.position.x = i; parent.add(o); } hidden.watch(parent); return parent; };
  const earlier = row(new THREE.Group()), outer = row(new THREE.Group()), inner = row(new THREE.Group());
  scene.add(earlier, outer); earlier.position.z = 5; outer.add(inner); hidden.watch(scene);
  for (const n of [2, 200, 20, 200, 20]) { frames(n); hidden.renew(); } frames(20); // a group inside a calm one is sorted later than that
  const kids = inner.children.slice(); let late = 0;
  for (const o of kids) { o.position.x = 100; frames(9); if (x(o) !== 100) late++; o.position.x = 200; frames(1); if (x(o) !== 200) late++; }
  check('a watched group in another: each is found when it moves, and then in every frame', late === 0, late);
  let wrong = 0;
  for (const o of outer.children.slice(0, 24)) { earlier.add(o); frames(1); o.position.x = 300; frames(9); if (x(o) !== 300) wrong++; }
  check('what goes to another group after a long rest is found there', wrong === 0, wrong);
}
{ // Hidden, but something may ask where it is
  const scene = new THREE.Scene(), hidden = skipHidden(scene);
  for (let i = 0; i < 30; i++) { const m = mesh(true); m.layers.mask = 0; scene.add(m); }
  const boat = new THREE.Mesh(geometry), group = new THREE.Group(), person = new THREE.SkinnedMesh(geometry), part = new THREE.Object3D(), bone = new THREE.Object3D();
  boat.layers.mask = 0; group.visible = person.visible = false; group.add(part); person.add(bone);
  scene.add(boat, group, person); hidden.watch(scene); scene.updateMatrixWorld(); scene.updateMatrixWorld();
  for (const o of [boat, group, person]) o.position.x = 9;
  scene.updateMatrixWorld();
  check('what moves unseen is where it should be: a boat, part of a group, a bone', [boat, part, bone].every((o) => o.matrixWorld.elements[12] === 9));
  const late = new THREE.Mesh(geometry); late.layers.mask = 0; late.matrixAutoUpdate = false; late.position.x = 4; late.updateMatrix(); late.matrixWorldNeedsUpdate = false;
  scene.add(late); scene.updateMatrixWorld();
  check('and what arrives hidden', late.matrixWorld.elements[12] === 4);
}
{ // A group that is taken out is let go of, and as good as new if it comes back
  const scene = new THREE.Scene(), hidden = skipHidden(scene), group = new THREE.Group();
  for (let i = 0; i < 30; i++) { const m = new THREE.Mesh(geometry); m.layers.mask = 0; m.matrixAutoUpdate = false; group.add(m); }
  scene.add(group); hidden.watch(scene); hidden.watch(group); scene.updateMatrixWorld();
  group.removeFromParent(); hidden.refresh();
  check('a group that left the scene is let go of', !Object.hasOwn(group, 'updateMatrixWorld') && !group._listeners.childadded.length && group.children.length === 30);
  group.position.x = 7; scene.add(group); scene.updateMatrixWorld();
  const right = () => group.children.every((o) => o.matrixWorld.elements[12] === group.position.x);
  const back = right();
  hidden.watch(group); group.position.x = 8; scene.updateMatrixWorld();
  check('and right again if it comes back', back && right());
}
{ // Asked for again while a round of sorting is still going on: what changed meanwhile in a group that had its turn is found as well
  const scene = new THREE.Scene(), hidden = skipHidden(scene), groups = [0, 1, 2, 3].map(() => new THREE.Group());
  for (const g of groups) { scene.add(g); for (let i = 0; i < 2000; i++) { const m = new THREE.Mesh(geometry); m.matrixAutoUpdate = false; g.add(m); } hidden.watch(g); }
  hidden.watch(scene);
  const frame = () => { hidden.step(); scene.updateMatrixWorld(); hidden.begin(camera); hidden.shadows(); const n = walk(scene, casts).size; hidden.end(); return n; };
  frame(); hidden.renew(); frame();
  for (const g of groups) g.children[7].castShadow = true;
  hidden.renew();
  let found = 0;
  for (let f = 0; f < 10; f++) found = frame();
  check('asked for twice, all are sorted again', found === 4, `${found} of 4`);
}
{ // Lists that are given up in the middle of a frame, as enough is shown at once
  const scene = new THREE.Scene(), hidden = skipHidden(scene);
  for (let i = 0; i < 20; i++) { const m = mesh(true); m.visible = false; m.layers.mask = 1; scene.add(m); }
  const all = scene.children.slice();
  hidden.watch(scene); scene.updateMatrixWorld(); hidden.begin(camera);
  for (const o of all) { o.visible = true; o.castShadow = true; }
  const left = [], look = () => left.push(scene.children?.length);
  scene.updateMatrixWorld(); hidden.begin(camera); look(); hidden.shadows(); look(); hidden.picture(); look();
  check('lists given up within a frame leave all children', left.join() === '20,20,20', left.join());
  hidden.end();
}

// ---------- perf.js: a street of 300 blocks, and a feature that lets things cast a shadow only near the camera, without telling
{
  Object.assign(globalThis, { location: { search: '' }, window: globalThis, innerWidth: 1280, innerHeight: 720, devicePixelRatio: 1 });
  globalThis.addEventListener ??= () => {};
  globalThis.document ??= { hidden: false, addEventListener() {} };
  const { optimiseScene } = await import('../src/core/perf.js');
  const scene = new THREE.Scene(), eye = new THREE.PerspectiveCamera(60, 16 / 9, 0.3, 5000), sun = new THREE.DirectionalLight(), blocks = new THREE.Group(), updates = [];
  scene.fog = new THREE.Fog('#fff', 10, 600);
  sun.position.set(50, 100, 30); sun.castShadow = true;
  scene.add(sun, sun.target, eye, blocks);
  const box = new THREE.BoxGeometry(80, 80, 80), material = new THREE.MeshLambertMaterial();
  for (let i = 0; i < 300; i++) { const m = new THREE.Mesh(box, material); m.position.set((i % 20) * 100, 0, Math.floor(i / 20) * 100); m.matrixAutoUpdate = false; m.updateMatrix(); blocks.add(m); }
  const all = blocks.children.slice();
  let light = null, counts = null;
  const renderer = {
    capabilities: { maxTextureSize: 8192 },
    shadowMap: { render() { light.shadow.onCascade(0, new THREE.Frustum()); counts = { list: blocks.children.length, shadow: walk(scene, casts) }; } }, // as three.js calls it, also as a method
  };
  const ctx = { scene, camera: eye, renderer, sun, quality: 'cinematic', mode: 'ride', stats: {}, timings: {}, heightAt: () => 0, groundAt: () => 0, player: { position: new THREE.Vector3() }, loading: { active: false }, onUpdate: (f) => updates.push(f), spare: (f) => f(), background() {} };
  updates.push(() => { for (const m of all) m.castShadow = m.position.distanceTo(eye.position) < 40; });
  optimiseScene(ctx, { add() {}, step() {} });
  light = scene.children.find((o) => o.name === 'sun');
  let picture = 0, shadow = 0, mirror = 0, longest = 0, lost = 0;
  for (let f = 0; f < 200; f++) {
    eye.position.set(f * 8, 2, 300);
    updates.forEach((u) => u(0.016));
    const p = walk(scene, shows), s = walk(scene, casts);
    scene.updateMatrixWorld(); eye.updateMatrixWorld();
    scene.onBeforeRender(renderer, scene, eye, null);
    if (!equal(walk(scene, shows), p)) picture++;
    renderer.shadowMap.render([], scene, eye);
    if (!equal(counts.shadow, s)) shadow++;
    longest = Math.max(longest, counts.list);
    if (!equal(walk(scene, shows), p)) mirror++;
    if (f % 2) scene.onAfterRender(renderer, scene, eye); else ctx._drawn(); // it failed: main.js tells
    if (blocks.children.length !== 300) lost++;
  }
  check('perf.js: nothing is missed in the picture, the shadows, or by the water', !picture && !shadow && !mirror, `${picture}, ${shadow}, ${mirror} of 200 frames`);
  check('perf.js: the shadows look only at what casts one', longest < 20, `${longest} of 300`);
  check('perf.js: all children are back, also if drawing failed', !lost, lost);

  // Tiles are looked at only when the way since the last look may have changed them: the same must show as if all were looked at
  const sheds = new THREE.Group(), shed = new THREE.BoxGeometry(120, 6, 10), at = new THREE.Vector3();
  for (let i = 0; i < 900; i++) { const m = new THREE.Mesh(shed, material); m.userData.maxDist = 500; m.position.set(rnd() * 3000, 0, rnd() * 3000); m.matrixAutoUpdate = false; m.updateMatrix(); sheds.add(m); }
  scene.add(sheds);
  shed.computeBoundingSphere();
  let wrongly = 0, changes = 0, was = [], turn = 0;
  for (let f = 0; f < 600; f++) {
    turn += (rnd() - 0.5) * 0.5;
    if (f % 150 === 149) eye.position.set(rnd() * 3000, 2, rnd() * 3000); // a jump on the map
    else eye.position.add(at.set(Math.cos(turn), 0, Math.sin(turn)).multiplyScalar(5 + rnd() * 20));
    if (f % 40 > 30) scene.fog.far = 150 + rnd() * 700;
    updates.forEach((u) => u(0.016));
    const now = sheds.children.map((m) => m.layers.mask);
    sheds.children.forEach((m, i) => { if (now[i] !== +(m.position.distanceTo(eye.position) - shed.boundingSphere.radius - 10 < Math.min(500, scene.fog.far))) wrongly++; });
    changes += now.filter((v, i) => v !== was[i]).length;
    was = now;
  }
  check('perf.js: near tiles show and far ones do not, on a winding way and in changing fog', !wrongly && changes > 1000, `${wrongly} wrong, ${changes} changes`);

  // The rider stands still, so nothing is sorted again but what has changed
  const frame = () => {
    updates.forEach((u) => u(0.016)); scene.updateMatrixWorld();
    const p = walk(scene, shows), s = walk(scene, casts);
    scene.onBeforeRender(renderer, scene, eye, null);
    const right = equal(walk(scene, shows), p);
    renderer.shadowMap.render([], scene, eye);
    scene.onAfterRender(renderer, scene, eye);
    return right && equal(counts.shadow, s);
  };
  let missed = 0;
  eye.position.set(1500, 2, 1500);
  for (const far of [200, 200, 300, 500, 800, 250, 600]) { scene.fog.far = far; if (!frame()) missed++; }
  check('perf.js: what comes out of the fog is drawn at once', !missed, `${missed} of 7 frames`);
  const yard = new THREE.Group(), add = (x, z) => { const m = new THREE.Mesh(box, material); m.castShadow = true; m.position.set(x, 0, z); m.matrixAutoUpdate = false; m.updateMatrix(); yard.add(m); return m; };
  blocks.add(yard);
  for (let i = 0; i < 40; i++) add(1500, 9000);
  for (let f = 0; f < 60; f++) frame();
  eye.position.x += 6; frame(); // the yard is left out of the shadows now
  const near = add(1520, 1500), far = add(3500, 1500);
  missed = 0;
  for (let f = 0; f < 60; f++) if (!frame() && f >= scene.children.length) missed++; // until then its turn may not have come
  check('perf.js: what arrives shows if it is near, and only then', !missed && near.layers.mask === 1 && far.layers.mask === 0, `${missed} frames, ${near.layers.mask}, ${far.layers.mask}`);
}
process.exit(failed ? 1 : 0);
