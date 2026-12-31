// Mast sections, jibs on wheels, trailers with ballast blocks, two cranes and small lifting machines in the yard by Minelundsvägen, and what stands by the rows of containers west of the creek (T36).
// What lies where: yards/crane-yard.js.
import * as THREE from 'three';
import { BOXES, CRANES, IRON, JIBS, LATTICE, LIFTS, LORRIES, ROW, TANK, TRAILERS } from '../yards/crane-yard.js';
import { kit } from '../yards/machines.js';
import { whole } from './goods-trains.js';
import { weathered } from './trams/yard-wagons.js';

const SEEN = 800; // m from the camera
const BAR = 0.13, THIN = 0.07; // m: the four long tubes of a section, and those between them
const DARK = '#26292b', GLASS = '#2f3a41', RUST = '#7a4e36', RAD = Math.PI / 180;
const wayOf = ([ax, az], [bx, bz]) => Math.atan2(az - bz, bx - ax) / RAD;

/** A bar from a to b, points [across, up, ahead] of a kit. */
function bar(k, a, b, thick, colour) {
  const from = new THREE.Vector3(...a), along = new THREE.Vector3(...b).sub(from), long = along.length();
  k.part(new THREE.BoxGeometry(thick, thick, long).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), along.divideScalar(long))).translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2), colour);
}

/** One section of a mast: four long tubes, frames between them and a zigzag on the top and both sides. */
function section(k, x, y, long, wide, high, colour) {
  const n = Math.max(2, Math.round(long / Math.max(1.1, Math.min(wide, high)))), w = wide / 2 - BAR / 2, at = (i) => (i / n - 0.5) * (long - BAR);
  for (const s of [-w, w]) for (const h of [BAR / 2, high - BAR / 2]) k.box(BAR, BAR, long, x + s, y + h, 0, colour);
  for (let i = 0; i <= n; i++) {
    k.box(2 * w, THIN, THIN, x, y + high - BAR / 2, at(i), colour);
    for (const s of [-w, w]) k.box(THIN, high - BAR, THIN, x + s, y + high / 2, at(i), colour);
    if (i === n) break;
    const turn = i % 2 ? 1 : -1, low = y + BAR / 2, top = y + high - BAR / 2;
    bar(k, [x - w * turn, top, at(i)], [x + w * turn, top, at(i + 1)], THIN, colour);
    for (const s of [-w, w]) bar(k, [x + s, turn > 0 ? low : top, at(i)], [x + s, turn > 0 ? top : low, at(i + 1)], THIN, colour);
  }
}

const wheels = (k, wide, places, r = 0.5) => { for (const at of places) for (const s of [-1, 1]) k.drum(r, 0.34, s * (wide / 2 - 0.17), r, at, DARK); };

function lattice(k, [, , , long, wide, high, colour, n = 1]) {
  for (const t of [-0.35, 0.35]) k.box(wide, 0.12, 0.16, 0, 0.06, t * long, '#7d6f5c');
  for (let i = 0; i < n; i++) section(k, (i - (n - 1) / 2) * (wide / n), 0.12, long, wide / n - 0.08, high, colour);
}

function jib(k, [, , , long, wide, high, colour]) {
  section(k, 0, 0.9, long, wide * 0.62, high - 0.9, colour);
  k.box(wide * 0.7, 0.3, long * 0.9, 0, 0.75, 0, '#4d545a');
  wheels(k, wide, [-0.34, -0.26, 0.1, 0.3, 0.38].map((t) => t * long));
  for (const t of [-0.4, -0.12, 0.2]) k.box(0.5, 0.7, 0.9, wide * 0.42, 1.3, t * long, '#b9bdb4'); // winches and their boxes
}

function trailer(k, [, , , long, wide, high, colour, ...loads]) {
  for (const s of [-1, 1]) k.box(0.16, 0.3, long, s * wide * 0.28, high - 0.2, 0, colour);
  for (let i = 0, n = Math.round(long / 1.5); i <= n; i++) k.box(wide, 0.12, 0.14, 0, high - 0.06, (i / n - 0.5) * (long - 0.2), colour);
  wheels(k, wide, long > 9 ? [-long / 2 + 1, -long / 2 + 2.2, -long / 2 + 3.4] : [-long / 4, long / 4], Math.min(0.48, high * 0.45));
  if (long > 9) for (const s of [-1, 1]) k.box(0.14, high - 0.2, 0.14, s * wide * 0.3, (high - 0.2) / 2, long * 0.3, DARK); // its legs
  for (const [at, l, h, paint, lugs] of loads) {
    k.box(wide - 0.05, h, l, 0, high + h / 2, at, paint);
    if (lugs) for (const t of [-0.22, 0.22]) k.box(0.5, 0.16, 0.12, 0, high + h + 0.08, at + t * l, DARK);
  }
}

/** A closed box with ribs of steel, darker at the doors. */
function closed(k, [, , , long, wide, high, colour]) {
  k.box(wide, high - 0.1, long, 0, high / 2 + 0.05, 0, colour);
  if (high < 2) return;
  const shade = '#' + new THREE.Color(colour).multiplyScalar(0.8).getHexString();
  for (const s of [-1, 1]) for (let i = 1, n = Math.round(long / 0.6); i < n; i++) k.box(0.05, high - 0.4, 0.22, s * (wide / 2 + 0.01), high / 2 + 0.05, (i / n - 0.5) * long, shade);
  for (const s of [-1, 1]) k.box(0.05, high - 0.4, 0.06, s * 0.03, high / 2 + 0.05, long / 2 + 0.01, shade);
}

/** Two layers of dark containers, one beside the other along the row. */
function darkRow(k, [, , , long, wide, high]) {
  const n = Math.round(long / 6.1), tones = ['#474f57', '#4e565e', '#41484f'];
  for (let i = 0; i < n; i++) for (const y of [0, 1]) {
    const l = long / n, at = (i + 0.5) * l - long / 2, colour = tones[(i * 2 + y) % 3];
    k.box(wide, high / 2 - 0.06, l - 0.08, 0, (y + 0.5) * high / 2, at, colour);
    for (const s of [-1, 1]) for (let j = 1; j < 10; j++) k.box(0.05, high / 2 - 0.35, 0.24, s * (wide / 2 + 0.01), (y + 0.5) * high / 2, at + (j / 10 - 0.5) * l, '#3a4148');
  }
}

function iron(k, [, , , long, wide, high]) {
  const n = Math.max(2, Math.round(wide / 0.45));
  for (let i = 0; i < n; i++) k.box(0.22, high * (0.5 + 0.5 * ((i * 7) % 3) / 2), long - (i % 3) * 0.4, ((i + 0.5) / n - 0.5) * wide, high * (0.25 + 0.25 * ((i * 7) % 3) / 2), 0, i % 2 ? RUST : '#8a5a3c');
}

/** A folded crane on a small carriage: legs to the sides, the post, and the arm laid back over it. */
function lift(k, [, , , long, wide, high, frame, arm]) {
  k.box(wide * 0.6, 0.5, long, 0, 0.75, 0, frame);
  wheels(k, wide * 0.9, [-long * 0.3, long * 0.3], 0.42);
  for (const t of [-0.4, 0.4]) { k.box(wide, 0.2, 0.25, 0, 0.75, t * long, frame); for (const s of [-1, 1]) k.box(0.3, 0.08, 0.3, s * wide / 2, 0.04, t * long, DARK); for (const s of [-1, 1]) k.box(0.12, 0.7, 0.12, s * wide / 2, 0.4, t * long, frame); }
  k.box(wide * 0.5, high * 0.45, long * 0.22, 0, 1 + high * 0.22, long * 0.2, arm);
  k.beam(0, [high - 0.6, long * 0.42], [high - 0.25, -long * 0.46], 0.5, 0.42, arm);
  k.beam(0, [high - 0.95, long * 0.3], [high - 0.75, -long * 0.4], 0.36, 0.3, frame);
}

function crane(ctx, at, { from, to, colour, foot: [back, up], tip: [tx, ty, tz] }) {
  const [ax, az] = to, [bx, bz] = from, long = Math.hypot(bx - ax, bz - az), k = at((ax + bx) / 2, (az + bz) / 2, wayOf(to, from)), end = long / 2;
  k.box(2.3, 0.7, long - 0.6, 0, 1.05, 0, '#3d4347');
  k.box(2.5, 0.25, long - 1.2, 0, 1.5, 0, colour);
  wheels(k, 2.6, [end - 1.5, end - 3.1, -end + 3.6, -end + 2.2], 0.62);
  k.box(2.45, 1.5, 1.7, 0, 1.9, end - 0.9, colour); k.box(2.2, 0.75, 1.74, 0, 2.25, end - 0.86, GLASS); // the driver's cab
  for (const t of [-end + 0.8, end - 4.4]) { k.box(5.4, 0.28, 0.35, 0, 0.8, t, colour); for (const s of [-1, 1]) { k.box(0.2, 0.75, 0.2, s * 2.6, 0.42, t, '#9ba1a4'); k.box(0.7, 0.08, 0.7, s * 2.6, 0.04, t, DARK); } } // its four legs
  const turret = back - end;
  k.box(2.4, 1.2, 3, 0.1, 2.3, turret - 0.6, colour); k.box(0.85, 1.4, 1.5, -1.05, 2.5, turret + 0.7, GLASS); k.box(2.3, 1.1, 0.8, 0, 2.3, turret - 2.2, '#6d7376');
  // the boom, in three lengths that slide in one another
  const [fx, fz] = k.world(0, turret), y = ctx.heightAt((ax + bx) / 2, (az + bz) / 2), foot = new THREE.Vector3(fx, y + up, fz), line = new THREE.Vector3(tx, y + ty, tz).sub(foot), reach = line.length();
  const turn = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), line.clone().normalize()), free = kit(0, 0, 0, 0);
  for (const [a, b, w] of reach > 20 ? [[-0.6, 0.4, 0.75], [0.4, 0.71, 0.6], [0.71, 1, 0.46]] : [[-0.05, 0.93, 0.8], [0.93, 1, 0.6]]) {
    const start = a < 0 ? a : a * reach, l = b * reach - start;
    free.part(new THREE.BoxGeometry(w, w * 1.15, l).translate(0, 0, start + l / 2).applyQuaternion(turn).translate(foot.x, foot.y, foot.z), colour);
  }
  free.part(new THREE.BoxGeometry(0.5, 0.9, 0.7).applyQuaternion(turn).translate(tx, y + ty, tz), DARK);
  if (reach > 20) { free.part(new THREE.BoxGeometry(0.05, ty - 9, 0.05).translate(tx + 0.5, y + (ty + 9) / 2, tz), DARK); free.part(new THREE.BoxGeometry(0.4, 0.8, 0.4).translate(tx + 0.5, y + 8.6, tz), '#b32d24'); } // the rope and its hook
  k.solid(ctx, 1.3, -end, end);
  return free.parts;
}

function lorry(k, long, high, box, cab) {
  const front = long / 2, room = long - 2.1;
  k.box(1, 0.3, long - 0.4, 0, 0.85, 0, DARK);
  wheels(k, 2.4, [front - 1.2, -front + 1.5], 0.48);
  k.box(2.45, high - 1, room, 0, 1 + (high - 1) / 2, -front + room / 2, box);
  k.box(2.3, 2, 1.8, 0, 1.6, front - 0.9, cab); k.box(2.1, 0.8, 1.84, 0, 2.05, front - 0.86, GLASS);
}

function things(ctx) {
  const parts = [], at = (x, z, way) => { const k = kit(x, ctx.heightAt(x, z), z, (way + 90) * RAD); parts.push(k.parts); return k; };
  for (const [make, list] of [[lattice, LATTICE], [jib, JIBS], [trailer, TRAILERS], [closed, BOXES], [darkRow, [ROW]], [iron, IRON], [lift, LIFTS]]) for (const row of list) {
    const [x, z, way, long, wide] = row, k = at(x, z, way);
    make(k, row);
    k.solid(ctx, wide / 2, -long / 2, long / 2);
  }
  for (const [from, to, high, box, cab] of LORRIES) {
    const long = Math.hypot(to[0] - from[0], to[1] - from[1]), k = at((from[0] + to[0]) / 2, (from[1] + to[1]) / 2, wayOf(from, to));
    lorry(k, long, high, box, cab);
    k.solid(ctx, 1.25, -long / 2, long / 2);
  }
  for (const one of CRANES) parts.push(crane(ctx, at, one));
  const [x, z, r, high, colour] = TANK, k = at(x, z, 0);
  k.part(new THREE.CylinderGeometry(r, r, high, 20).translate(0, high / 2, 0), colour);
  k.solid(ctx, r * 0.8, -r * 0.8, r * 0.8);
  return parts;
}

export default {
  name: 'crane-yard',
  order: 21, // before terrain-yards.js, whose goods keep clear of what is solid
  init(ctx) {
    const mesh = new THREE.Mesh(whole(things(ctx).flat()), weathered(new THREE.MeshLambertMaterial({ vertexColors: true, name: 'crane-yard' })));
    mesh.name = 'crane-yard'; mesh.userData.maxDist = SEEN;
    mesh.castShadow = mesh.receiveShadow = true;
    ctx.scene.add(mesh);
  },
};
