// The smaller geometry of core/pack-geometry.js, and the copies of core/perf-instances.js that grow, show the same as the large ones.
import * as THREE from 'three';
import { packed, shared, spread, toAttribute, wideFormats } from '../src/core/pack-geometry.js';
import { compactInstances } from '../src/core/perf-instances.js';
import { createFloor } from '../src/features/people-floor.js';
import trenches from '../src/features/terrain-trenches.js';
import { describe } from '../src/webgpu/scene/casters/kinds.js';
import { closeGeometry, growWood, LINDEN } from '../src/features/trees/close-up.js';

let failed = 0, seed = 1;
const check = (name, ok, note) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name} (${note})`); if (!ok) failed++; };
const rand = (a, b) => a + (b - a) * ((seed = (seed * 16807) % 2147483647) / 2147483647);

// ---------- Normals and colours
const ball = new THREE.SphereGeometry(5, 60, 40).attributes.normal, tints = new THREE.BufferAttribute(Float32Array.from({ length: 3 * ball.count }, () => rand(0, 1)), 3);
for (const [name, a, least, exact] of [['normal', ball, 1 / 32767], ['color', tints, 0.5 / 1023], ['color', tints, 1 / 65535, true]]) {
  const made = packed(name, a, exact), b = toAttribute(THREE, made);
  let off = 0;
  for (let i = 0; i < a.count; i++) for (let k = 0; k < 3; k++) off = Math.max(off, Math.abs(a.getComponent(i, k) - b.getComponent(i, k)));
  check(`a packed ${name} is the same direction or colour`, b.count === a.count && off <= least + 1e-7 && b.array.byteLength < a.array.byteLength, `at most ${off.toExponential(1)} off, ${a.array.byteLength} -> ${b.array.byteLength} bytes`);
}
const ten = packed('color', tints), again = packed('color', packed('color', tints, true)), one = toAttribute(THREE, ten), wideTint = toAttribute(THREE, spread(ten)), copy = one.clone();
check('a colour takes four bytes, also when it had been packed into eight', ten.array.byteLength === 4 * tints.count && ten.array.every((v, i) => Math.abs((v & 1023) - (again.array[i] & 1023)) <= 1), `${ten.array.byteLength} bytes`);
check('spread out or copied it is the same', [0, 77, tints.count - 1].every((i) => [0, 1, 2].every((k) => Math.abs(wideTint.getComponent(i, k) - one.getComponent(i, k)) < 1 / 65535 && copy.getComponent(i, k) === one.getComponent(i, k))) && copy.array !== one.array, 'for what cuts holes in the ground');
const ways = Float32Array.from({ length: 3 * 1200 }, (_, i) => 0.3 + 0.1 * (Math.floor(i / 3) % 360) / 360), laid = packed('color', { array: ways, itemSize: 3 }, true);
const way = (v) => Math.floor((v - 0.3) * 3600 + 0.5); // laid() in street-surfaces.js
check('the squares keep the direction they are laid in', ways.every((v, i) => way(laid.array[Math.floor(i / 3) * 4 + (i % 3)] / 65535) === way(v)), '360 directions');
const glowing = tints.clone();
glowing.setX(700, 1.8);
check('a colour brighter than white stays as it is', packed('color', glowing) === null, 'a lamp');
check('nothing but normals and colours is packed', packed('position', tints) === null && packed('constructor', tints) === null, 'positions');

const bytes = new THREE.BufferAttribute(Uint8Array.from({ length: 9000 }, () => rand(0, 255)), 3, true), wide = toAttribute(THREE, packed('color', bytes));
check('three small numbers become four, a format that graphics cards know', wide.data.stride === 4 && wide.itemSize === 3 && [0, 1234, 2999].every((i) => wide.getY(i) === bytes.getY(i) && wide.array[4 * i + 3] === 255), 'colours of one byte');
const calls = [], gl = { BYTE: 5120, UNSIGNED_BYTE: 5121, SHORT: 5122, UNSIGNED_SHORT: 5123, FLOAT: 5126, UNSIGNED_INT: 5125, UNSIGNED_INT_2_10_10_10_REV: 33640, vertexAttribPointer: (...a) => calls.push(a[1]), vertexAttribIPointer: (...a) => whole.push(a[1]) }, whole = [];
wideFormats(gl);
for (const [size, type, stride] of [[3, gl.UNSIGNED_SHORT, 8], [3, gl.BYTE, 4], [3, gl.UNSIGNED_SHORT, 0], [3, gl.FLOAT, 16], [2, gl.SHORT, 8]]) gl.vertexAttribPointer(0, size, type, true, stride, 0);
check('WebGL is told of the fourth, and only there', calls.join() === '4,4,3,3,2', calls.join());
calls.length = 0;
gl.vertexAttribIPointer(0, 3, gl.UNSIGNED_INT, 4, 0); gl.vertexAttribIPointer(0, 1, gl.UNSIGNED_INT, 4, 0); gl.vertexAttribIPointer(0, 3, gl.UNSIGNED_INT, 12, 0);
check('colours in one number are read as four, whole numbers as they are', calls.join() === '4' && whole.join() === '1,3', `${calls} and ${whole}`);

// ---------- Corners that several triangles share
const model = (shapes) => {
  const position = [], normal = [], kind = [];
  shapes.forEach((g, k) => {
    const flat = g.toNonIndexed().attributes;
    position.push(...flat.position.array); normal.push(...flat.normal.array); kind.push(...Array(flat.position.count).fill(k % 200));
  });
  return { position: { array: Float32Array.from(position), itemSize: 3 }, normal: packed('normal', { array: Float32Array.from(normal), itemSize: 3 }), aKind: { array: Uint8Array.from(kind), itemSize: 1 } };
};
for (const [what, count] of [['a house', 200], ['a large house', 4000]]) {
  const before = model(Array.from({ length: count }, () => new THREE.BoxGeometry(rand(0.1, 9), rand(0.1, 9), rand(0.1, 9)).translate(rand(-50, 50), 0, rand(-50, 50))));
  const { attributes, index } = shared(before), n = before.aKind.array.length;
  const wrong = Object.keys(before).filter((name) => { const { array: a, itemSize, stride: k = itemSize } = before[name], b = attributes[name].array; return a.some((v, i) => v !== b[index[Math.floor(i / k)] * k + (i % k)]); });
  check(`${what} with each corner once has the same triangles in the same order`, index.length === n && !wrong.length, `${n} -> ${attributes.aKind.array.length} corners, ${index.constructor.name}`);
  check(`${what} of boxes keeps four corners of six`, attributes.aKind.array.length === (n * 2) / 3 && attributes.normal.normalized && attributes.normal.stride === 4, 'and how its numbers are read');
}
const loose = { position: { array: Float32Array.from({ length: 9000 }, () => rand(-9, 9)), itemSize: 3 } };
check('triangles that share nothing stay without an index', shared(loose) === null, '1000 triangles');
check('a mesh with nothing in it stays as it is', shared({}) === null, 'the streets, when only a part of the city is loaded');

// ---------- Copies of what is refilled all the time
const COUNT = 5000, geometry = new THREE.BoxGeometry(1, 1, 1);
geometry.setAttribute('iKind', new THREE.InstancedBufferAttribute(new Float32Array(COUNT * 2), 2).setUsage(THREE.DynamicDrawUsage));
const trees = new THREE.InstancedMesh(geometry, new THREE.MeshBasicMaterial(), COUNT), at = new THREE.Matrix4();
trees.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
for (let i = 0; i < COUNT; i++) {
  trees.setMatrixAt(i, at.makeTranslation((i % 100) - 50, 0, -10 - Math.floor(i / 100)));
  trees.setColorAt(i, new THREE.Color(i / COUNT, 0, 0));
  geometry.attributes.iKind.setXY(i, i, -i);
}
const camera = new THREE.PerspectiveCamera(170, 1, 0.1, 5000), compact = compactInstances(trees, () => {}, { pixels: 1, px: 600 }), [view, ...casters] = trees.children;
camera.updateMatrixWorld();
const right = () => {
  const { iKind } = view.geometry.attributes;
  for (let i = 0; i < view.count; i++) {
    const k = iKind.getX(i);
    if (k !== i || iKind.getY(i) !== -k || view.instanceMatrix.array[16 * i + 12] !== (k % 100) - 50 || Math.abs(view.instanceColor.getX(i) - k / COUNT) > 1e-6) return false;
  }
  return true;
};
const room = () => view.instanceMatrix.count;
for (const count of [10, COUNT, 300]) {
  trees.count = count;
  compact.view(camera);
  check(`${count} in view are all in the copy, each with its own values`, view.count === count && right(), `room for ${room()}`);
}
check('a copy has no more room than it needs', casters.every((m) => m.instanceMatrix.count < COUNT / 2) && room() === COUNT, `shadows that nobody cast: ${casters[0].instanceMatrix.count} of ${COUNT}`);
geometry.setAttribute('normal', geometry.attributes.normal.clone());
check('a new attribute that is the same for all instances asks for a new copy', !compact.same(), 'as when the lime tree gets its wood');

// ---------- Who reads or replaces what perf.js has packed
const pack = (g) => { const to = packed('normal', g.attributes.normal); g.setAttribute('normal', toAttribute(THREE, to)); return g; };
const slab = pack(new THREE.PlaneGeometry(40, 40, 20, 20).rotateX(-Math.PI / 2).translate(0, 0.12, 0).toNonIndexed()), details = new THREE.Group(), tile = new THREE.Group();
slab.setAttribute('color', slab.attributes.position);
details.name = 'street-details'; details.userData.laid = { x: 0, z: 0 };
tile.add(new THREE.Mesh(slab)); details.add(tile);
const floor = createFloor({ scene: new THREE.Scene().add(details) }, () => false);
for (let i = 0; i < 1000 && !floor.knows(0, 0); i++) floor.update(0, 0);
let holes = 0;
for (let x = -19; x < 19; x += 0.7) for (let z = -19; z < 19; z += 0.7) if (Math.abs((floor.slab(x, z) ?? 0) - 0.12) > 1e-6) holes++;
check('wheels and feet find a packed pavement everywhere', holes === 0, `${holes} holes`);

const lime = closeGeometry(THREE, LINDEN), leaves = lime.attributes.normal.clone(), log = new THREE.Mesh(new THREE.BoxGeometry(0.3, 4, 0.3));
log.name = 'lod0';
growWood(THREE, pack(lime), LINDEN, { scene: new THREE.Group().add(log) });
const grown = lime.attributes.normal, kept = grown.count - 36;
let astray = 0;
for (let i = 0; i < 3 * kept; i++) astray = Math.max(astray, Math.abs(grown.array[i] - leaves.array[i]));
check('leaves of a packed tree keep their light when it gets its wood', kept > 0 && astray < 1e-4, `${kept} corners, at most ${astray.toExponential(1)} off`);

/** A paved square with a hole cut into it, and all its corners and what they say. */
async function cut(change) {
  const square = change(new THREE.PlaneGeometry(40, 40, 20, 20).rotateX(-Math.PI / 2)), scene = new THREE.Scene(), n = square.attributes.normal;
  square.deleteAttribute('uv');
  for (let i = 0; i < n.count; i++) n.setXYZ(i, 0, 1, 0);
  const mesh = new THREE.Mesh(square), jobs = [];
  mesh.name = 'landuse'; scene.add(mesh);
  trenches.init({ THREE, scene, stats: {}, _background: [], groundHoles: [[-3, -3, 3, -3, 3, 3, -3, 3]], background: (_, job) => jobs.push(job) });
  await Promise.all(jobs);
  const { index, attributes: { position: p, normal } } = mesh.geometry;
  return { corners: p.count, text: Array.from(index.array, (i) => [p.getX(i), p.getZ(i), normal.getX(i), normal.getY(i), normal.getZ(i)].map((v) => v.toFixed(3)).join()).join(' ') };
}
const few = (g) => { const all = g.attributes.normal; const to = new Int16Array(4 * all.count); g.setAttribute('normal', toAttribute(THREE, { array: to, itemSize: 3, normalized: true, stride: 4 })); return g; };
const plain = await cut((g) => g), less = await cut(few);
check('a hole cut into packed ground leaves the rest as it is', plain.corners > 441 && less.text === plain.text, `${plain.corners} and ${less.corners} corners`);

// The rays of the WebGPU renderer know a landmark by its mark, not by how its numbers are kept; a packed statue is none.
const walls = pack(new THREE.PlaneGeometry(1, 1, 40, 40)), tags = (o) => describe(o, new THREE.MeshLambertMaterial()).parts.map((p) => p.tag).join();
walls.setAttribute('aKind', new THREE.BufferAttribute(new Uint8Array(walls.attributes.position.count), 1));
const home = new THREE.Mesh(walls), far = new THREE.Mesh(walls), statue = new THREE.Mesh(walls);
home.userData.house = true; home.add(far);
check('rays see walls and roof of a packed landmark, near and far', tags(home) === 'wall,top' && tags(far) === 'wall,top' && tags(statue) === '', [home, far, statue].map(tags).join(' | '));

process.exit(failed ? 1 : 0);
