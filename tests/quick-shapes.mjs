// The quick boxes and cylinders of core/quick-shapes.js, and the tiles of core/tile-split.js, against the slow and obvious way.
// And the coarse houses of core/far-models.js: the same from a worker and without one, and one that fails costs only itself.
import * as THREE from 'three';
import { box, cylinder, loose } from '../src/core/quick-shapes.js';
import { coarsen, numbers } from '../src/core/far-shapes.js';
import { joinWhenRead, splitTiles } from '../src/core/tile-split.js';

let failed = 0, seed = 1;
const check = (name, ok, note) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name} (${note})`); if (!ok) failed++; };
const rand = (a, b) => a + (b - a) * ((seed = (seed * 16807) % 2147483647) / 2147483647);
const same = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);

const place = (kind) => {
  const at = new THREE.Vector3(rand(-900, 900), rand(-5, 90), rand(-900, 900));
  if (kind === 0) return new THREE.Matrix4().makeTranslation(at.x, at.y, at.z);
  const turn = new THREE.Quaternion().setFromEuler(new THREE.Euler(rand(-3, 3), rand(-3, 3), rand(-3, 3)));
  return new THREE.Matrix4().compose(at, turn, kind === 1 ? new THREE.Vector3(1, 1, 1) : new THREE.Vector3(rand(0.2, 3), rand(0.2, 3), -rand(0.2, 3)));
};
/** three.js's own way. */
const slow = (geo, matrix, flat) => {
  const g = geo.toNonIndexed();
  if (matrix) g.applyMatrix4(matrix);
  if (flat) g.computeVertexNormals();
  return [g.attributes.position.array, g.attributes.normal.array];
};
const N = 3000, wrong = { box: 0, cylinder: 0, sphere: 0 };
for (let i = 0; i < N; i++) {
  const matrix = i % 4 === 3 ? null : place(i % 4), flat = i % 3 === 0;
  const size = [rand(0.01, 30), rand(0.01, 30), i % 50 ? rand(0.01, 30) : -2];
  const tube = [i % 7 ? rand(0.01, 4) : 0, i % 11 ? rand(0.01, 4) : 0.5, rand(0.01, 40), 3 + (i % 24)], start = i % 2 ? Math.PI / tube[3] : 0;
  const ball = new THREE.SphereGeometry(rand(0.1, 3), 8, 5);
  for (const [name, quick, geo] of [
    ['box', box(...size), new THREE.BoxGeometry(...size)],
    ['cylinder', cylinder(...tube, start), new THREE.CylinderGeometry(...tube, 1, false, start)],
    ['sphere', { pos: ball.attributes.position.array, nor: ball.attributes.normal.array, index: ball.index.array }, ball],
  ]) {
    const [a, n] = loose(quick.pos, quick.nor, quick.index, matrix, flat), [b, m] = slow(geo, matrix, flat);
    if (!same(a, b) || !same(n, m)) wrong[name]++;
  }
}
for (const name in wrong) check(`a quick ${name} is what three.js makes`, wrong[name] === 0, `${wrong[name]} of ${N} differ`);

// Triangles in long runs and in none, with and without an index.
for (const indexed of [false, true]) {
  const p = [], idx = [];
  let x = 0, z = 0;
  for (let t = 0; t < 20000; t++) {
    if (t % 97 === 0 || t > 15000) { x = rand(-3000, 3000); z = rand(-3000, 3000); }
    for (let c = 0; c < 3; c++) { idx.push(p.length / 3); p.push(x + rand(-40, 40), rand(-5, 90), z + rand(-40, 40)); }
  }
  if (indexed) for (let i = 0; i < idx.length; i += 3) if (i % 2) [idx[i], idx[i + 1]] = [idx[i + 1], idx[i]];
  const want = new Map(), pos = Float32Array.from(p);
  for (let i = 0; i < idx.length; i += 3) {
    const key = `${Math.floor(pos[3 * idx[i]] / 400)} ${Math.floor(pos[3 * idx[i] + 2] / 400)}`;
    if (!want.has(key)) want.set(key, []);
    want.get(key).push(idx[i], idx[i + 1], idx[i + 2]);
  }
  const { lists, lo, hi } = splitTiles(pos, 3, indexed ? Uint32Array.from(idx) : undefined), tiles = [...want.values()];
  const bounds = (n, f, start) => [0, 1, 2].map((k) => tiles[n].reduce((m, i) => f(m, pos[3 * i + k]), start));
  const ok = lists.length === tiles.length && lists.every((l, n) => same(l, tiles[n]) && same([...lo.slice(3 * n, 3 * n + 3)], bounds(n, Math.min, Infinity)) && same([...hi.slice(3 * n, 3 * n + 3)], bounds(n, Math.max, -Infinity)));
  check(`tiles hold the right triangles and bounds, ${indexed ? 'with' : 'without'} an index`, ok, `${lists.length} tiles`);
}

// ---------- The triangles of a mesh cut into tiles, put together again for who reads them.
{
  const p = Float32Array.from({ length: 9000 }, () => rand(-900, 900)), index = new THREE.BufferAttribute(Uint32Array.from({ length: 6000 }, () => rand(0, 2999)), 1), before = index.array;
  const triangles = (list) => Array.from({ length: list.length / 3 }, (_, t) => list.slice(3 * t, 3 * t + 3).join()).sort().join(' ');
  joinWhenRead(index, splitTiles(p, 3, before).lists.map((l) => new THREE.BufferAttribute(l, 1)));
  const after = index.array;
  check('triangles of the tiles joined', after !== before && after instanceof Uint32Array && triangles(after) === triangles(before) && index.array === after, `${after.length / 3} triangles`);
}

// ---------- Coarse houses. A worker of our own, that answers in another order or breaks.
const houses = [50, 60, 70].map((n) => [new THREE.TorusKnotGeometry(n / 2, 5, 300, 40), new THREE.SphereGeometry(20, n, 40)]);
const bare = (family) => family.map(({ index, attributes }) => ({ index: index.array, attributes }));
const right = houses.map((h) => coarsen(bare(h)));
const equal = (geometries, made) => geometries?.length === made.length && geometries.every((g, k) => (g ? made[k] && same(g.index?.array ?? [], made[k].index ?? []) && same(g.attributes.position.array, made[k].attributes.position.array) && same(g.attributes.normal.array, made[k].attributes.normal.array) : !made[k]));
for (const [Kind, size] of [[Int16Array, 4], [Uint8Array, 3], [Float32Array, 4]]) for (const packed of [true, false]) {
  const p = new THREE.BufferAttribute(Kind.from({ length: 600 * size }, () => rand(-32768, 32767)), size, packed), got = numbers(p);
  check(`corners as ${packed ? 'packed ' : ''}${Kind.name}`, got.length === 1800 && got.every((v, i) => v === p.getComponent(Math.floor(i / 3), i % 3)), 'as three.js reads them');
}

check('coarse houses have some corners once', right.flat().some((m) => m?.index && 3 * m.index.length > m.attributes.position.array.length), 'triangles share them');

let ended = 0;
const workers = {
  'from a worker': class { constructor() { this.jobs = []; } terminate() { ended++; }
    postMessage(m) { this.jobs.push(structuredClone({ id: m.id, parts: m.parts })); if (this.jobs.length === houses.length) setTimeout(() => this.jobs.reverse().forEach(({ id, parts }) => this.onmessage({ data: { id, made: coarsen(parts) } }))); } },
  'when the worker breaks after one': class { terminate() {} postMessage({ id, parts }) { setTimeout(() => (id === 1 ? this.onmessage({ data: { id, made: coarsen(parts) } }) : id === 2 && this.onerror({ message: 'broken on purpose' }))); } },
  'without a worker': class { constructor() { throw new Error('none here'); } },
};
const warn = console.warn;
console.warn = () => {};
for (const [i, [name, Fake]] of Object.entries(workers).entries()) {
  globalThis.Worker = Fake;
  const { coarse } = await import(`../src/core/far-models.js?${i}`), made = await Promise.all(houses.map(coarse));
  check(`coarse houses ${name}`, made.every((m, k) => equal(m, right[k])) && made.flat().some(Boolean), `${made.flat().filter(Boolean).length} of ${made.flat().length} worth it`);
}
check('the worker ends after the last house', ended === 1, `${ended} times`);
{
  globalThis.Worker = class { terminate() {} postMessage({ id }) { if (id === 1) setTimeout(() => this.onerror({ message: 'broken on purpose' })); } };
  const { coarse } = await import('../src/core/far-models.js?bad'), bad = new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Int32Array(9), 3, true));
  const got = await Promise.race([Promise.allSettled([houses[0], [bad], houses[1]].map(coarse)), new Promise((r) => { setTimeout(r, 20000, []); })]);
  check('a house that cannot be made coarse costs only itself', got.map((g) => g.status).join() === 'fulfilled,rejected,fulfilled', got.map((g) => g.status).join() || 'no answer');
}
console.warn = warn;
process.exit(failed ? 1 : 0);
