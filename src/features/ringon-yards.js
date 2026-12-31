// What stands in the concrete works, the stone yard and the yard for hire on Ringön and is no stack of goods (T36): heaps of setts between low walls, blocks of concrete, the lorries with their drums, two long
// blue trailers, and racks of steel in the yard of scaffolding. Where: yards/ringon-yards.js, ringon-quays.js. The stacks and containers are drawn by terrain-yards.js, the works by landmarks/concrete-works.js.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { heap, heapRing } from '../yards/heaps.js';
import { excavator, kit, mixer, tractor } from '../yards/machines.js';
import { HEAPS as QUAY_HEAPS, MACHINES, SMALL, WALLS as QUAY_WALLS } from '../yards/ringon-quays.js';
import { BLOCKS, HEAPS as YARD_HEAPS, MIXERS, RACKS, TRAILERS, WALLS as YARD_WALLS } from '../yards/ringon-yards.js';

const HEAPS = [...YARD_HEAPS, ...QUAY_HEAPS], WALLS = [...YARD_WALLS, ...QUAY_WALLS];
const SEEN = 800, NEAR = 55; // m: from how far away the yards are drawn; and, from their edge, the loose stones of a heap and what lies in a group of racks
const RED = '#b03a2c', BLUE = '#2f8fb8', DARK = '#2b2e30', CONCRETE = ['#a29d92', '#98938a', '#aba699'];
const STUFF = { setts: ['#7c7066', '#6d645d', '#867a6e', '#5f5853', '#766b64'], grit: ['#77746e', '#6d6a65', '#827f78'] };
const LOOSE = ['#9c8e84', '#857b74', '#716a66', '#aa9d90', '#605b58', '#94857d'], EACH = 11; // stones for each m² of a heap
const GROUP = 32; // m: racks within such a square come and go together
const HIGH = 1.1, THICK = 0.3; // m: the low walls
const hash = (a, b, k) => { const v = Math.sin(a * 127.1 + b * 311.7 + k * 74.7) * 43758.5453; return v - Math.floor(v); };
const RAD = Math.PI / 180;

function trailer(ctx, k, long) {
  k.box(2.5, 2.75, long, 0, 2.55, 0, BLUE);
  k.box(2.52, 0.18, long + 0.02, 0, 1.16, 0, DARK);
  for (const at of [-0.34, -0.24, -0.14]) for (const side of [-1, 1]) k.drum(0.5, 0.34, side * 1.02, 0.5, at * long, DARK);
  for (const side of [-1, 1]) k.box(0.14, 1.1, 0.14, side * 0.8, 0.55, long * 0.3, DARK); // the legs it stands on without its lorry
  k.solid(ctx, 1.25, -long / 2, long / 2);
}

/** Walls, blocks, heaps and vehicles: everything of one yard in one mesh. */
function things(ctx) {
  const at = (x, z, turn = 0) => kit(x, ctx.heightAt(x, z), z, turn), works = [], stone = [];
  for (const [x, z, turn, drum] of MIXERS) { const k = at(x, z, (turn + 90) * RAD); mixer(ctx, k, RED, drum); works.push(...k.parts); }
  for (const [[ax, az], [bx, bz], n] of BLOCKS) for (let i = 0; i < n; i++) {
    const t = i / (n - 1), x = ax + (bx - ax) * t, z = az + (bz - az) * t, k = at(x, z, Math.atan2(az - bz, bx - ax) + (hash(x, z, 1) - 0.5) * 0.5), up = hash(z, x, 2) < 0.45 ? 2 : 1;
    for (let j = 0; j < up; j++) k.box(1.6, 0.78, 0.8, 0, 0.36 + j * 0.8, 0, CONCRETE[Math.floor(hash(x, z, j + 3) * 3)]);
    k.block(ctx, -0.8, -0.4, 0.8, 0.4);
    works.push(...k.parts);
  }
  for (const [x, z, long, turn] of TRAILERS) { const k = at(x, z, (turn + 90) * RAD); trailer(ctx, k, long); stone.push(...k.parts); }
  for (const line of WALLS) line.slice(1).forEach(([bx, bz], i) => {
    const [ax, az] = line[i], long = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.round(long / 2.4)), turn = Math.atan2(az - bz, bx - ax);
    for (let j = 0; j < n; j++) { const t = (j + 0.5) / n, x = ax + (bx - ax) * t, z = az + (bz - az) * t, k = at(x, z, turn); k.box(long / n - 0.02, HIGH + 0.4, THICK, 0, HIGH / 2 - 0.2, 0, CONCRETE[Math.floor(hash(x, z, 1) * 3)]); stone.push(...k.parts); }
    at((ax + bx) / 2, (az + bz) / 2, turn).block(ctx, -long / 2, -THICK / 2, long / 2, THICK / 2);
  });
  for (const [x, z, long, wide, high, turn, what] of HEAPS) {
    const k = at(x, z);
    for (const [geometry, colour] of heap(THREE, [0, 0, long, wide, high, turn, STUFF[what]])) k.part(geometry, colour);
    ctx.addCollider(heapRing([x, z, long, wide, high, turn]), 'landmark');
    stone.push(...k.parts);
  }
  return { works, stone };
}

/** What the yard for hire has to offer: tractors and excavators, and two rows of small machines on two wheels with an engine and a handle. */
function forHire(ctx) {
  const at = (x, z, turn, size) => kit(x, ctx.heightAt(x, z), z, turn, size), parts = [];
  for (const [what, x, z, turn, size, colour] of MACHINES) { const k = at(x, z, (turn + 90) * RAD, size); (what === 'tractor' ? tractor : excavator)(ctx, k, colour); parts.push(...k.parts); }
  SMALL.forEach(([x, z], i) => {
    const k = at(x, z, 2.1 + (hash(x, z, 1) - 0.5) * 0.5, 0.9 + 0.3 * hash(z, x, 2));
    for (const side of [-1, 1]) k.drum(0.24, 0.12, side * 0.36, 0.24, 0, DARK);
    k.box(0.55, 0.34, 0.8, 0, 0.5, 0.1, i % 7 === 3 ? RED : '#3b3f42');
    k.box(0.62, 0.1, 0.5, 0, 0.72, 0.15, '#74797b');
    k.box(0.5, 0.05, 0.9, 0, 0.85, -0.6, DARK, 0.5);
    k.block(ctx, -0.42, -0.95, 0.42, 0.55);
    parts.push(...k.parts);
  });
  return parts;
}

/** The stones that lie loose on the heaps of setts, a mesh for each heap. */
function loose(ctx) {
  const cube = new THREE.BoxGeometry(1, 1, 1), material = new THREE.MeshLambertMaterial({ name: 'ringon-yards-stones' }), colour = new THREE.Color(), place = new THREE.Matrix4(), way = new THREE.Euler(), turned = new THREE.Quaternion(), size = new THREE.Vector3(), spot = new THREE.Vector3();
  return HEAPS.filter((h) => h[6] === 'setts').map(([x, z, long, wide, high, turn]) => {
    const cos = Math.cos(turn * RAD), sin = Math.sin(turn * RAD), n = Math.round(Math.PI * long * wide * EACH), ground = ctx.heightAt(x, z), mesh = new THREE.InstancedMesh(cube, material, n);
    for (let i = 0; i < n; i++) {
      const luck = (k) => hash(x + i * 1.3, z, k), out = Math.sqrt((i + 0.5) / n) * 0.98, angle = i * 2.39996, reach = out * (1 + 0.12 * Math.sin(2 * angle)), u = Math.cos(angle) * reach * long, v = Math.sin(angle) * reach * wide; // the heap is wider there, too: heaps.js
      const kerb = luck(1) < 0.05; // a kerbstone among the setts
      turned.setFromEuler(way.set((luck(2) - 0.5) * 1.4, luck(3) * 6.3, (luck(4) - 0.5) * 1.4));
      place.compose(spot.set(x + u * cos + v * sin, ground + high * (1 - out * out) + 0.02 + 0.07 * luck(9), z - u * sin + v * cos), turned, kerb ? size.set(0.9, 0.24, 0.28) : size.set(0.22 + 0.16 * luck(5), 0.18 + 0.1 * luck(6), 0.2 + 0.12 * luck(7)));
      mesh.setMatrixAt(i, place);
      mesh.setColorAt(i, colour.set(LOOSE[Math.floor(luck(8) * LOOSE.length)]));
    }
    return mesh;
  });
}

const ends = (long) => mergeGeometries([-1, 1].map((e) => new THREE.CircleGeometry(0.062, 6).rotateX(-e * Math.PI / 2).translate(0, e * long / 2, 0)));

/** Racks of steel, 1.2 m wide and 2.6 m long: from near by with each tube or frame that lies in them, from farther away a block of the same grey. Three kinds: full, half empty, frames on edge. */
function racks(ctx) {
  const steel = ['#8f9598', '#a3a8aa', '#7b8184'], frame = '#6f7577', brown = '#66584b', kinds = [0, 1, 2].map((kind) => {
    const k = kit(0, 0, 0, 0);
    for (const x of [-0.58, 0.58]) for (const z of [-1, 1]) k.box(0.06, kind === 2 ? 1.4 : 1.05, 0.06, x, kind === 2 ? 0.7 : 0.52, z, frame);
    for (const z of [-1, 1]) for (const y of [0.14, 0.95]) k.box(1.2, 0.07, 0.06, 0, y, z, frame);
    if (kind === 2) for (let i = 0; i < 9; i++) { // frames that stand side by side
      const x = -0.48 + i * 0.12;
      for (const y of [0.25, 1.3]) k.box(0.05, 0.05, 2.4, x, y, 0, steel[i % 3]);
      for (const z of [-1.17, -0.4, 0.4, 1.17]) k.box(0.05, 1.05, 0.05, x, 0.78, z, steel[i % 3]);
    } else for (let row = 0; row < (kind ? 3 : 6); row++) for (let i = 0; i < 8; i++) {
      const luck = hash(i, row, kind), long = 2.3 + 0.5 * luck;
      const hidden = !kind && row < 5 && i > 0 && i < 7; // in the middle of a full rack only their ends show
      k.part((hidden ? ends(long) : new THREE.CylinderGeometry(0.062, 0.062, long, 6)).rotateX(Math.PI / 2).translate(-0.47 + i * 0.134, 0.24 + row * 0.122, (luck - 0.5) * 0.3), steel[Math.floor(luck * 2.99)]);
    }
    if (kind === 1) for (let i = 0; i < 4; i++) k.box(1.05, 0.05, 2.5, 0, 0.62 + i * 0.06, 0.05 * (i % 2), i % 2 ? brown : steel[1]); // decks on top
    return merged(k.parts);
  });
  const places = RACKS.flatMap(([turn, ...at]) => at.map(([x, z]) => ({ x, z, turn: turn + 0.12 * (hash(x, z, 1) - 0.5), kind: Math.floor(hash(z, x, 2) * 2.99), long: 0.95 + 0.25 * hash(x, z, 3), up: 0 })));
  places.push(...places.filter((p) => p.kind < 2 && hash(p.x, p.z, 4) < 0.45).map((p) => ({ ...p, up: 1.06 }))); // one on another
  const place = (p) => new THREE.Matrix4().makeRotationY(p.turn).setPosition(p.x, ctx.heightAt(p.x, p.z) + p.up, p.z).scale(new THREE.Vector3(1, 1, p.long));
  for (const { x, z, turn, long, up } of places) if (!up) kit(x, 0, z, turn).block(ctx, -0.6, -1.3 * long, 0.6, 1.3 * long);
  const material = new THREE.MeshLambertMaterial({ vertexColors: true, name: 'ringon-yards-racks' }), instanced = (geometry, list) => { const mesh = new THREE.InstancedMesh(geometry, material, list.length); list.forEach((p, i) => mesh.setMatrixAt(i, place(p))); return mesh; };
  const plain = kit(0, 0, 0, 0);
  plain.box(1.1, 0.8, 2.5, 0, 0.55, 0, '#777d80');
  for (let i = 0; i < 4; i++) plain.box(0.14, 0.03, 2.5, -0.41 + i * 0.27, 0.96, 0, i % 2 ? '#a3a8aa' : '#94999c');
  const groups = new Map(), block = merged(plain.parts);
  for (const p of places) { const key = `${Math.floor(p.x / GROUP)},${Math.floor(p.z / GROUP)}`; if (!groups.has(key)) groups.set(key, []); groups.get(key).push(p); }
  return [...groups.values()].map((list) => ({ far: instanced(block, list), near: kinds.map((g, kind) => [g, list.filter((p) => p.kind === kind)]).filter(([, some]) => some.length).map(([g, some]) => instanced(g, some)) }));
}

const merged = (parts) => mergeGeometries(parts.map((g) => (g.index ? g.toNonIndexed() : g))); // heaps have no index, boxes have

export default {
  name: 'ringon-yards',
  order: 21, // before terrain-yards.js, whose goods keep clear of what is solid
  init(ctx) {
    const material = new THREE.MeshLambertMaterial({ vertexColors: true, name: 'ringon-yards' });
    const { works, stone } = things(ctx), shown = [];
    const add = (mesh, name, casts = true) => { mesh.name = name; mesh.castShadow = casts; mesh.receiveShadow = true; ctx.scene.add(mesh); return mesh; };
    const sphere = (mesh) => { const of = mesh.isInstancedMesh ? mesh : mesh.geometry; of.computeBoundingSphere(); return of.boundingSphere; };
    /** What is drawn from close by, and what stands for it from there to SEEN. */
    const show = (whole, near, far) => { const { center, radius } = sphere(whole); shown.push({ center, radius, near, far }); };
    for (const [name, parts] of [['concrete-works', works], ['stone-yard', stone], ['yard-for-hire', forHire(ctx)]]) { const mesh = add(new THREE.Mesh(merged(parts), material), name); show(mesh, [], [mesh]); }
    for (const mesh of loose(ctx)) show(add(mesh, 'stone-yard-loose', false), [mesh], []);
    for (const { near, far } of racks(ctx)) { near.forEach((mesh) => add(mesh, 'racks')); show(add(far, 'racks-far'), near, [far]); }
    ctx.onUpdate(() => {
      for (const { center, radius, near, far } of shown) {
        const d = ctx.camera.position.distanceTo(center) - radius, close = near.length > 0 && d < NEAR;
        for (const mesh of near) mesh.visible = close;
        for (const mesh of far) mesh.visible = !close && d < SEEN;
      }
    });
  },
};
