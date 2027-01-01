// The matrices of what stands still, kept in less memory (src/core/slim-instances.js, src/features/trees/places.js): the same numbers come back, whoever asks, and what somebody writes counts. Without a browser.
import * as THREE from 'three';
import { placesOf, putTrees } from '../src/features/trees/places.js';
import { compactInstances } from '../src/core/perf-instances.js';
import { makeWhenRead, packRows, slimInstances } from '../src/core/slim-instances.js';

let failed = 0;
const check = (what, ok, seen = '') => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}${seen === '' ? '' : ` (${seen})`}`); if (!ok) failed++; };
let seed = 5;
const rand = (a = 0, b = 1) => a + (b - a) * ((seed = (seed * 16807) % 2147483647) / 2147483647);
const same = (a, b) => a.length === b.length && a.every((v, i) => v === b[i] || (v !== v && b[i] !== b[i])); // -0 is 0
const N = 500, o = new THREE.Object3D(), up = new THREE.Vector3(0, 1, 0);
const matrices = (set) => { const all = new Float32Array(16 * N); for (let i = 0; i < N; i++) { o.scale.set(1, 1, 1); o.rotation.set(0, 0, 0); o.position.set(rand(-9000, 9000), rand(0, 90), rand(-9000, 9000)); set(o, i); o.updateMatrix(); o.matrix.toArray(all, 16 * i); } return all; };
const turned = (p, i) => p.quaternion.setFromAxisAngle(up, i ? rand(0, 7) : 0);

// ---------- The numbers
for (const [what, most, set] of [
  ['upright, all of one size', 20, turned],
  ['upright, each of its own size', 24, (p, i) => { turned(p, i); p.scale.setScalar(rand(0.5, 2)); }],
  ['upright, wider than tall', 24, (p, i) => { turned(p, i); const w = rand(0.5, 2); p.scale.set(w, rand(0.5, 2), w); }],
  ['upright, every measure its own', 32, (p, i) => { turned(p, i); p.scale.set(rand(1, 2), rand(1, 2), rand(1, 2)); }],
  ['not turned at all', 12, () => {}],
  ['leaning every way', 48, (p) => p.rotation.set(rand(0, 6), rand(0, 6), rand(0, 6))],
  ['half of them of no size', 24, (p, i) => { turned(p, i); p.scale.setScalar(i % 2); }],
]) {
  const all = matrices(set), rows = packRows(all, 16);
  check(`${what}: the same numbers from less`, rows && same(rows.put(new Float32Array(16 * N)), all) && rows.bytes / N <= most + 0.5, `${(rows?.bytes ?? 0) / N} of 64 bytes each`);
}
const paints = [[0.2, 0.2, 0.2], [0.9, 0.1, 0.3], [1, 1, 1]], colours = Float32Array.from({ length: 3 * N }, (_, i) => paints[Math.floor(i / 3) % 3][i % 3]);
check('few colours take a byte or two each', same(packRows(colours, 3).put(new Float32Array(3 * N)), colours) && packRows(colours, 3).bytes / N < 4, `${packRows(colours, 3).bytes / N} of 12 bytes`);
const noise = Float32Array.from({ length: 3 * N }, () => rand()), odd = Float32Array.from(colours); odd[7] = NaN; odd[8] = Infinity;
check('what has no order stays as it is', packRows(noise, 3) === null);
check('no number is lost on the way, whatever it is', same(packRows(odd, 3).put(new Float32Array(3 * N)), odd), 'NaN and Infinity');
check('a handful is not worth it', packRows(new Float32Array(16 * 20), 16) === null);

// ---------- Who reads and writes
const make = () => { const all = matrices(turned), a = new THREE.InstancedBufferAttribute(all.slice(), 16), made = { times: 0 }; makeWhenRead(a, () => { made.times++; return all.slice(); }); return { all, a, made }; };
const asked = (a) => !Object.getOwnPropertyDescriptor(a, 'array').get;
{
  const { all, a } = make();
  check('nobody has asked: no array', !asked(a) && a.count === N && a.itemSize === 16);
  check('who asks gets the numbers', same(a.array, all) && asked(a));
  a.onUploadCallback(); // as three.js does once the graphics card has it
  check('on the graphics card: it goes again, and comes again', !asked(a) && same(a.array, all));
  a.array[12] = 4711; a.needsUpdate = true;
  a.onUploadCallback();
  check('what somebody has written stays', asked(a) && a.array[12] === 4711);
}
{
  const { a } = make();
  a.array[12] = 4711; // before the first picture needsUpdate is not needed
  a.onUploadCallback();
  check('what somebody has written before it is drawn stays', asked(a) && a.array[12] === 4711);
}
{
  const { a } = make(), held = a.array;
  a.onUploadCallback();
  held[12] = 4711; a.needsUpdate = true;
  check('who has kept the array can still write to it', a.array === held && a.array[12] === 4711);
}
{
  const mesh = new THREE.InstancedMesh(new THREE.BoxGeometry(), new THREE.MeshBasicMaterial(), N), all = matrices(turned), m = new THREE.Matrix4();
  mesh.instanceMatrix.array.set(all);
  mesh.instanceColor = new THREE.InstancedBufferAttribute(colours.slice(), 3);
  const { matrix, colour, saved } = slimInstances(mesh), places = Uint16Array.from({ length: N + 9 }, (_, i) => (i < 9 ? 0 : N - 1 - (i - 9))), turnedRound = matrix.put(new Float32Array(16 * N), places, 9);
  check('a mesh is slim', saved > 50 * N && !asked(mesh.instanceMatrix) && !asked(mesh.instanceColor), `${saved / N} of 76 bytes each saved`);
  check('its instances can be put anywhere', Array.from({ length: N }, (_, i) => i).every((i) => turnedRound[16 * (N - 1 - i) + 12] === all[16 * i + 12] && turnedRound[16 * (N - 1 - i)] === all[16 * i]) && colour.put(new Float32Array(3 * N), places, 9)[3 * (N - 1)] === colours[0]);
  mesh.setMatrixAt(3, m.makeTranslation(1, 2, 3)); mesh.instanceMatrix.needsUpdate = true;
  check('one instance can still be moved, and the others stay', mesh.instanceMatrix.array[16 * 3 + 12] === 1 && mesh.instanceMatrix.array[16 * 4 + 12] === all[16 * 4 + 12]);
}

// ---------- Trees
for (const flat of [false, true]) {
  const all = matrices((p, i) => { turned(p, i); const w = rand(0.5, 2); p.scale.set(w, rand(0.5, 2), flat && i % 3 ? w * 0.4 : w); }), places = placesOf(all), to = new Float32Array(16 * (N + 5));
  putTrees(places, 0, N, to, 5);
  check(`${flat ? 'clipped trees' : 'trees'} keep their matrices`, same(to.subarray(80), all) && same(putTrees(places, 7, 2, new Float32Array(32), 0), all.subarray(112, 144)), `${places.step} numbers each`);
}
{
  const geometry = new THREE.BoxGeometry(), kinds = (n) => geometry.setAttribute('iKind', new THREE.InstancedBufferAttribute(Float32Array.from({ length: 2 * n }, (_, i) => i), 2).setUsage(THREE.DynamicDrawUsage));
  const rooms = (n) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(16 * n), 16).setUsage(THREE.DynamicDrawUsage); for (let i = 0; i < n; i++) at.makeTranslation((i % 50) - 25, 0, -10 - Math.floor(i / 50)).toArray(a.array, 16 * i); return a; };
  const at = new THREE.Matrix4(), mesh = new THREE.InstancedMesh(geometry, new THREE.MeshBasicMaterial(), 0), camera = new THREE.PerspectiveCamera(170, 1, 0.1, 5000);
  kinds(1024); mesh.instanceMatrix = rooms(1024); mesh.userData.elastic = true;
  camera.updateMatrixWorld();
  const compact = compactInstances(mesh, () => {}, { pixels: 1, px: 600 }), [view] = mesh.children;
  for (const n of [800, 4000, 30, 1500]) {
    kinds(n); mesh.instanceMatrix = rooms(n); mesh.count = n;
    const still = compact.same();
    compact.view(camera);
    const kind = view.geometry.attributes.iKind;
    check(`arrays for ${n} in place of the old ones: the copy has just these`, still && view.count === n && Array.from({ length: n }, (_, i) => i).every((i) => kind.getX(i) === 2 * i && view.instanceMatrix.array[16 * i + 12] === (i % 50) - 25));
  }
}

// ---------- A city full of them
const many = matrices(turned);
for (let i = 0; i < 200; i++) packRows(many, 16).put(new Float32Array(16 * N)); // as fast as it gets
const t0 = performance.now();
for (let i = 0; i < 100; i++) packRows(many, 16);
const t1 = performance.now(), rows = packRows(many, 16);
for (let i = 0; i < 100; i++) rows.put(new Float32Array(16 * N));
console.log(`     ${((t1 - t0) * 10 / N).toFixed(3)} ms to pack 1000 instances, ${((performance.now() - t1) * 10 / N).toFixed(3)} ms to have 1000 of them back`);
if (failed) { console.error(`${failed} failed`); process.exit(1); }
console.log('All fine: instances that stand still take less memory and stay the same.');
