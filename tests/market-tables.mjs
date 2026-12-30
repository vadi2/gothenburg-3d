// The fields of café tables on Kungstorget and before Palacehuset: nothing of them stands in a house, in the moat, in a lane or in the way through between them, and no two in one place.
// No browser or build needed: node tests/market-tables.mjs
import { readFileSync } from 'node:fs';
import * as THREE from 'three';
import { terrainField } from '../src/core/terrain-mesh.js';
import { inflate } from '../src/core/unpack.js';
import { barsOf, between, elbowRoom } from '../src/features/elbow-room.js';
import { furnishFields } from '../src/features/shops/table-fields.js';
import { AISLES, LOUNGES, REACH, TABLES, TUBS } from '../src/yards/market-tables.js';
import { openCity, readLayer } from './lib/sense.mjs';

let failed = 0;
const check = (name, bad, of) => { console.log(`${bad.length ? 'FAIL' : 'ok  '} ${name} (${bad.length} of ${of}${bad.length ? ': ' + JSON.stringify(bad.slice(0, 4)) : ''})`); if (bad.length) failed++; };
const city = openCity({ buildings: readLayer('buildings').buildings, segments: readLayer('roads').segments, water: readLayer('water').water });
const things = [...TABLES.map(({ x, z }) => [x, z, REACH]), ...LOUNGES.map(([x, z]) => [x, z, 0.95]), ...TUBS.map(([x, z]) => [x, z, 0.55])];
const round = ([x, z, r]) => Array.from({ length: 8 }, (_, k) => [x + r * Math.cos((k * Math.PI) / 4), z + r * Math.sin((k * Math.PI) / 4)]);

check('None in a house', things.filter((t) => round(t).some(([x, z]) => city.buildingsAt(x, z).length)), things.length);
check('None in the water', things.filter((t) => round(t).some(([x, z]) => city.wetAt(x, z))), things.length);
check('None on a street, a lane or a footway', things.filter((t) => round(t).some(([x, z]) => city.linesAt(x, z).length)), things.length);
check('No two in one place', things.filter(([x, z, r], i) => things.some(([a, b, q], k) => k < i && Math.hypot(a - x, b - z) < (r + q) * 0.95)), things.length);

// What the game makes of the plan, on the real ground, with nothing else about: the rows must not have holes.
const data = new URL('../public/data/', import.meta.url);
const packed = (name) => { const b = readFileSync(new URL(name, data)); return inflate(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };
const { heightAt } = terrainField(JSON.parse(readFileSync(new URL('terrain.json', data))), await packed('terrain.bin'), await packed('terrain-fine.bin'));
const ctx = { THREE, heightAt, blockedAt: () => false, scene: new THREE.Scene(), camera: new THREE.PerspectiveCamera(), onUpdate() {}, cafeTables: { items: [] }, posts: [], stats: {} };
ctx.furniture = { room: elbowRoom(ctx) };
for (const _ of furnishFields(ctx, new THREE.MeshBasicMaterial(), () => 0, new THREE.MeshBasicMaterial()));
const drawn = ctx.scene.children.filter((m) => m.isInstancedMesh && !/afar/.test(m.name)), stand = ctx.posts.find(({ kind }) => kind === 'field-seat').items;
check('All of the plan stands in the game', things.length === stand.length ? [] : [stand.length], things.length);
const bars = stand.map((t) => barsOf(t, t.parts));
check('No chair in another', stand.filter((t, i) => bars.some((other, k) => k < i && bars[i].some((a) => other.some((b) => between(a, b) < 0)))).map(({ x, z }) => [x, z]), stand.length);
const screens = ctx.posts.find(({ kind }) => kind === 'field-screen'), panes = screens.items.map((s) => barsOf(s, screens.parts)[0]);
check('No glass screen in a chair, a house or on a street', panes.filter((p) => bars.flat().some((b) => between(p, b) < 0) || [0, 0.25, 0.5, 0.75, 1].some((k) => { const x = p[0] + k * (p[2] - p[0]), z = p[1] + k * (p[3] - p[1]); return city.buildingsAt(x, z).length || city.linesAt(x, z).length; })), panes.length);
const loose = [];
for (const name of ['frames', 'glass']) {
  const p = ctx.scene.children.find((m) => m.name === `table-field screens, ${name}`)?.geometry.attributes.position, points = Array.from({ length: p?.count ?? 0 }, (_, i) => [p.getX(i), p.getY(i), p.getZ(i)]);
  for (const [x, y, z] of points) { const up = y - heightAt(x, z); if (up < -0.05 || up > 1.4 || !panes.some((pane) => between(pane, [x, z, x, z, 0]) < 0.1)) loose.push([name, x, up, z]); }
  for (const [x0, z0, x1, z1] of panes) for (const [a, b] of [[x0, z0], [x1, z1]]) if (!points.some(([x, , z]) => Math.hypot(x - a, z - b) < 0.15)) loose.push([name, 'not drawn', a, b]);
}
check('Glass screens are drawn where they are solid, and on the ground', loose, panes.length);
check('The way through between the tables is 2.4 m wide', [...bars.flat(), ...panes].filter((b) => AISLES.some((way) => between(b, [...way, 1.2]) < -0.02)), bars.length + panes.length);
check('Every field has at least four', [...Map.groupBy(stand, (t) => t.field)].filter(([, list]) => list.length < 4).map(([field]) => field), drawn.length);
check('One mesh for a field', drawn.reduce((n, m) => n + m.count, 0) === stand.length ? [] : [drawn.length], drawn.length);
check('Guests at some of them', ctx.cafeTables.items.length > 60 && ctx.cafeTables.items.length < 120 ? [] : [ctx.cafeTables.items.length], stand.length);
// Every side of a shape looks the way its light says, or it is lit from behind.
const wrong = [], [a, b, c, n] = Array.from({ length: 4 }, () => new THREE.Vector3());
for (const m of ctx.scene.children) {
  const { attributes: { position: p, normal }, index } = m.geometry;
  for (let i = 0; i < (index?.count ?? p.count); i += 3) {
    const [i0, i1, i2] = [0, 1, 2].map((k) => index ? index.getX(i + k) : i + k);
    a.fromBufferAttribute(p, i0); b.fromBufferAttribute(p, i1).sub(a); c.fromBufferAttribute(p, i2).sub(a); n.fromBufferAttribute(normal, i0);
    if (b.cross(c).dot(n) < 0) { wrong.push(m.name); break; }
  }
}
check('No side is lit from behind', wrong, ctx.scene.children.length);
process.exit(failed ? 1 : 0);
