// Stacks of rusty beams, pipes, concrete blocks, sheds and old iron in two yards north of Ringön (T36). What lies where: yards/steel-yards.js.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { rng } from '../core/geo.js';
import { fillBays } from '../traffic/car-park.js';
import { heapRing, scrap } from '../yards/heaps.js';
import { excavator, kit, loader, tractor } from '../yards/machines.js';
import { BARRELS, BLOCK, BLOCKS, CARS, JIBS, MACHINES, PIPES, SCRAP, SCRAP_COLOURS, SHEDS, STACKS, STEP, TRESTLES, VANS } from '../yards/steel-yards.js';

const SEEN = 800; // m from the camera
const BEAM = 0.32, LAYER = 0.31, AIR = 0.035; // m: a beam's width and height, and the gap beside it
const PIPE = 0.17, APART = 0.62; // m: half a pipe's thickness, and from one to the next
const IRON = '#4e4540', SHADE = '#2e2622', TIMBER = '#7d6f5c', CONCRETE = ['#d3d0c6', '#c8c5bb', '#dad7ce', '#bfbcb2'], SHEET = '#454c52';
const MAKE = { excavator, loader, tractor }, RAD = Math.PI / 180;
const hash = (a, b, k) => { const v = Math.sin(a * 127.1 + b * 311.7 + k * 74.7) * 43758.5453; return v - Math.floor(v); };

/** Beams in layers on timber. One sees the outer ones and the ends of all; within is a dark core. */
function stack(k, [x, z, , long, wide, high, colours]) {
  const n = Math.max(2, Math.round(wide / BEAM)), rows = Math.max(1, Math.round(high / LAYER)), step = wide / n;
  k.box(wide - 0.3, high - 0.1, long - 0.5, 0, 0.1 + (high - 0.1) / 2 - 0.05, 0, SHADE);
  for (const t of [-0.4, 0, 0.4]) k.box(wide + 0.3, 0.14, 0.2, 0, 0.07, t * long, TIMBER);
  for (let j = 0; j < rows; j++) for (let i = 0; i < n; i++) {
    const luck = hash(x + i, z, j), colour = colours[Math.floor(hash(i, x, j + 5) * colours.length)], less = 0.7 * luck, off = (hash(i, j, x) - 0.5) * 0.6, at = [(i + 0.5) * step - wide / 2, 0.14 + (j + 0.5) * LAYER];
    if (j === rows - 1 || i === 0 || i === n - 1) { if (j === rows - 1 && n > 5 && luck < 0.07) continue; k.box(step - AIR, LAYER - AIR, long - less, ...at, off / 2, colour); }
    else for (const s of [-1, 1]) k.box(step - AIR, LAYER - AIR, 0.6, ...at, s * (long - less) / 2 - s * 0.3 + off / 2, colour);
  }
}

function pipes(k, [x, z, , long, wide]) {
  for (const t of [-0.35, 0.35]) k.box(wide, 0.1, 0.12, 0, 0.05, t * long, TIMBER);
  for (let i = 0, n = Math.round(wide / APART); i <= n; i++) {
    const luck = hash(x, z, i);
    k.part(new THREE.CylinderGeometry(PIPE, PIPE, long - luck * 1.2, 9, 1, true).rotateX(Math.PI / 2).translate(-wide / 2 + i * APART, 0.1 + PIPE, (luck - 0.5) * 0.8), luck < 0.5 ? '#a9adab' : '#969b9a');
  }
}

function trestle(k, [, , , long, wide]) {
  for (const s of [-1, 1]) k.box(0.18, 0.2, long, s * (wide / 2 - 0.15), 0.5, 0, IRON);
  for (let i = 0, n = Math.max(2, Math.round(long / 1.1)); i <= n; i++) k.box(wide + 0.25, 0.16, 0.16, 0, 0.36, (i / n - 0.5) * (long - 0.2), '#5e4a3e');
  for (const s of [-1, 1]) for (const t of [-0.42, 0, 0.42]) k.box(0.16, 0.32, 0.16, s * (wide / 2 - 0.15), 0.16, t * long, IRON);
}

/** Walls and a flat slope of dark sheet with its ribs; the gate is a darker field in one long side. */
function shed(k, [, , , long, wide, high]) {
  k.box(wide, high, long, 0, high / 2 - 0.1, 0, SHEET);
  k.box(wide + 0.5, 0.12, long + 0.5, 0, high, 0, '#3d444a');
  for (let i = 1, n = Math.round(long / 0.9); i < n; i++) k.box(wide + 0.5, 0.05, 0.05, 0, high + 0.08, (i / n - 0.5) * long, '#4c545a');
  for (const s of [-1, 1]) for (let i = 1, n = Math.round(long / 1.2); i < n; i++) k.box(0.05, high - 0.2, 0.08, s * (wide / 2 + 0.01), high / 2, (i / n - 0.5) * long, '#525a60');
  k.box(0.08, Math.min(3, high - 0.5), Math.min(4, long * 0.4), wide / 2 + 0.03, Math.min(3, high - 0.5) / 2, 0, '#2f3539');
}

/** The lattice of a crane's arm, on the ground: four long bars and the zigzag between them. */
function jib(k, long, thick) {
  const n = Math.round(long / thick), h = thick / 2;
  for (const x of [-h, h]) for (const y of [0.15, 0.15 + thick]) k.box(0.1, 0.1, long, x, y, 0, '#46525c');
  for (let i = 0; i < n; i++) { const a = (i / n - 0.5) * long, b = ((i + 1) / n - 0.5) * long; for (const x of [-h, h]) k.beam(x, i % 2 ? [0.15, a] : [0.15 + thick, a], i % 2 ? [0.15 + thick, b] : [0.15, b], 0.06, 0.06, '#46525c'); k.box(thick, 0.06, 0.06, 0, 0.15 + thick, a, '#46525c'); }
}

function things(ctx) {
  const parts = [], at = (x, z, way) => { const k = kit(x, ctx.heightAt(x, z), z, (way + 90) * RAD); parts.push(k.parts); return k; };
  for (const [make, list] of [[stack, STACKS], [pipes, PIPES], [trestle, TRESTLES], [shed, SHEDS]]) for (const row of list) {
    const [x, z, way, long, wide] = row, k = at(x, z, way);
    make(k, row);
    k.solid(ctx, wide / 2, -long / 2, long / 2);
  }
  for (const [x, z0, n] of BLOCKS) for (let i = 0; i < n; i++) {
    const z = z0 + i * STEP, k = at(x, z, -98 + (hash(x, i, 1) - 0.5) * 5), high = 0.95;
    for (let j = 0, up = hash(i, x, 2) < 0.3 ? 2 : 1; j < up; j++) k.box(BLOCK, high - 0.04, BLOCK, 0, high * (j + 0.5), 0, CONCRETE[Math.floor(hash(x, z, 3 + j) * 4)]);
    k.solid(ctx, BLOCK / 2, -BLOCK / 2, BLOCK / 2);
  }
  for (const [[ax, az], [bx, bz], thick] of JIBS) { const long = Math.hypot(bx - ax, bz - az), k = at((ax + bx) / 2, (az + bz) / 2, Math.atan2(az - bz, bx - ax) / RAD); jib(k, long, thick); k.solid(ctx, thick / 2, -long / 2, long / 2); }
  for (const [x, z] of BARRELS) { const k = at(x, z, 0); k.part(new THREE.CylinderGeometry(0.29, 0.29, 0.88, 12).translate(0, 0.44, 0), hash(x, z, 1) < 0.5 ? '#3a6a94' : '#7a4a34'); k.solid(ctx, 0.25, -0.25, 0.25); }
  for (const [kind, x, z, way, colour] of MACHINES) MAKE[kind](ctx, at(x, z, way), colour);
  for (const row of SCRAP) {
    const [x, z] = row, k = kit(0, ctx.heightAt(x, z), 0, 0);
    parts.push(k.parts);
    for (const [geometry, colour] of scrap(THREE, [...row, SCRAP_COLOURS])) k.part(geometry, colour);
    ctx.addCollider(heapRing(row), 'landmark');
  }
  return parts;
}

const bays = (list, long, wide) => list.map(([x, z, ax, az]) => ({ x, z, ax, az, long, wide, painted: true }));

export default {
  name: 'steel-yards',
  order: 21, // before terrain-yards.js, whose goods keep clear of what is solid
  init(ctx) {
    ctx.parking?.push(function* (cars, pick, found) {
      const random = rng(3651);
      fillBays(ctx, { bays: bays(VANS, 6.2, 2.7), full: 1, on: () => true }, cars, (r) => pick(r, 'van'), found, random);
      fillBays(ctx, { bays: bays(CARS, 4.7, 2.3), full: 1, on: () => true }, cars, pick, found, random);
    });
    const material = new THREE.MeshLambertMaterial({ vertexColors: true, name: 'steel-yards' });
    const mesh = new THREE.Mesh(mergeGeometries(things(ctx).flat().map((g) => (g.index ? g.toNonIndexed() : g))), material);
    mesh.name = 'steel-yards'; mesh.userData.maxDist = SEEN;
    mesh.castShadow = mesh.receiveShadow = true;
    ctx.scene.add(mesh);
  },
};
