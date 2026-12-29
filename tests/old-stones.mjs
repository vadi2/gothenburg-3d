// The lookout tower in Fogelbergsparken, the milestone at Backaplan, the fountain and the Segerstedt monument on Vasaplatsen, the monuments to John Ericsson and Christopher Polhem, and the fisherfolk on Fisktorget, without a browser: all stand clear of every path and street of the map, in the ground on all sides,
// and every face of what they are made of looks outward.
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { createKit, modelSite } from '../src/core/landmark-kit.js';
import { distSqToSegment, pointInRing } from '../src/core/geo.js';
import { terrainField } from '../src/core/terrain-mesh.js';
import { inflate } from '../src/core/unpack.js';
import { TOWER, buildFogelbergTower, oldWall, rockOutline, shrubs, slabOutline } from '../src/features/landmarks-city/fogelberg-tower.js';
import { POST, buildMilestone } from '../src/features/landmarks-city/backaplan-milestone.js';
import { BASIN, PILLAR, buildBowl, buildPillar, buildPools, buildRim, pillarFoot } from '../src/features/landmarks-city/vasaplatsen.js';
import { ERICSSON, buildEricsson, buildEricssonFloor, ericssonFloorAt, ericssonShrubs, ericssonSolids } from '../src/features/landmarks-city/john-ericsson.js';
import { POLHEM, POLHEM_FIGURE, buildPolhem, buildPolhemBasin, buildPolhemPool, hedgeRing, polhemHedges, polhemHoles, polhemWater } from '../src/features/landmarks-city/polhem.js';
import { FISHERS, FISHER_BRONZES, buildFishers, fishersRing } from '../src/features/landmarks-city/fisktorget.js';

const file = (name) => readFileSync(new URL(`../public/data/${name}`, import.meta.url)), bytes = (name) => { const b = file(name); return inflate(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };
const { heightAt } = terrainField(JSON.parse(file('terrain.json')), await bytes('terrain.bin'), await bytes('terrain-fine.bin'));
const { segments } = JSON.parse(file('roads.json'));

/** Room between a point and the edge of the nearest street or path. */
const room = (x, z, wide = true) => { // wide: false to measure from the middle of the path
  let best = Infinity;
  for (const s of segments) if (s.t === 'road') for (let i = 0; i + 3 < s.p.length; i += 2) {
    const [ax, az, bx, bz] = [s.p[i] / 10, -s.p[i + 1] / 10, s.p[i + 2] / 10, -s.p[i + 3] / 10];
    if (Math.min(Math.abs(ax - x), Math.abs(bx - x)) < 300) best = Math.min(best, Math.sqrt(distSqToSegment(x, z, ax, az, bx, bz)) - (wide ? (s.w ?? 40) / 20 : 0)); // no width given: a path or a drive, at most 4 m
  }
  return best;
};
const outline = rockOutline(), corners = Array.from({ length: outline.length / 2 }, (_, i) => [outline[2 * i], outline[2 * i + 1]]);
const low = oldWall(), slab = slabOutline(), free = Math.min(...corners.map(([x, z]) => room(x, z)), ...[low, slab].flatMap((o) => [0, 2, 4, 6].map((i) => room(o[i], o[i + 1]))));
assert(free > 0.1, `the rock under the tower or the old wall beside it reaches to ${free.toFixed(2)} m from a path`);
assert(room(POST.x, POST.z) > 0.9, 'the milestone stands in the way of a bike');

const kit = createKit();
const shape = ({ x, z, rot }, ring, build, level) => { const m = modelSite(kit, heightAt, x, z, rot, ring, build, level); return { ground: m.ground, pos: m.geometry.attributes.position.array, nor: m.geometry.attributes.normal.array }; };
/** [middle, normal] of each triangle, local. */
const faces = ({ pos, nor }) => Array.from({ length: pos.length / 9 }, (_, i) => [[0, 1, 2].map((k) => (pos[9 * i + k] + pos[9 * i + 3 + k] + pos[9 * i + 6 + k]) / 3), [nor[9 * i], nor[9 * i + 1], nor[9 * i + 2]]]);

const path = heightAt(-120, 1254), tower = shape(TOWER, outline, buildFogelbergTower, () => path);
for (const v of tower.pos) assert(Number.isFinite(v));
const c = Math.cos(TOWER.rot), s = Math.sin(TOWER.rot);
let checked = 0;
const mid = [(low[0] + low[4]) / 2, (low[1] + low[5]) / 2], wider = low.map((v, i) => mid[i % 2] + (v - mid[i % 2]) * 1.6); // the old wall may rise there
for (let i = 0; i < tower.pos.length; i += 3) { // the outermost ring of the rock ends below the ground
  const [x, y, z] = tower.pos.subarray(i, i + 3), wx = TOWER.x + x * c + z * s, wz = TOWER.z - x * s + z * c;
  if (pointInRing(wx, wz, wider) || !corners.some(([a, b]) => Math.hypot(a - wx, b - wz) < 0.3)) continue;
  assert(path + y < heightAt(wx, wz) + 0.75, `rock hangs ${(path + y - heightAt(wx, wz)).toFixed(2)} m above the ground at ${wx.toFixed(1)}, ${wz.toFixed(1)}`); checked++;
}
assert(checked > 100);
const lies = corners.map(([x, z]) => { // straight above each corner of the outline nothing but buried rock
  let y0 = Infinity;
  for (let i = 0; i < tower.pos.length; i += 3) { const [a, y, b] = tower.pos.subarray(i, i + 3); if (Math.hypot(TOWER.x + a * c + b * s - x, TOWER.z - a * s + b * c - z) < 0.12) y0 = Math.min(y0, path + y - heightAt(x, z)); }
  return y0;
});
assert(lies.every((v) => v < -0.2), 'the edge of the rock shows above the ground');
const all = faces(tower), solids = [outline, low, slab];
const stops = (x, z) => solids.some((o) => pointInRing(x, z, o) || o.some((_, i) => i % 2 === 0 && distSqToSegment(x, z, o[i], o[i + 1], o[(i + 2) % o.length], o[(i + 3) % o.length]) < 0.15 ** 2));
for (let i = 0; i < tower.pos.length; i += 3) { // a bike meets a wall wherever there is something to ride into
  const [x, y, z] = tower.pos.subarray(i, i + 3), wx = TOWER.x + x * c + z * s, wz = TOWER.z - x * s + z * c;
  assert(path + y < heightAt(wx, wz) + 0.1 || stops(wx, wz), `nothing stops a bike at ${wx.toFixed(1)}, ${wz.toFixed(1)}`);
}
const points = (from, to) => Array.from({ length: (to - from) * 3 }, (_, i) => tower.pos.subarray(9 * from + 3 * i, 9 * from + 3 * i + 3));
const rock = all.slice(0, 1040), leaning = all.slice(1040, 1043); // the pieces come in the order they are built
assert(rock.every(([, n]) => n[1] > 0), 'the rock is inside out');
const plate = all.slice(1040, 1053), heart = [0, 1, 2].map((k) => plate.reduce((sum, [m]) => sum + m[k], 0) / plate.length);
assert(plate.every(([m, n]) => m.reduce((sum, v, k) => sum + (v - heart[k]) * n[k], 0) > 0), 'a side of the slab is inside out');
const slabCorners = points(1040, 1053), foot = slabCorners.filter(([x]) => x < -2.7);
assert(Math.min(...foot.map(([, y]) => y)) < -0.1, 'the slab ends above the ground');
assert(leaning.every(([, n]) => n[1] > 0.4 && n[0] < -0.4), 'the slab does not look up to the path');
for (const h of shrubs()) assert(room(h.x, h.z) > h.wide / 2, `a shrub hangs over a path at ${h.x.toFixed(1)}, ${h.z.toFixed(1)}: ${room(h.x, h.z).toFixed(2)} m`);
for (const h of shrubs()) for (const t of [-0.25, 0.25]) assert(!pointInRing(h.x + Math.sin(h.rot) * h.len * t, h.z + Math.cos(h.rot) * h.len * t, outline), `a shrub stands inside the rock at ${h.x.toFixed(1)}, ${h.z.toFixed(1)}`);
const wall = all.filter(([m]) => m[1] > TOWER.foot + 0.6 && m[1] < TOWER.top - 0.1 && Math.max(Math.abs(m[0]) - TOWER.a, Math.abs(m[2]) - TOWER.b) > 0.02);
assert(wall.length > 1500);
const inward = wall.filter(([m, n]) => { const side = Math.abs(m[0]) - TOWER.a > Math.abs(m[2]) - TOWER.b; return (side ? n[0] * Math.sign(m[0]) : n[2] * Math.sign(m[2])) < -0.05; });
assert.equal(inward.length, 0, 'stones or paint that face into the wall');
const stone = shape(POST, Float64Array.of(POST.x, POST.z), buildMilestone), body = faces(stone).filter(([m]) => m[1] > 0.25 && m[1] < POST.high - 0.06);
assert(body.every(([m, n]) => m[0] * n[0] + m[2] * n[2] > 0), 'faces of the milestone look inward');
const heights = stone.pos.filter((_, i) => i % 3 === 1).map((y) => stone.ground + y - heightAt(POST.x, POST.z));
assert(Math.min(...heights) < -0.1 && Math.abs(Math.max(...heights) - POST.high - 0.11) < 0.05, 'the milestone does not stand on the slabs');
// The letters look south-east and north-east.
const turned = (nx, nz) => [nx * Math.cos(POST.rot) + nz * Math.sin(POST.rot), -nx * Math.sin(POST.rot) + nz * Math.cos(POST.rot)];
assert(turned(0, 1).every((v) => v > 0.5) && turned(1, 0)[0] > 0.5 && turned(1, 0)[1] < -0.5);
// Vasaplatsen
const highest = (mean, max) => max, about = (r, n) => Float64Array.from(Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2; return [BASIN.x + r * Math.cos(a), BASIN.z + r * Math.sin(a)]; }).flat());
const foot3 = pillarFoot(), basinRoom = room(BASIN.x, BASIN.z, false) - BASIN.r, pillarRoom = Math.min(...[0, 2, 4, 6, 8, 10].map((i) => room(foot3[i], foot3[i + 1])));
assert(basinRoom > 0.8, `the basin reaches to ${basinRoom.toFixed(2)} m from the middle of a path`); // paving on both sides of the path there
assert(pillarRoom > 0.5, `the monument reaches to ${pillarRoom.toFixed(2)} m from a path`);
const corner = Math.max(...foot3.filter((_, i) => i % 2 === 0)) - PILLAR.x;
assert(corner > 1.4 && corner < 1.8, 'no corner of the monument points east');
const rim = shape(BASIN, about(BASIN.r + 0.05, 24), buildRim, highest), [bowl, pools] = [buildBowl, buildPools].map((build) => shape(BASIN, Float64Array.of(BASIN.x, BASIN.z), build, () => rim.ground)), pillar = shape(PILLAR, foot3, buildPillar, highest);
for (const [name, { ground, pos }, ring, high] of [['basin', rim, about(BASIN.r, 24), BASIN.over], ['monument', pillar, foot3, PILLAR.high]]) {
  const y = pos.filter((_, i) => i % 3 === 1);
  assert(y.every(Number.isFinite));
  assert(Math.abs(Math.max(...y) - high) < 0.02, `the ${name} is ${Math.max(...y).toFixed(2)} m high`);
  for (let i = 0; i < ring.length; i += 2) assert(ground + Math.min(...y) < heightAt(ring[i], ring[i + 1]) - 0.2, `the ${name} ends above the ground`);
}
assert(faces(pillar).every(([m, n]) => n[1] > 0.99 || m[0] * n[0] + m[2] * n[2] > 0), 'faces of the monument look inward');
assert(Math.abs(Math.max(...bowl.pos.filter((_, i) => i % 3 === 1)) - 2.175) < 0.01, 'the bowl has another height');
const floor = Math.min(...faces(pools).filter(([m, n]) => n[1] > 0.99 && Math.hypot(m[0], m[2]) < 4.4).map(([m]) => m[1]));
assert(floor > 0.2 && floor < BASIN.over, 'the water does not stand between the ground and the rim');
// John Ericsson at the start of Avenyn
const solidRings = ericssonSolids(), roundIt = Float64Array.from(solidRings.flatMap((r) => [...r])), cE = Math.cos(ERICSSON.rot), sE = Math.sin(ERICSSON.rot);
const there = (x, z) => [ERICSSON.x + x * cE + z * sE, ERICSSON.z - x * sE + z * cE], pavement = heightAt(...there(0, 1.3)), onFloor = () => pavement + ERICSSON.rise;
for (const r of solidRings) for (let i = 0; i < r.length; i += 2) assert(room(r[i], r[i + 1]) > 0.4, `the wall round Ericsson stands in a path at ${r[i].toFixed(1)}, ${r[i + 1].toFixed(1)}`);
const [ericsson, floorE] = [buildEricsson, buildEricssonFloor].map((build) => shape(ERICSSON, roundIt, (p, drop) => build(THREE, p, drop), onFloor)), ys = ericsson.pos.filter((_, i) => i % 3 === 1);
assert(ys.every(Number.isFinite) && floorE.pos.every(Number.isFinite) && Math.abs(Math.max(...ys) - ERICSSON.high) < 0.01);
assert(faces(ericsson).filter(([m]) => m[1] > 1.7 && Math.hypot(m[0], m[2] + 4.33) < 1.3).every(([m, n]) => n[1] > 0.99 || m[0] * n[0] + (m[2] + 4.33) * n[2] > -0.01), 'faces of the pedestal look inward');
// From wherever one stands round it, every line of sight meets a face that looks back: no gap to see through, nothing inside out.
const stoneE = new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(ericsson.pos, 3)), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })), ray = new THREE.Raycaster();
for (let k = 0; k < 400; k++) {
  const a = k * 2.399, eye = new THREE.Vector3(Math.sin(a) * 12, 1.4, -4.33 + Math.cos(a) * 12), aim = new THREE.Vector3(Math.sin(k) * 0.4, 0.3 + (k / 400) * 5.6, -4.33);
  ray.set(eye, aim.sub(eye).normalize());
  const [hit] = ray.intersectObject(stoneE);
  assert(hit && hit.face.normal.dot(ray.ray.direction) < 0.001, `one looks into the stone from ${eye.x.toFixed(1)}, ${eye.z.toFixed(1)}, at ${hit?.point.y.toFixed(2)} m`);
}
let stopped = 0;
for (let i = 0; i < ericsson.pos.length; i += 3) { // a bike meets something wherever stone stands above the floor
  const [x, y, z] = ericsson.pos.subarray(i, i + 3), at = there(x, z);
  if (y < 0.3 || y > 1.5) continue;
  stopped++;
  assert(solidRings.some((r) => pointInRing(...at, r) || r.some((_, k) => k % 2 === 0 && distSqToSegment(...at, r[k], r[k + 1], r[(k + 2) % r.length], r[(k + 3) % r.length]) < 0.1 ** 2)), `nothing stops a bike at ${x.toFixed(2)}, ${z.toFixed(2)} of the monument`);
}
assert(stopped > 1000);
for (const [x, z, y] of [[0, 0, ERICSSON.rise], [4, -2, ERICSSON.rise], [-3, 1.1, ERICSSON.rise / 2], [0, 1.4, 0], [5.3, 1, 0], [5, -3.4, 0]]) assert.equal(ericssonFloorAt(...there(x, z)), y, `the floor at ${x}, ${z}`);
for (const h of ericssonShrubs()) for (const t of [-0.5, 0, 0.5]) {
  const [x, z] = [h.x + Math.sin(h.rot) * h.len * t, h.z + Math.cos(h.rot) * h.len * t];
  assert(room(x, z) > h.wide / 2, `a bush hangs over a path at ${x.toFixed(1)}, ${z.toFixed(1)}`);
  assert(!solidRings.some((r) => pointInRing(x, z, r)) && !ericssonFloorAt(x, z), 'a bush stands in the monument');
}
// Christopher Polhem's fountain in its round garden
const roundP = Float64Array.from(Array.from({ length: 24 }, (_, i) => [POLHEM.x + (POLHEM.r + 0.02) * Math.sin((i / 12) * Math.PI), POLHEM.z + (POLHEM.r + 0.02) * Math.cos((i / 12) * Math.PI)]).flat());
const basinP = shape(POLHEM, roundP, buildPolhemBasin, highest), [polhem, poolP] = [(p) => buildPolhem(THREE, p), buildPolhemPool].map((build) => shape(POLHEM, roundP, build, () => basinP.ground));
const yp = polhem.pos.filter((_, i) => i % 3 === 1), top = Math.max(...yp);
assert([basinP, polhem, poolP].every(({ pos }) => pos.every(Number.isFinite)) && top > 4.4 && top < 4.7, `the wheels reach ${top.toFixed(2)} m`);
let proud = 0;
for (let i = 0; i < roundP.length; i += 2) proud = Math.max(proud, basinP.ground - heightAt(roundP[i], roundP[i + 1]));
assert(proud < 0.2, `the rim of the basin stands ${proud.toFixed(2)} m above the paving`);
assert(faces(polhem).filter(([m]) => m[1] < 1.3 && Math.max(Math.abs(m[0]) / 0.62, Math.abs(m[2]) / 0.66) > 0.93).every(([m, n]) => Math.abs(n[1]) > 0.99 || m[0] * n[0] + m[2] * n[2] > -0.5), 'faces of the pillar look inward');
assert(room(POLHEM.x, POLHEM.z, false) > POLHEM.r + 1.2, 'the path round the basin runs into it');
for (const q of polhemHoles()) for (let i = 0; i < 8; i += 2) assert(Math.hypot(q[i] - POLHEM.x, q[i + 1] - POLHEM.z) < POLHEM.r - 0.1, 'the hole in the ground is wider than the basin');
const drops = Array.from(polhemWater().list);
assert(drops.length > 1000 && drops.every(Number.isFinite) && POLHEM_FIGURE[1].every(({ y }) => y === POLHEM.seat));
const hedgesP = polhemHedges();
let hedgeRoom = Infinity;
for (const h of hedgesP) { const r = hedgeRing(h); for (let i = 0; i < 8; i += 2) hedgeRoom = Math.min(hedgeRoom, room(r[i], r[i + 1], false)); }
assert(hedgeRoom > 0.4, `a hedge round Polhem stands ${hedgeRoom.toFixed(2)} m from the middle of a path`);
// The fisherfolk on Fisktorget
const frame = fishersRing(), fishers = shape(FISHERS, frame, (p) => buildFishers(THREE, p), highest), [halfX, halfZ] = FISHERS.half;
let step = 0;
for (let i = 0; i < 8; i += 2) { assert(room(frame[i], frame[i + 1]) > 1, 'the fisherfolk stand in a path'); step = Math.max(step, fishers.ground + FISHERS.top - heightAt(frame[i], frame[i + 1])); }
assert(step < 0.25, `their frame is ${step.toFixed(2)} m high`);
assert(fishers.pos.every((v, i) => Number.isFinite(v) && (i % 3 === 1 ? v < 2.8 : Math.abs(v) <= FISHERS.half[i % 3 ? 1 : 0] + 0.001)), 'something of the fisherfolk stands outside their frame');
for (const [name, [{ x, z }]] of FISHER_BRONZES) assert(Math.abs(x) < halfX - 0.3 && Math.abs(z) < halfZ - 0.3, `${name} stands on the edge of the frame`);
console.log(`ok   lookout tower ${tower.pos.length / 9} triangles, ${free.toFixed(1)} m from the path; milestone ${stone.pos.length / 9}, ${room(POST.x, POST.z).toFixed(1)} m; fountain ${(rim.pos.length + bowl.pos.length) / 9}, monument ${pillar.pos.length / 9}, ${pillarRoom.toFixed(1)} m; John Ericsson ${(ericsson.pos.length + floorE.pos.length) / 9}`);
console.log(`ok   Polhem ${(polhem.pos.length + basinP.pos.length) / 9} triangles, ${hedgesP.length} pieces of hedge, ${hedgeRoom.toFixed(2)} m from the middle of a path, basin at most ${proud.toFixed(2)} m above the paving`);
console.log(`ok   fisherfolk ${fishers.pos.length / 9} triangles, their frame at most ${step.toFixed(2)} m high`);
