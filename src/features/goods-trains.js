// Goods wagons that wait in the railway yard north of Ringön (T36). Which stand where: yards/goods-trains.js. Nothing drives there.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { kit } from '../yards/machines.js';
import { wagons } from '../yards/goods-trains.js';
import { weathered } from './trams/yard-wagons.js';

const RAIL = 0.24; // m from the ground to the top of a rail, as in track-beds.js
const SEEN = 1300, WHEELS_SEEN = 200, STRETCH = 80; // m from the camera; m of the yard whose wheels come and go together
const HALF = 1.45, DECK = 1.2, PIVOT = 2.7; // m: half a wagon's width, its floor over the rails, from its end to the middle of a bogie
const TINT = '#ffffff', SHADE = '#c4c0ba', DIM = '#8f8a84', DARK = '#3b3835', INSIDE = '#5a514b'; // times the colour of the one wagon

const span = (from, to, most) => { const n = Math.max(1, Math.round((to - from) / most)); return Array.from({ length: n + 1 }, (_, i) => from + ((to - from) * i) / n); };

/** The frame all have: a beam down the middle, sills, a beam across at both ends with its buffers. */
function frame(k, long, sill = DARK) {
  k.box(0.5, 0.3, long, 0, DECK - 0.25, 0, DARK);
  for (const s of [-1, 1]) {
    k.box(0.12, 0.28, long, s * (HALF - 0.1), DECK - 0.16, 0, sill);
    k.box(2 * HALF - 0.1, 0.34, 0.16, 0, DECK - 0.2, s * (long / 2 - 0.08), sill);
    for (const x of [-0.88, 0.88]) k.box(0.34, 0.26, 0.55, x, 1.02, s * (long / 2 + 0.24), DARK);
  }
}

/** Four walls from the deck up to `top`, ribs outside, and what one sees of the floor; divided into `rooms`. */
function trough(k, long, top, rooms, floor = DECK) {
  const high = top - DECK, mid = DECK + high / 2;
  k.box(2 * HALF - 0.1, 0.06, long - 0.1, 0, floor, 0, INSIDE);
  for (const s of [-1, 1]) {
    k.box(0.07, high, long, s * (HALF - 0.09), mid, 0, TINT);
    k.box(0.16, 0.13, long + 0.04, s * (HALF - 0.05), top, 0, SHADE);
    k.box(2 * HALF - 0.2, high, 0.07, 0, mid, s * (long / 2 - 0.05), TINT);
    k.box(2 * HALF, 0.13, 0.14, 0, top, s * (long / 2 - 0.04), SHADE);
    for (const z of span(-long / 2 + 0.1, long / 2 - 0.1, 1.45)) k.box(0.1, high - 0.05, 0.12, s * (HALF + 0.01), mid, z, SHADE);
  }
  for (const z of span(-long / 2, long / 2, long / rooms).slice(1, -1)) k.box(2 * HALF - 0.2, high - 0.1, 0.3, 0, mid, z, SHADE);
}

/** A closed body: its cross-section from the floor over the bent roof, drawn out over `long` metres. */
function shell(k, long, low, eave, top, colour = TINT) {
  const shape = new THREE.Shape(), arch = [[1, 0], [0.9, 0.42], [0.66, 0.76], [0.33, 0.95], [0, 1]].map(([x, y]) => [x * HALF, eave + y * (top - eave)]);
  shape.moveTo(-HALF, low); shape.lineTo(HALF, low);
  for (const [x, y] of [...arch, ...arch.slice(0, -1).reverse().map(([x, y]) => [-x, y])]) shape.lineTo(x, y);
  k.part(new THREE.ExtrudeGeometry(shape, { depth: long, bevelEnabled: false }).translate(0, 0, -long / 2), colour);
}

/** What each kind looks like, z ahead, y from the top of the rails, painted white: every wagon brings its own colour. */
const MAKE = {
  open(k, long) { frame(k, long, SHADE); trough(k, long, 3.15, 3); },
  gondola(k, long) { frame(k, long, SHADE); trough(k, long, 2.95, 1); },
  low(k, long) { // sides one can let down, and a floor with little on it
    frame(k, long, SHADE); trough(k, long, 1.72, 4, DECK + 0.02);
  },
  flat(k, long) { // for containers: nothing but its frame
    frame(k, long, TINT);
    for (const z of span(-long / 2 + 0.1, long / 2 - 0.1, 2.2).slice(1, -1)) k.box(2 * HALF - 0.2, 0.16, 0.2, 0, DECK - 0.16, z, SHADE);
    for (const s of [-1, 1]) { k.box(2 * HALF - 0.3, 0.06, 1.5, 0, DECK - 0.02, s * (long / 2 - 0.9), DIM); for (const z of [-0.33, 0, 0.33]) k.box(0.16, 0.16, 0.16, s * (HALF - 0.15), DECK + 0.05, z * long, DIM); }
    k.box(1.2, 0.4, 1.7, 0, 0.72, 0.09 * long, DARK); // its brake
  },
  stakes(k, long) { // for logs
    frame(k, long, TINT);
    k.box(2 * HALF - 0.4, 0.08, long - 0.3, 0, DECK, 0, SHADE);
    for (const z of span(-long / 2 + 1, long / 2 - 1, 2.3)) for (const s of [-1, 1]) { k.box(0.13, 2.1, 0.17, s * (HALF - 0.12), DECK + 1.05, z, DIM); if (s > 0) k.box(2 * HALF - 0.2, 0.16, 0.2, 0, DECK + 0.1, z, TINT); }
    for (const s of [-1, 1]) k.box(2 * HALF - 0.2, 1.7, 0.1, 0, DECK + 0.85, s * (long / 2 - 0.15), SHADE);
  },
  van(k, long) {
    frame(k, long);
    shell(k, long - 0.1, DECK - 0.1, 3.45, 3.95);
    for (const z of span(-long / 2 + 0.1, long / 2 - 0.1, 3.1)) for (const s of [-1, 1]) k.box(0.06, 2.3, 0.1, s * (HALF + 0.01), DECK + 1.15, z, SHADE);
    for (const s of [-1, 1]) k.box(0.07, 0.12, long - 0.2, s * (HALF + 0.02), 3.4, 0, DIM); // the rail its doors run on
  },
  hopper(k, long) {
    const body = long - 2.4;
    frame(k, long, DIM);
    shell(k, body, 2, 3.55, 4.05);
    for (const s of [-1, 1]) {
      k.beam(0, [1.15, s * (body / 2 - 2.1)], [2.25, s * (body / 2 - 0.12)], 2 * HALF - 0.12, 0.12, SHADE); // its floor slopes to the outlets
      k.box(2 * HALF - 0.4, 0.05, 1.05, 0, DECK, s * (long / 2 - 0.6), DIM);
      for (const x of [-1.2, 1.2]) { k.box(0.06, 1.05, 0.06, x, DECK + 0.5, s * (long / 2 - 0.1), SHADE); k.box(0.12, 0.95, 0.12, x, DECK + 0.4, s * (body / 2 - 0.3), DIM); }
      k.box(2.45, 0.06, 0.06, 0, DECK + 1.02, s * (long / 2 - 0.1), SHADE);
      for (const z of span(-body / 2 + 0.1, body / 2 - 0.1, 1.9)) k.box(0.07, 1.5, 0.1, s * (HALF + 0.01), 2.78, z, SHADE);
      k.box(0.07, 0.75, body - 4.2, s * (HALF - 0.22), 1.6, 0, SHADE);
    }
    k.box(0.75, 0.07, body - 0.6, 0, 4.07, 0, SHADE); // the lids along the ridge
  },
  ballast(k, long) { // two rooms for gravel, platforms at the ends
    const body = 7.6, top = 2.95;
    frame(k, long, TINT);
    for (const s of [-1, 1]) {
      k.box(0.07, 1.15, body, s * (HALF - 0.06), top - 0.55, 0, TINT);
      k.box(0.2, 0.12, body, s * (HALF - 0.08), top, 0, TINT);
      k.beam(0, [1.5, s * 1.9], [top, s * body / 2], 2 * HALF - 0.15, 0.08, SHADE);
      k.beam(0, [1.5, s * 1.9], [top - 0.1, s * 0.12], 2 * HALF - 0.15, 0.08, INSIDE);
      k.box(2 * HALF, 0.12, 0.22, 0, top, s * (body / 2), TINT);
      k.box(0.5, 0.75, 3.6, s * 0.75, 1.3, 0, DIM);
      k.box(2 * HALF - 0.3, 0.06, 2.3, 0, DECK, s * (long / 2 - 1.3), SHADE);
      for (const x of [-1.25, 1.25]) for (const z of [0.12, 1.2, 2.3]) k.box(0.06, 1.05, 0.06, x, DECK + 0.52, s * (long / 2 - z), TINT);
      for (const x of [-1.25, 1.25]) k.box(0.05, 0.05, 2.2, x, DECK + 1.03, s * (long / 2 - 1.2), TINT);
      k.box(2.5, 0.05, 0.05, 0, DECK + 1.03, s * (long / 2 - 0.12), TINT);
    }
    k.box(2 * HALF, 0.12, 0.3, 0, top, 0, TINT);
  },
  tank(k, long) {
    const r = 1.36, body = long - 1.5, at = 2.62;
    frame(k, long);
    k.part(new THREE.CylinderGeometry(r, r, body - 0.7, 20, 1, true).rotateX(Math.PI / 2).translate(0, at, 0), TINT);
    for (const s of [-1, 1]) { k.part(new THREE.SphereGeometry(r, 20, 5, 0, 2 * Math.PI, 0, Math.PI / 2).scale(1, 0.35, 1).rotateX(s * Math.PI / 2).translate(0, at, s * (body / 2 - 0.35)), TINT); k.box(1.9, 0.5, 0.5, 0, 1.35, s * (body / 2 - 1.6), DARK); }
    k.part(new THREE.CylinderGeometry(0.32, 0.32, 0.3, 12).translate(0, at + r + 0.08, 0), SHADE);
    k.box(0.7, 0.05, 4, 0, at + r + 0.05, 0, DIM); // where one walks
    for (const x of [-0.25, 0.25]) k.box(0.05, 2.7, 0.05, x + HALF - 0.45, 2.6, 0.9, DIM); // the ladder
  },
};

/** Two axles in their frame. */
function bogie(k) {
  for (const s of [-1, 1]) {
    for (const z of [-0.9, 0.9]) { k.drum(0.46, 0.13, s * 0.78, 0.46, z, '#5b4335'); k.box(0.16, 0.34, 0.36, s * 1.02, 0.5, z, '#33302c'); }
    k.box(0.14, 0.24, 2.5, s * 1.02, 0.72, 0, '#2b2825');
  }
  k.box(2, 0.26, 0.5, 0, 0.7, 0, '#2b2825');
  for (const z of [-0.9, 0.9]) k.box(1.5, 0.14, 0.14, 0, 0.46, z, '#4a4039');
}

/** The parts of one kit as one geometry, with what weathered() asks for: along, up. */
export function whole(parts) {
  const g = mergeGeometries(parts.map((p) => (p.index ? p.toNonIndexed() : p))), at = g.attributes.position, grain = new Float32Array(at.count * 3);
  for (let i = 0; i < at.count; i++) { grain[3 * i] = at.getZ(i) + at.getX(i) * 0.7; grain[3 * i + 1] = at.getY(i); }
  g.setAttribute('grain', new THREE.BufferAttribute(grain, 3));
  return g;
}

export default {
  name: 'goods-trains',
  order: 21,
  async init(ctx) {
    const { segments } = await ctx.load('roads'), all = wagons(segments), kinds = new Map(), bogies = new Map();
    for (const w of all) {
      const dx = w.b[0] - w.a[0], dz = w.b[1] - w.a[1], l = Math.hypot(dx, dz), ends = [w.a, w.b].map(([x, z]) => new THREE.Vector3(x, ctx.heightAt(x, z) + RAIL, z));
      const turn = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().lookAt(ends[1], ends[0], THREE.Object3D.DEFAULT_UP)), at = (t) => ends[0].clone().lerp(ends[1], t), one = new THREE.Vector3(1, 1, 1);
      const key = `${w.kind} ${w.long}`;
      if (!kinds.has(key)) kinds.set(key, []);
      kinds.get(key).push([new THREE.Matrix4().compose(at(0.5), turn, one), w.colour]);
      const cell = Math.floor(w.a[0] / STRETCH);
      if (!bogies.has(cell)) bogies.set(cell, []);
      for (const t of [PIVOT / l, 1 - PIVOT / l]) bogies.get(cell).push([new THREE.Matrix4().compose(at(t), turn, one)]);
      const u = (-dz / l) * (HALF + 0.05), v = (dx / l) * (HALF + 0.05);
      ctx.addCollider(Float64Array.of(w.a[0] + u, w.a[1] + v, w.b[0] + u, w.b[1] + v, w.b[0] - u, w.b[1] - v, w.a[0] - u, w.a[1] - v), 'wagon');
    }
    const group = new THREE.Group(), material = weathered(new THREE.MeshLambertMaterial({ vertexColors: true, name: 'goods-wagon' })), colour = new THREE.Color();
    group.name = 'goods-trains';
    const add = (name, make, list, far) => {
      const k = kit(0, 0, 0, 0);
      make(k);
      const mesh = new THREE.InstancedMesh(whole(k.parts), material, list.length);
      list.forEach(([m, paint], i) => { mesh.setMatrixAt(i, m); if (paint) mesh.setColorAt(i, colour.set(paint)); });
      mesh.name = `goods-trains-${name}`; mesh.userData.maxDist = far;
      mesh.castShadow = mesh.receiveShadow = true;
      group.add(mesh);
    };
    for (const [key, list] of kinds) { const [kind, long] = key.split(' '); add(key.replace(' ', '-'), (k) => MAKE[kind](k, Number(long)), list, SEEN); }
    for (const list of bogies.values()) add('bogies', bogie, list, WHEELS_SEEN);
    ctx.scene.add(group);
    ctx.stats.goodsWagons = all.length;
  },
};
