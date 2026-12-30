// What stands in the concrete works and the stone yard on Ringön and is no stack of goods (T36): heaps of setts between low walls, blocks of concrete, the lorries with their drums, two long
// blue trailers. Where: yards/ringon-yards.js. The stacks and containers are drawn by terrain-yards.js, the works by landmarks/concrete-works.js.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { heap, heapRing } from '../yards/heaps.js';
import { kit, mixer } from '../yards/machines.js';
import { BLOCKS, HEAPS, MIXERS, TRAILERS, WALLS } from '../yards/ringon-yards.js';

const SEEN = 800, NEAR = 160; // m: from how far away the yards are drawn, and the loose stones on the heaps
const RED = '#b03a2c', BLUE = '#2f8fb8', DARK = '#2b2e30', CONCRETE = ['#a29d92', '#98938a', '#aba699'];
const STUFF = { setts: ['#94826f', '#7d6f64', '#a39180', '#6b625c', '#8a7a70'], grit: ['#77746e', '#6d6a65', '#827f78'] };
const LOOSE = ['#a8968a', '#8d8078', '#746a65', '#b5a595', '#5e5855'], EACH = 2.2; // stones for each m² of a heap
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

/** The stones that lie loose on the heaps of setts. */
function loose(ctx) {
  const list = [], place = new THREE.Matrix4(), way = new THREE.Euler(), turned = new THREE.Quaternion(), size = new THREE.Vector3(), spot = new THREE.Vector3();
  for (const [x, z, long, wide, high, turn, what] of HEAPS) {
    if (what !== 'setts') continue;
    const cos = Math.cos(turn * RAD), sin = Math.sin(turn * RAD), n = Math.round(Math.PI * long * wide * EACH), ground = ctx.heightAt(x, z);
    for (let i = 0; i < n; i++) {
      const luck = (k) => hash(x + i * 1.3, z, k), out = Math.sqrt((i + 0.5) / n) * 0.98, angle = i * 2.39996, u = Math.cos(angle) * out * long, v = Math.sin(angle) * out * wide;
      const kerb = luck(1) < 0.12; // a kerbstone among the setts
      turned.setFromEuler(way.set((luck(2) - 0.5) * 1.4, luck(3) * 6.3, (luck(4) - 0.5) * 1.4));
      place.compose(spot.set(x + u * cos + v * sin, ground + high * (1 - out * out) + 0.04, z - u * sin + v * cos), turned, kerb ? size.set(1.1, 0.24, 0.3) : size.set(0.2 + 0.16 * luck(5), 0.18 + 0.1 * luck(6), 0.2 + 0.1 * luck(7)));
      list.push([place.clone(), LOOSE[Math.floor(luck(8) * LOOSE.length)]]);
    }
  }
  const mesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshLambertMaterial({ name: 'ringon-yards-stones' }), list.length), colour = new THREE.Color();
  list.forEach(([m, c], i) => { mesh.setMatrixAt(i, m); mesh.setColorAt(i, colour.set(c)); });
  return mesh;
}

const merged = (parts) => mergeGeometries(parts.map((g) => (g.index ? g.toNonIndexed() : g))); // heaps have no index, boxes have

export default {
  name: 'ringon-yards',
  order: 21, // before terrain-yards.js, whose goods keep clear of what is solid
  init(ctx) {
    const material = new THREE.MeshLambertMaterial({ vertexColors: true, name: 'ringon-yards' });
    const { works, stone } = things(ctx), shown = [];
    const show = (mesh, name, far) => {
      mesh.name = name;
      mesh.castShadow = mesh.receiveShadow = true;
      const { center, radius } = mesh.isInstancedMesh ? (mesh.computeBoundingSphere(), mesh.boundingSphere) : (mesh.geometry.computeBoundingSphere(), mesh.geometry.boundingSphere);
      shown.push([mesh, center, far + radius]);
      ctx.scene.add(mesh);
    };
    show(new THREE.Mesh(merged(works), material), 'concrete-works', SEEN);
    show(new THREE.Mesh(merged(stone), material), 'stone-yard', SEEN);
    show(loose(ctx), 'stone-yard-loose', NEAR);
    ctx.onUpdate(() => { for (const [mesh, center, far] of shown) mesh.visible = ctx.camera.position.distanceTo(center) < far; });
  },
};
