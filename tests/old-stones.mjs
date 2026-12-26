// The lookout tower in Fogelbergsparken and the milestone at Backaplan, without a browser: both stand clear of every path and street of the map, in the ground on all sides,
// and every face of what they are made of looks outward.
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { createKit, modelSite } from '../src/core/landmark-kit.js';
import { distSqToSegment, pointInRing } from '../src/core/geo.js';
import { terrainField } from '../src/core/terrain-mesh.js';
import { inflate } from '../src/core/unpack.js';
import { TOWER, buildFogelbergTower, oldWall, rockOutline } from '../src/features/landmarks-city/fogelberg-tower.js';
import { POST, buildMilestone } from '../src/features/landmarks-city/backaplan-milestone.js';

const file = (name) => readFileSync(new URL(`../public/data/${name}`, import.meta.url)), bytes = (name) => { const b = file(name); return inflate(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };
const { heightAt } = terrainField(JSON.parse(file('terrain.json')), await bytes('terrain.bin'), await bytes('terrain-fine.bin'));
const { segments } = JSON.parse(file('roads.json'));

/** Room between a point and the edge of the nearest street or path. */
const room = (x, z) => {
  let best = Infinity;
  for (const s of segments) if (s.t === 'road') for (let i = 0; i + 3 < s.p.length; i += 2) {
    const [ax, az, bx, bz] = [s.p[i] / 10, -s.p[i + 1] / 10, s.p[i + 2] / 10, -s.p[i + 3] / 10];
    if (Math.min(Math.abs(ax - x), Math.abs(bx - x)) < 300) best = Math.min(best, Math.sqrt(distSqToSegment(x, z, ax, az, bx, bz)) - (s.w ?? 40) / 20); // no width given: a path or a drive, at most 4 m
  }
  return best;
};
const outline = rockOutline(), corners = Array.from({ length: outline.length / 2 }, (_, i) => [outline[2 * i], outline[2 * i + 1]]);
const low = oldWall(), free = Math.min(...corners.map(([x, z]) => room(x, z)), ...[0, 2, 4, 6].map((i) => room(low[i], low[i + 1])));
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
assert(Math.max(...lies.filter(Number.isFinite)) < -0.2, 'the edge of the rock shows above the ground');
const wall = faces(tower).filter(([m]) => m[1] > TOWER.foot + 0.6 && m[1] < TOWER.top - 0.1 && Math.max(Math.abs(m[0]) - TOWER.a, Math.abs(m[2]) - TOWER.b) > 0.02);
assert(wall.length > 1500);
const inward = wall.filter(([m, n]) => { const side = Math.abs(m[0]) - TOWER.a > Math.abs(m[2]) - TOWER.b; return (side ? n[0] * Math.sign(m[0]) : n[2] * Math.sign(m[2])) < -0.05; });
assert.equal(inward.length, 0, 'stones or paint that face into the wall');
const stone = shape(POST, Float64Array.of(POST.x, POST.z), buildMilestone), body = faces(stone).filter(([m]) => m[1] > 0.25 && m[1] < POST.high - 0.06);
assert(body.every(([m, n]) => m[0] * n[0] + m[2] * n[2] > 0), 'faces of the milestone look inward');
// The letters look south-east and north-east.
const turned = (nx, nz) => [nx * Math.cos(POST.rot) + nz * Math.sin(POST.rot), -nx * Math.sin(POST.rot) + nz * Math.cos(POST.rot)];
assert(turned(0, 1).every((v) => v > 0.5) && turned(1, 0)[0] > 0.5 && turned(1, 0)[1] < -0.5);
console.log(`ok   lookout tower ${tower.pos.length / 9} triangles, ${free.toFixed(1)} m from the path; milestone ${stone.pos.length / 9}, ${room(POST.x, POST.z).toFixed(1)} m`);
