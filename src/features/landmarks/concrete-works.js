// The concrete works on Ringön by the tram depot: a white mixing tower over low halls, a conveyor that climbs to its top by way of a frame in the north, and silos.
// Outlines: the city's aerial photos of 2023 and 2025. They lean different ways, so what a roof moves between them gives its height, to a metre or two; what stands under the roofs is assumed.
// The lorries and the yard: yards/ringon-yards.js. See docs/reference/ringon-works.md.
import { C, paint } from '../../core/landmark-kit.js';
import * as THREE from 'three';

const WHITE = paint('#d9dbd8', 'copper'), PALE = paint('#b4b6b2', 'copper'), DULL = paint('#8d918f', 'copper'), SHEET = paint('#c6c8c4', 'copper'), FELT = paint('#6c6d6c', 'roofing'), CAST = paint('#a39f95', 'concrete');
const STEEL = paint('#90979a', 'smooth'), DARK = paint('#3d4144', 'smooth'), RAIL = paint('#c9a126', 'smooth'), SILO = paint('#cfd1ce', 'smooth'), PANE = paint('#5d6b73', 'pane'), DUST = paint('#a7a297', 'roofing');
const FRAME = [-8, -31.5], HOPPER = [25.4, -32.2], TOP = 25; // m, local: where the conveyors meet, where the lorries tip, the top of the tower

/** A straight bar of w across and h high from a to b, its sides upright. */
export function bar(p, a, b, w, h, hex) {
  const A = new THREE.Vector3(...a), along = new THREE.Vector3(...b).sub(A), long = along.length(), x = along.normalize(), z = new THREE.Vector3(x.z, 0, -x.x).normalize().negate(), y = z.clone().cross(x);
  p.add(new THREE.BoxGeometry(long, h, w), hex, new THREE.Matrix4().makeBasis(x, y, z).setPosition(A.addScaledVector(x, long / 2)));
}

/** A conveyor under its hood, on a lattice of steel, with a walkway beside it. */
export function conveyor(p, a, b) {
  const lift = (v, d, side = 0) => [v[0] + side * nx, v[1] + d, v[2] + side * nz], l = Math.hypot(b[0] - a[0], b[2] - a[2]), nx = -(b[2] - a[2]) / l, nz = (b[0] - a[0]) / l;
  const on = (t, d, side) => lift(a.map((v, i) => v + (b[i] - v) * t), d, side), n = Math.round(l / 1.9);
  bar(p, lift(a, 0.55), lift(b, 0.55), 1.15, 0.75, SHEET);
  for (const side of [-0.7, 0.7]) for (const d of [-0.75, 0.12]) bar(p, lift(a, d, side), lift(b, d, side), 0.12, 0.14, STEEL);
  for (let i = 0; i < n; i++) for (const side of [-0.7, 0.7]) bar(p, on(i / n, i % 2 ? 0.1 : -0.75, side), on((i + 1) / n, i % 2 ? -0.75 : 0.1, side), 0.07, 0.07, STEEL);
  bar(p, lift(a, 0, 1.2), lift(b, 0, 1.2), 0.8, 0.06, DARK);
  bar(p, lift(a, 1.05, 1.6), lift(b, 1.05, 1.6), 0.05, 0.05, RAIL);
  for (let i = 0; i <= n; i += 2) p.limb(on(i / n, 0, 1.6), on(i / n, 1.05, 1.6), 0.03, 0.03, RAIL, 5);
}

/** Four legs with braces, from the ground to `top`, `half` wide each way. */
export function trestle(p, x, z, half, top, foot = half) {
  const legs = [[-1, -1], [1, -1], [1, 1], [-1, 1]], at = ([u, v], y) => { const w = foot + (half - foot) * (y / top); return [x + u * w, y, z + v * w]; }, levels = Math.max(1, Math.round(top / 4));
  for (const leg of legs) p.limb(at(leg, -0.6), at(leg, top), 0.12, 0.12, STEEL, 6);
  legs.forEach((leg, i) => {
    const next = legs[(i + 1) % 4];
    for (let k = 0; k < levels; k++) {
      const y0 = (top * k) / levels, y1 = (top * (k + 1)) / levels;
      p.limb(at(leg, y1), at(next, y1), 0.07, 0.07, STEEL, 5);
      p.limb(at(k % 2 ? leg : next, y0), at(k % 2 ? next : leg, y1), 0.05, 0.05, STEEL, 5);
    }
  });
}

/** A round silo of cement on its skirt, with a filter on top and a ladder in its cage. */
export function silo(p, x, z, r, top, way) {
  p.cyl(r, r, top - 4, 20, SILO, x, (top + 4) / 2, z);
  p.cyl(r, 0.35, 2.6, 20, SILO, x, 2.7, z);
  for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) p.limb([x + u * r * 0.7, -0.6, z + v * r * 0.7], [x + u * r * 0.7, 4.6, z + v * r * 0.7], 0.12, 0.12, STEEL, 6);
  p.cyl(0.3, r, 0.7, 20, SILO, x, top + 0.35, z);
  p.box(0.9, 1.3, 0.9, PALE, x, top + 1.1, z);
  for (const y of [7, 11, 15]) if (y < top) p.cyl(r + 0.04, r + 0.04, 0.12, 20, STEEL, x, y, z);
  for (const s of [-0.25, 0.25]) p.limb([x + way * (r + 0.25), 1, z + s], [x + way * (r + 0.25), top + 1, z + s], 0.03, 0.03, DARK, 5);
  for (let y = 1.4; y < top + 1; y += 0.6) p.box(0.04, 0.04, 0.5, DARK, x + way * (r + 0.25), y, z);
}

/** `f`: how far the walls reach below y = 0. */
function works(p, _, f) {
  // Low halls in the north: the bins for gravel and sand
  p.block(-4, 6.8, -f, 4.6, -16.5, 0.3, CAST); p.flatRoof([[-4, -16.5], [6.8, -16.5], [6.8, 0.3], [-4, 0.3]], 4.5, 5);
  p.block(-7.6, -4.02, -f, 3.6, -9.4, -2.2, DULL); p.block(-7.8, -4.02, 3.6, 3.75, -9.6, -2, FELT);
  for (const z of [-13.4, -8.2, -3]) { p.box(0.1, 3.2, 3.4, DARK, 6.84, 1.6, z); for (let y = 0.4; y < 3.2; y += 0.4) p.box(0.14, 0.05, 3.4, STEEL, 6.85, y, z); }
  // The tower: sheet on steel, a shallow gable, few windows, stairs up its west side
  p.block(-0.4, 7.5, -f, 1.2, 0.32, 9.6, CAST);
  p.gable(-0.4, 7.5, 0.32, 9.6, 1.2, TOP - 0.6, TOP, 'z', WHITE, SHEET);
  for (const y of [8.6, 16.4]) p.block(-0.5, 7.6, y, y + 0.22, 0.22, 9.7, PALE);
  for (const [x, y] of [[1.2, 12], [5.6, 12], [3.4, 19.6], [5.6, 19.6]]) p.window(x, 9.6, 0, 1, y, 1.2, 1.1, false, PANE, 0.05, STEEL);
  for (const [z, y] of [[2.6, 12.6], [6.8, 12.6], [4.6, 20.2]]) p.window(7.5, z, 1, 0, y, 1.2, 1.1, false, PANE, 0.05, STEEL);
  p.cyl(0.55, 0.55, 1.6, 12, STEEL, 5.2, TOP + 0.5, 7.4); p.box(1.5, 1.2, 1.5, PALE, 1.4, TOP + 0.3, 2.4);
  for (let k = 0; k < 8; k++) {
    const y0 = k * 3, y1 = y0 + 3, [z0, z1] = k % 2 ? [8.2, 3.4] : [3.4, 8.2], x = k % 2 ? -1.95 : -1.05;
    bar(p, [x, y0, z0], [x, y1, z1], 0.8, 0.12, STEEL); bar(p, [x - 0.42, y0 + 1, z0], [x - 0.42, y1 + 1, z1], 0.05, 0.05, RAIL);
    p.box(1.9, 0.08, 1.1, STEEL, -1.5, y1, z1 + (k % 2 ? -0.5 : 0.5));
    p.box(0.05, 0.05, 1.1, RAIL, -2.42, y1 + 1, z1 + (k % 2 ? -0.5 : 0.5));
  }
  for (const z of [2.4, 9.2]) p.limb([-2.4, -0.6, z], [-2.4, 25, z], 0.09, 0.09, STEEL, 6);
  // The hall in the south, its roof grey with dust, and the lower one beside it
  p.block(-0.4, 7.5, -f, 9.6, 9.62, 17.3, PALE); p.flatRoof([[-0.4, 9.62], [7.5, 9.62], [7.5, 17.3], [-0.4, 17.3]], 9.5, 10.1); p.block(0.05, 7.05, 9.8, 9.86, 10.1, 16.85, DUST);
  p.cyl(0.5, 0.5, 1.4, 12, STEEL, 2.8, 10.4, 12.4);
  p.block(7.52, 11.4, -f, 8.4, 10.2, 17.3, DULL); p.block(7.52, 11.6, 8.4, 8.6, 10, 17.5, FELT);
  p.box(3.6, 4, 0.12, DARK, 3.4, 2, 17.34); p.box(3.8, 0.2, 0.16, STEEL, 3.4, 4.1, 17.36); p.box(1, 2.1, 0.12, STEEL, 6.6, 1.05, 17.34);
  for (const x of [0.8, 3.4, 6]) p.window(x, 17.3, 0, 1, 6.2, 1.6, 1.1, false, PANE, 0.05, STEEL);
  p.window(9.5, 17.3, 0, 1, 1.1, 1.8, 1.2, false, PANE, 0.05, STEEL); p.box(1, 2.1, 0.12, STEEL, 8.2, 1.05, 17.34);
  // Where the lorries back under and are filled: a gallery on columns, with two chutes
  p.block(7.52, 10.6, 4.9, 9.2, -5, 10.18, PALE); p.block(7.52, 10.8, 9.2, 9.4, -5.2, 10.18, FELT);
  for (const z of [-4.8, 0.2, 5, 9.8]) p.box(0.35, 5.5, 0.35, STEEL, 10.4, 2.2, z);
  for (const z of [-2.4, 2.4, 7.2]) { p.cyl(0.8, 0.3, 1.2, 12, STEEL, 9, 4.4, z); p.window(10.6, z, 1, 0, 6.4, 1.6, 1.1, false, PANE, 0.05, STEEL); }
  silo(p, -4.6, 0.6, 1.6, 17, -1); silo(p, -5.2, 5.2, 1.3, 13, -1);
  bar(p, [-4.6, 16.4, 0.6], [-0.4, 18.6, 3], 0.4, 0.4, STEEL); bar(p, [-5.2, 12.4, 5.2], [-0.4, 15, 5.6], 0.4, 0.4, STEEL);
  // The way of the gravel: tipped into the hopper, up to the frame, and from there to the top
  const [hx, hz] = HOPPER, [fx, fz] = FRAME;
  for (const [x0, x1, z0, z1] of [[-2.2, 2.2, -1.9, -1.7], [-2.2, 2.2, 1.7, 1.9], [-2.2, -2, -1.7, 1.7], [2, 2.2, -1.7, 1.7]]) p.block(hx + x0, hx + x1, -f, 2.9, hz + z0, hz + z1, DULL);
  p.block(hx - 2, hx + 2, -f, 2.2, hz - 1.7, hz + 1.7, DUST);
  conveyor(p, [hx - 1.6, 1.5, hz], [fx + 0.4, 12.4, fz]);
  conveyor(p, [fx, 11.2, fz], [2.4, TOP - 1.6, 1.4]);
  trestle(p, fx, fz, 1.5, 13.6, 2.4); p.block(fx - 1.7, fx + 1.7, 13.5, 13.7, fz - 1.7, fz + 1.7, DARK); p.block(fx - 1.4, fx + 1.4, 13.7, 15.4, fz - 1.4, fz + 1.4, DULL);
  trestle(p, 9.5, -31.9, 0.7, 5.5); trestle(p, -4.6, -20.9, 0.8, 14.6);
}

const box = (x0, x1, z0, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
export default [
  { name: 'Ringön, the concrete works', at: [357, -1820], also: [[369, -1859.6]], origin: [357, -1820], heading: 21.7, door: [6.6, 17.3], build: works,
    solids: [box(-4, 6.8, -16.5, 0.3), box(-7.6, -4, -9.4, -2.2), box(-2.5, 7.5, 0.3, 17.3), box(7.5, 11.4, 10.2, 17.3), box(-6.6, -2.5, -1.2, 6.6), box(FRAME[0] - 2.5, FRAME[0] + 2.5, FRAME[1] - 2.5, FRAME[1] + 2.5), box(HOPPER[0] - 2.3, HOPPER[0] + 2.3, HOPPER[1] - 2, HOPPER[1] + 2)] },
];
