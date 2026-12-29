// The roller coasters and the log flume of the amusement park (src/features/landmarks-city/coasters.js): the tracks are whole, what carries them stands under them and in nobody's
// way, and the trains keep apart, come in when the park closes and leave again when it opens. No browser or build needed: node tests/coasters.mjs
import { readFileSync } from 'node:fs';
import * as THREE from 'three';
import { distSqToSegment, pointInRing } from '../src/core/geo.js';
import { createKit } from '../src/core/landmark-kit.js';
import { terrainField } from '../src/core/terrain-mesh.js';
import { inflate } from '../src/core/unpack.js';
import { addCoasters } from '../src/features/landmarks-city/coasters.js';
import { readLayer } from './lib/sense.mjs';

let failed = 0;
const check = (name, ok, detail) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name} (${detail})`); if (!ok) failed++; };

const data = new URL('../public/data/', import.meta.url), packed = (name) => { const b = readFileSync(new URL(name, data)); return inflate(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };
const { heightAt } = terrainField(JSON.parse(readFileSync(new URL('terrain.json', data))), await packed('terrain.bin'), await packed('terrain-fine.bin'));
const layers = {}, updates = [], posts = [], fences = [], group = new THREE.Group(), sky = { time: 13 }, middle = new THREE.Vector3(1745, 20, 1545);
const ctx = { THREE, heightAt, sky, stats: {}, camera: { position: middle }, load: async (name) => (layers[name] ??= readLayer(name)), raiseGround() {}, addCollider: (ring) => fences.push(ring), onUpdate: (fn) => updates.push(fn) };
const start = () => addCoasters(ctx, { kit: createKit(), mat: new THREE.MeshBasicMaterial(), group, solid: (x, z) => posts.push([x, z]) });
const { rides: tracks, trains, roofAt } = await start();

const PUBLISHED = { wood: 1070, dive: 700, hill: 1340, launch: 1381 }; // m
for (const [name, long] of Object.entries(PUBLISHED)) check(`${name} is as long as the real one`, Math.abs(ctx.stats.coasters[name] / long - 1) < 0.06, `${ctx.stats.coasters[name]} m, really ${long}`);
const shapes = group.children.map((m) => [m.name, m.geometry.attributes.position.array]);
check('all numbers are numbers', shapes.every(([, a]) => a.every(Number.isFinite)) && group.children.every((m) => !m.isInstancedMesh || m.instanceMatrix.array.every(Number.isFinite)), `${shapes.length} meshes`);

const volume = ({ geometry: { index, attributes: { position: p } } }) => { let v = 0; const n = index ? index.count : p.count, at = (i) => new THREE.Vector3().fromBufferAttribute(p, index ? index.getX(i) : i); for (let i = 0; i < n; i += 3) v += at(i).dot(at(i + 1).cross(at(i + 2))) / 6; return v; };
const inside = group.children.filter((mesh) => volume(mesh) <= 0).map((mesh) => mesh.name);
check('no surface is inside out', !inside.length, inside.join(', ') || 'none');
const askew = group.children.filter(({ geometry: { index, attributes: { position: p, normal: q } } }) => { // lit from the side they face
  const v = (from, i) => new THREE.Vector3().fromBufferAttribute(from, index ? index.getX(i) : i);
  let wrong = 0; const n = index ? index.count : p.count;
  for (let i = 0; i < n; i += 3) { const a = v(p, i), face = v(p, i + 1).sub(a).cross(v(p, i + 2).sub(a)); if (face.length() > 1e-6 && face.normalize().dot(v(q, i)) < 0.1) wrong++; }
  return wrong > n / 300;
}).map((mesh) => mesh.name);
check('every surface is lit from the side it faces', !askew.length, askew.join(', ') || 'none');
const rides = readLayer('coasters'), spots = Object.values(rides).flatMap((p) => Array.from({ length: p.length / 7 }, (_, i) => [p[7 * i] / 100, p[7 * i + 2] / 100, -p[7 * i + 1] / 100]));
const timber = group.children.find((m) => m.name === 'coaster-timber'), m = new THREE.Matrix4(), end = new THREE.Vector3();
let high = 0;
for (let i = 0; i < timber.count; i++) {
  timber.getMatrixAt(i, m);
  for (const y of [-0.5, 0.5]) { end.set(0, y, 0).applyMatrix4(m); if (end.y > heightAt(end.x, end.z) + 1 && !spots.some((s) => Math.hypot(s[0] - end.x, s[2] - end.z) < 14 && s[1] > end.y - 1.2)) high++; }
}
check('no beam stands higher than the track it carries', timber.count > 5000 && high === 0, `${high} of ${timber.count}`);

for (const { name, look, track, feet } of tracks) if (feet) { // steel
  const f = { pos: new THREE.Vector3(), up: new THREE.Vector3(), way: new THREE.Vector3(), right: new THREE.Vector3() };
  let bare = 0, most = 0, where = '';
  for (let s = 0; s < track.length * 1.1; s++) {
    const { pos: { x, y, z } } = track.at(s, f);
    bare = y - heightAt(x, z) - roofAt(x, z) > 2.2 && y - heightAt(x, z) > 3 && !feet.some(([a, b]) => Math.hypot(a - x, b - z) < 4.5) ? bare + 1 : 0;
    if (bare > most) { most = bare; where = `${x.toFixed(0)},${z.toFixed(0)}, ${(y - heightAt(x, z)).toFixed(0)} m up`; }
  }
  check(`${name}: supports all along`, most < 2.5 * look.every, `${feet.length} supports; ${most} m without one at most, up to ${where}`);
}

{ // The flume: water over the ground, room over the boats, a bridge for the path, and no stream left on the ground.
  const { track, bridge } = tracks.find(({ name }) => name === 'flume'), f = { pos: new THREE.Vector3(), up: new THREE.Vector3(), way: new THREE.Vector3(), right: new THREE.Vector3() };
  const ray = new THREE.Raycaster(), HEADS = 1.3, fixed = group.children.filter((g) => /^coaster-(?!train|timber)|flume-bridge/.test(g.name)), under = [], low = [], barred = [];
  group.updateMatrixWorld(true); fixed.forEach((g) => { g.material.side = THREE.DoubleSide; });
  const over = (from, up, far) => { ray.set(from, up); ray.far = far; return ray.intersectObjects(fixed, false).length > 0; };
  for (let s = 0; s < track.length; s += 0.5) {
    const { pos, up, right } = track.at(s, f), where = `${pos.x.toFixed(0)},${pos.z.toFixed(0)}`;
    if ([-0.8, 0, 0.8].some((d) => heightAt(pos.x + right.x * d, pos.z + right.z * d) > pos.y + 0.1)) under.push(where);
    if ([-0.4, 0, 0.4].some((d) => over(pos.clone().addScaledVector(right, d).addScaledVector(up, 0.35), up, HEADS - 0.35))) low.push(where);
  }
  check('flume: nowhere under the ground', !under.length, under.join(' ') || 'nowhere');
  check('flume: nothing in the way of the riders', !low.length, low.join(' ') || 'nothing');
  const up = new THREE.Vector3(0, 1, 0), line = [[1528.7, 1461.1], [1529.4, 1441.5]];
  let steep = 0;
  for (let i = 0, last; i <= 60; i++) {
    const [x, z] = [0, 1].map((k) => line[0][k] + ((line[1][k] - line[0][k]) * i) / 60), y = bridge(x, z);
    if (last !== undefined) steep = Math.max(steep, (Math.abs(y - last) * 60) / Math.hypot(line[1][0] - line[0][0], line[1][1] - line[0][1]));
    last = y;
    if (y < heightAt(x, z) - 0.05 || over(new THREE.Vector3(x, y + 0.1, z), up, 2.4)) barred.push(`${x.toFixed(0)},${z.toFixed(0)}`);
  }
  check('flume: the path goes over it', !barred.length && steep < 0.4, `${barred.join(' ') || 'free'}, ${(steep * 100).toFixed(0)}% at the steepest`);
  const [dx, dz] = [0, 1].map((k) => line[1][k] - line[0][k]), long = Math.hypot(dx, dz), ELBOW = 0.45, stuck = [];
  for (let i = 0; i <= 80; i++) for (const o of [-0.8, 0, 0.8]) for (let k = 0; k < 8; k++) {
    const x = line[0][0] + (dx * i) / 80 - (dz / long) * o + Math.cos(k * Math.PI / 4) * ELBOW, z = line[0][1] + (dz * i) / 80 + (dx / long) * o + Math.sin(k * Math.PI / 4) * ELBOW;
    if (fences.some((ring) => pointInRing(x, z, ring))) stuck.push(`${x.toFixed(1)},${z.toFixed(1)}`);
  }
  check('flume: no bike gets stuck on the bridge', !stuck.length, stuck.slice(0, 4).join(' ') || 'free');
  const lines = ({ water }) => water.filter((w) => w.l?.length), gone = lines(readLayer('water')).length - lines(layers.water).length;
  check('flume: no stream on the ground', gone === 5, `${gone} pieces of it taken off the map`);
}

const { segments } = readLayer('roads'), near = (p) => { for (let i = 0; i < p.length; i += 2) if (p[i] > 13500 && p[i] < 18200 && -p[i + 1] > 12000 && -p[i + 1] < 16900) return true; return false; };
const streets = segments.filter((s) => near(s.p));
const onPath = posts.filter(([x, z]) => streets.some(({ p }) => { for (let i = 2; i < p.length; i += 2) if (distSqToSegment(x, z, p[i - 2] / 10, -p[i - 1] / 10, p[i] / 10, -p[i + 1] / 10) < 1) return true; return false; }));
check('no post stands on a path', posts.length > 300 && !onPath.length, `${onPath.length} of ${posts.length}`);

const crossed = streets.filter(({ p }) => { // tunnels and bridges too: whoever rides there is stopped all the same
  for (let i = 2; i < p.length; i += 2) {
    const n = Math.ceil(Math.hypot(p[i] - p[i - 2], p[i + 1] - p[i - 1]) / 5);
    for (let k = 0; k <= n; k++) { const x = (p[i - 2] + ((p[i] - p[i - 2]) * k) / n) / 10, z = -(p[i - 1] + ((p[i + 1] - p[i - 1]) * k) / n) / 10; if (fences.some((ring) => pointInRing(x, z, ring))) return true; }
  }
  return false;
});
check('low track stops a bike, but blocks no path', fences.length > 50 && !crossed.length, `${fences.length} pieces, ${crossed.length} paths blocked`);

// The trains, in steps of a tenth of a second.
let cars = trains.map(({ mesh }) => mesh);
const at = (mesh, i) => new THREE.Vector3().setFromMatrixPosition((mesh.getMatrixAt(i, m), m));
const run = (seconds, look) => { for (let t = 0; t < seconds; t += 0.1) { updates.forEach((fn) => fn(0.1)); look?.(); } };
const places = () => cars.map((mesh) => Array.from({ length: mesh.count }, (_, i) => at(mesh, i)));
const closest = () => Math.min(...places().flatMap((list) => list.flatMap((a, i) => list.slice(i + 1).map((b) => a.distanceTo(b)))));
const longest = Math.max(...trains.map((t) => t.round));
let least = Infinity, jump = 0, last = places();
const watch = () => { const now = places(); least = Math.min(least, closest()); now.forEach((list, r) => list.forEach((p, i) => { jump = Math.max(jump, p.distanceTo(last[r][i])); })); last = now; };
const START = 1 / 60;
let hop = 0, before = places(), stood = before.map((list) => list.map(() => false));
for (let t = 0; t < longest; t += START) {
  updates.forEach((fn) => fn(START));
  const now = places();
  now.forEach((list, r) => list.forEach((p, i) => { const d = p.distanceTo(before[r][i]); if (stood[r][i]) hop = Math.max(hop, d); stood[r][i] = d < 1e-4; }));
  before = now;
}
check('a train that stood still starts gently', hop > 0 && hop < 0.1, `${(hop * 100).toFixed(0)} cm in its first frame at most`);
last = places();
run(longest, watch);
check('open: cars keep apart', least > 1.2, `${least.toFixed(1)} m at least, in ${longest.toFixed(0)} s`);
check('open: no car jumps', jump < 4.5, `${jump.toFixed(1)} m at most in a tenth of a second`);
sky.time = 23.5; least = Infinity; jump = 0; run(longest * 2, watch);
const parked = places(); run(5);
const still = places().every((list, r) => list.every((p, i) => p.distanceTo(parked[r][i]) < 0.01));
check('closed: all trains come in and stand still', still && least > 1.2 && jump < 4.5, `cars at least ${least.toFixed(1)} m apart, no jump over ${jump.toFixed(1)} m`);
sky.time = 10; least = Infinity; jump = 0; last = places(); run(longest * 1.2, watch);
const stops = places().map((list) => list.map((p) => ({ p, far: 0 })));
run(45, () => places().forEach((list, r) => list.forEach((p, i) => { const s = stops[r][i]; s.far = Math.max(s.far, p.distanceTo(s.p)); }))); // longer than any stop at a platform
check('open again: all trains leave', least > 1.2 && jump < 4.5 && stops.every((list) => list.filter(({ far }) => far > 1).length > list.length / 2), `cars at least ${least.toFixed(1)} m apart, no jump over ${jump.toFixed(1)} m`);
// Closed for a short while only: some trains are in, others still on their way.
least = Infinity; jump = 0; last = places();
for (const seconds of [5, 20, 45, 70, 100]) { sky.time = 23.5; run(seconds, watch); sky.time = 13; run(longest * 1.3, watch); }
check('closed and soon open again: the same', least > 1.2 && jump < 4.5, `cars at least ${least.toFixed(1)} m apart, no jump over ${jump.toFixed(1)} m`);
// A game that begins at night: they wait from the start, and leave in the morning.
updates.length = 0; sky.time = 4; cars = (await start()).trains.map(({ mesh }) => mesh); last = places(); least = Infinity; jump = 0; run(5, watch);
sky.time = 10; run(longest * 2, watch);
check('begun at night: the same', least > 1.2 && jump < 4.5, `cars at least ${least.toFixed(1)} m apart, no jump over ${jump.toFixed(1)} m`);
process.exit(failed ? 1 : 0);
