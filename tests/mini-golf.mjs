// The mini-golf by Nya Allén (src/features/mini-golf.js): what one sees is what the bike rides on, and its edge does not hang in the air. And the frames in Trädgårdsföreningen are there for who stands beside them.
// No browser or build needed: node tests/mini-golf.mjs
import { readFileSync } from 'node:fs';
import * as THREE from 'three';
import { terrainField } from '../src/core/terrain-mesh.js';
import { inflate } from '../src/core/unpack.js';
import pergolas from '../src/features/garden-pergolas.js';
import miniGolf from '../src/features/mini-golf.js';
import { nearestOnEdge, onCourse } from '../src/yards/nya-allen-golf.js';

let failed = 0;
const check = (name, ok, detail) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name} (${detail})`); if (!ok) failed++; };

const data = new URL('../public/data/', import.meta.url);
const packed = (name) => { const b = readFileSync(new URL(name, data)); return inflate(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };
const field = terrainField(JSON.parse(readFileSync(new URL('terrain.json', data), 'utf8')), await packed('terrain.bin'), await packed('terrain-fine.bin'));
const updates = [], SUNK = 0.2;
let raised;
const ctx = {
  THREE, scene: new THREE.Scene(), camera: new THREE.PerspectiveCamera(), stats: {}, posts: [], materials: { cover: (m) => m }, heightAt: (x, z) => field.heightAt(x, z), onUpdate: (fn) => updates.push(fn),
  raiseGround: (fn, box) => { raised = { fn, box }; }, addCollider: () => {}, sunkAt: () => SUNK,
};
miniGolf.init(ctx);
updates.forEach((fn) => fn(0));

const turf = ctx.scene.getObjectByName('mini-golf-turf'), ray = new THREE.Raycaster(), down = new THREE.Vector3(0, -1, 0), from = new THREE.Vector3(), { box } = raised;
let places = 0, missing = 0, off = 0;
for (let x = box.minx + 0.13; x < box.maxx; x += 0.7) for (let z = box.minz + 0.13; z < box.maxz; z += 0.7) {
  if (!onCourse(x, z) || nearestOnEdge(x, z)[2] < 0.3) continue;
  ray.set(from.set(x, 60, z), down);
  const hit = ray.intersectObject(turf)[0]; // only finds faces that look up
  places++;
  if (!hit) missing++; else off = Math.max(off, Math.abs(hit.point.y - raised.fn(x, z, field.heightAt(x, z))));
}
check('the turf has no gap and is seen from above', places > 800 && !missing, `${places} places, ${missing} without`);
check('the bike rides on what one sees', off < 0.06, `at most ${off.toFixed(3)} m apart`);
check('wheels and feet are not lowered to the ground of the map', ctx.sunkAt(-20, 766) === 0 && ctx.sunkAt(40, 766) === SUNK, `${ctx.sunkAt(-20, 766)} m on it`);
let sheet = null;
ctx.scene.traverse((m) => { if (m.name === 'landmark-steps' && m.layers.mask === 1 << 2) sheet = m; });
check('terrain-grass.js sees no ground for grass there', sheet?.geometry === turf.geometry, 'a grey sheet on layer 2');
const { array } = turf.geometry.attributes.position;
let lowest = Infinity;
for (let i = 0; i < array.length; i += 3) lowest = Math.min(lowest, array[i + 1] - field.heightAt(array[i], array[i + 2]));
check('its rim reaches into the ground', lowest < -0.3, `${lowest.toFixed(2)} m`);

updates.length = 0;
pergolas.init(ctx);
const farthest = ['garden-pergolas', 'garden-dome'].map((name) => {
  const mesh = ctx.scene.getObjectByName(name), p = mesh.geometry.attributes.position;
  let most = 0, near = null;
  for (let i = 0; i < p.count; i++) { const d = Math.hypot(p.getX(i), p.getZ(i)); if (d > most) { most = d; near = i; } }
  ctx.camera.position.fromBufferAttribute(p, near).add(mesh.position).add(new THREE.Vector3(0, 0, 60));
  updates.forEach((fn) => fn(0));
  return { name, most, seen: mesh.visible };
});
check('who stands beside a frame in the garden sees it', farthest.every(({ seen }) => seen), farthest.map(({ name, most }) => `${name} reaches ${most.toFixed(0)} m from its middle`).join(', '));
process.exit(failed ? 1 : 0);
