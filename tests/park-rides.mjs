// The rides of the amusement park that turn on the spot (src/features/landmarks-city/park-rides.js): their cars stay clear of each other, of the floor and of the
// coasters, no path runs into them, and they stop when the park closes. No browser or build needed: node tests/park-rides.mjs
import { readFileSync } from 'node:fs';
import * as THREE from 'three';
import { distSqToSegment, flatToXZArray, pointInRing } from '../src/core/geo.js';
import { createKit, modelSite } from '../src/core/landmark-kit.js';
import { terrainField } from '../src/core/terrain-mesh.js';
import { inflate } from '../src/core/unpack.js';
import { addParkRides } from '../src/features/landmarks-city/park-rides.js';
import { readLayer } from './lib/sense.mjs';

let failed = 0;
const check = (name, ok, detail) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name} (${detail})`); if (!ok) failed++; };

const data = new URL('../public/data/', import.meta.url), packed = (name) => { const b = readFileSync(new URL(name, data)); return inflate(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };
const { heightAt } = terrainField(JSON.parse(readFileSync(new URL('terrain.json', data))), await packed('terrain.bin'), await packed('terrain-fine.bin'));
const { buildings } = readLayer('buildings'), sky = { time: 13, onChange(fn) { (this.fns ??= []).push(fn); fn(this); } }, updates = [];
const ctx = { THREE, heightAt, sky, camera: { position: new THREE.Vector3(1560, 40, 1500) }, onUpdate: (fn) => updates.push(fn) }, kit = createKit(), mat = new THREE.MeshBasicMaterial();
const ringOf = (x, z, r, n) => Float64Array.from(Array.from({ length: n }, (_, i) => [x + Math.cos((i / n) * 2 * Math.PI) * r, z + Math.sin((i / n) * 2 * Math.PI) * r]).flat());
const site = (name, x, z, rot, ring, build, level) => { const { geometry, ground } = modelSite(kit, heightAt, x, z, rot, ring, build, level), it = new THREE.Mesh(geometry, mat); it.name = name; it.position.set(x, ground, z); return it; };
const gone = [];
const replace = (x, z) => { const b = buildings.find(({ r }) => Math.abs(r[0][0] / 10 - x) < 40 && Math.abs(r[0][1] / 10 + z) < 40 && pointInRing(x, z, flatToXZArray(r[0]))); if (b) gone.push(b); return b; };
const rides = addParkRides(ctx, { kit, mat, site, solid: ringOf, replace });
check('the houses that are rides are found on the map', gone.length === 2, gone.map((b) => b.n).join(', '));

const meshes = rides.flatMap(({ base }) => [base, ...base.children]);
const volume = ({ geometry: { index, attributes: { position: p } } }) => { let v = 0; const n = index ? index.count : p.count, at = (i) => new THREE.Vector3().fromBufferAttribute(p, index ? index.getX(i) : i); for (let i = 0; i < n; i += 3) v += at(i).dot(at(i + 1).cross(at(i + 2))); return v; };
check('no surface is inside out', meshes.every((m) => volume(m) > 0), `${meshes.length} meshes`);

const m = new THREE.Matrix4(), places = ({ seats, base }) => Array.from({ length: seats.count }, (_, i) => new THREE.Vector3().setFromMatrixPosition((seats.getMatrixAt(i, m), m)).add(base.position));
const box = new Map(rides.map((r) => [r, r.seats.geometry.computeBoundingBox() ?? r.seats.geometry.boundingBox]));
const near = new Map(rides.map((r) => [r, Infinity])), low = new Map(near), wide = new Map(rides.map((r) => [r, 0])), corner = new THREE.Vector3();
for (let t = 0; t < 95; t += 0.2) {
  updates.forEach((fn) => fn(0.2));
  for (const r of rides) {
    const list = places(r), b = box.get(r);
    list.forEach((p, i) => list.slice(i + 1).forEach((q) => near.set(r, Math.min(near.get(r), p.distanceTo(q)))));
    for (let i = 0; i < r.seats.count; i++) for (const x of [b.min.x, b.max.x]) for (const y of [b.min.y, b.max.y]) for (const z of [b.min.z, b.max.z]) {
      corner.set(x, y, z).applyMatrix4((r.seats.getMatrixAt(i, m), m));
      low.set(r, Math.min(low.get(r), corner.y)); wide.set(r, Math.max(wide.get(r), Math.hypot(corner.x, corner.z)));
    }
  }
}
const wrong = (list) => list.map(([{ name }, v]) => `${name} ${v.toFixed(1)}`).join(', ') || 'none';
const size = (r) => { const b = box.get(r); return Math.min(b.max.x - b.min.x, b.max.z - b.min.z); };
check('no two cars meet', [...near].every(([r, v]) => v > size(r) * 0.8), wrong([...near]));
check('no car touches the floor', [...low].every(([, v]) => v > 0.02), wrong([...low]));
check('the cars stay inside the fence', [...wide].every(([r, v]) => v < r.reach), wrong([...wide]));

const track = JSON.parse(readFileSync(new URL('coasters.json', data))), close = [];
for (const [name, p] of Object.entries(track)) for (let i = 0; i < p.length; i += 7) for (const r of rides) {
  const away = Math.hypot(p[i] / 100 - r.x, -p[i + 1] / 100 - r.z);
  if (away < wide.get(r) + 1 && Math.abs(p[i + 2] / 100 - r.base.position.y) < 20) close.push(`${name} ${away.toFixed(1)} m from ${r.name}`);
}
check('no track runs through a ride', !close.length, close.slice(0, 3).join(', ') || 'none');
const crossed = readLayer('roads').segments.filter(({ p }) => rides.some(({ x, z, reach }) => { for (let i = 2; i < p.length; i += 2) if (distSqToSegment(x, z, p[i - 2] / 10, -p[i - 1] / 10, p[i] / 10, -p[i + 1] / 10) < reach * reach) return true; return false; }));
check('no path runs into a ride', !crossed.length, crossed.map(({ c, p }) => `${c} ${p[0] / 10},${-p[1] / 10}`).join('; ') || 'none');

sky.time = 23.5; sky.fns.forEach((fn) => fn(sky));
for (let t = 0; t < 95; t += 0.2) updates.forEach((fn) => fn(0.2));
const parked = rides.map(places); updates.forEach((fn) => fn(5));
check('closed: nobody sits in them', rides.every(({ base }) => base.children.filter((c) => !c.visible).length === 4), `${rides.length} rides`);
check('closed: they all stand still', rides.every((r, k) => places(r).every((p, i) => p.distanceTo(parked[k][i]) < 0.01)), `${rides.length} rides`);
sky.time = 12; sky.fns.forEach((fn) => fn(sky));
for (let t = 0; t < 45; t += 0.2) updates.forEach((fn) => fn(0.2));
check('open again: they all turn', rides.every((r, k) => places(r).some((p, i) => p.distanceTo(parked[k][i]) > 1)), `${rides.length} rides`);
// Whoever comes back at night, after leaving in the middle of a ride.
ctx.camera.position.x += 5000; updates.forEach((fn) => fn(1)); sky.time = 23.5; sky.fns.forEach((fn) => fn(sky)); updates.forEach((fn) => fn(1)); ctx.camera.position.x -= 5000;
updates.forEach((fn) => fn(1));
const found = rides.map(places); updates.forEach((fn) => fn(1));
check('closed while nobody was near: empty and still', rides.every((r, k) => places(r).every((p, i) => p.distanceTo(found[k][i]) < 0.01) && r.base.children.filter((c) => !c.visible).length === 4), `${rides.length} rides`);
// A game that begins at night.
updates.length = 0; sky.time = 23.5;
const night = addParkRides(ctx, { kit, mat, site, solid: ringOf, replace }), first = night.map(places);
for (let t = 0; t < 95; t += 0.2) updates.forEach((fn) => fn(0.2));
check('begun at night: they all stand still', night.every((r, k) => places(r).every((p, i) => p.distanceTo(first[k][i]) < 0.01)), `${night.length} rides`);
process.exit(failed ? 1 : 0);
