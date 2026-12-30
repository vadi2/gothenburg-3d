// Every garage, shed and service building without a look of its own has its door, and garages look towards their lane, also beyond the streets of roads.json. Without a browser.
// Usage: node tests/shed-doors.mjs
import { readFileSync } from 'node:fs';
import { driveEnds } from '../pipeline/drive_garages.mjs';
import { settleHeights } from '../src/buildings/classify.js';
import { findLanes } from '../src/buildings/garage-lanes.js';
import { GARAGE_DOORS, PLAIN, SHED_DOOR, WALL } from '../src/buildings/styles.js';
import { facing } from '../src/buildings/openings.js';
import { orient, signedArea } from '../src/buildings/shapes.js';
import { stepCityRows, stepRows } from '../src/buildings/stepped-rows.js';
import { terrainField } from '../src/core/terrain-mesh.js';
import { inflate } from '../src/core/unpack.js';
import { readLayer } from './lib/sense.mjs';

const KINDS = new Set(['garage', 'garages', 'shed', 'service']), SMALL = 60; // decimetres, as isLow() in classify.js
const LANELESS = 0.08; // share of the garages that see no street within 30 m: 5 % on 26 December, 29 % while only those of roads.json counted
const STEP = 0.4, OFF = 0.004; // m from the ground to a threshold, and the share of doors that are off by more: 12 of 7382 on 26 December, 446 of 6757 while they stood at the floor
const SQUAT = 0.004; // share of doors in a wall under 1.75 m: 9 of them on 26 December, 109 while a pitched roof could take half the height
const TURNED = 0.03; // share of the garages at the end of a drive whose gate looks another way: 5 of 264 on 30 December
const DUG_IN = 4; // pieces of rows that stand higher, or the hill behind them would cover the roof: 2 on 27 December

globalThis.location ??= { search: '', href: 'http://localhost/' };
const THREE = await import('three'), { extruder } = await import('../src/buildings/extrude.js');
const packed = (name) => { const b = readFileSync(`public/data/${name}`); return inflate(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };
const { heightAt } = terrainField(JSON.parse(readFileSync('public/data/terrain.json')), await packed('terrain.bin'), await packed('terrain-fine.bin'));
const { buildings } = readLayer('buildings');
settleHeights({ stats: {} }, buildings);
const { segments } = readLayer('roads'), ends = [...driveEnds(buildings, segments)];
findLanes(buildings, segments, JSON.parse(readFileSync('public/data/far-lanes.json')).lanes);
const { tiles } = extruder.build({ THREE, heightAt, stats: {} }, buildings, new Map(), []);

// The shader puts the doors on walls that carry one of two numbers as their "floors": remember the corners of those.
const spot = (x, y) => `${Math.round(x * 5)},${Math.round(y * 5)}`, doored = new Set(), gated = new Set();
for (const { position: P, aFac: F } of tiles) {
  for (let i = 0; i < P.length / 3; i++) if ((F[i * 4] & 15) === PLAIN && [GARAGE_DOORS, SHED_DOOR].includes(F[i * 4 + 2])) for (const a of [-1, 0, 1]) for (const b of [-1, 0, 1]) {
    const at = spot(P[i * 3] + a * 0.2, -P[i * 3 + 2] + b * 0.2);
    doored.add(at);
    if (F[i * 4 + 2] === GARAGE_DOORS) gated.add(at);
  }
}
const sheds = ends.filter(([b]) => b.c !== 'garage');
const turned = ends.filter(([b, wall]) => { // the gate is in another wall than the one the drive runs into
  const r = orient(b.r[0], true), k = (wall + 2) % r.length;
  return b.c === 'garage' && !(gated.has(spot(r[wall], r[wall + 1])) && gated.has(spot(r[k], r[k + 1])));
});
const own = buildings.filter((b) => KINDS.has(b.c) && b.h < SMALL && !b.look && !b.mh && !b.open);
const without = own.filter(({ r: [o] }) => !o.some((v, i) => i % 2 === 0 && doored.has(spot(v / 10, o[i + 1] / 10))));
const garages = buildings.filter((b) => b.c === 'garage' || b.c === 'garages'), laneless = garages.filter((b) => !b.lane);
// The door of a shed is in the middle of its wall: how far its threshold lies over the ground there.
const rises = new Map();
for (const { position: P, aWall: W, aFac: F } of tiles) {
  for (let i = 0; i + 3 < P.length / 3; i++) {
    if ((F[i * 4] & 15) !== PLAIN || F[i * 4 + 2] !== SHED_DOOR) continue;
    const u = (k) => W[(i + k) * 4] / 50, v = (k) => W[(i + k) * 4 + 1] / 50, middle = Math.abs(W[i * 4 + 2]) / 100, at = (middle - u(0)) / (u(1) - u(0));
    if (u(3) !== u(0) || u(2) !== u(1) || !(at >= 0 && at <= 1) || Math.min(v(2), v(3)) < 1) continue;
    const [x, y, z] = [0, 1, 2].map((k) => P[i * 3 + k] + (P[i * 3 + 3 + k] - P[i * 3 + k]) * at);
    rises.set(`${x.toFixed(1)},${z.toFixed(1)}`, { x, z, rise: y - v(0) - (v(1) - v(0)) * at - heightAt(x, z), wall: Math.abs(W[i * 4 + 3]) / 50 });
  }
}
const off = [...rises.values()].filter((d) => Math.abs(d.rise) > STEP).sort((a, b) => Math.abs(b.rise) - Math.abs(a.rise));
const squat = [...rises.values()].filter((d) => d.wall < 1.75);
// Rows of garages on a slope go down it in steps. First one of ten garages on ground that falls by 1 in 10 to the east, its gates to the south; then those of the city.
const row = { c: 'garages', h: 25, r: [[0, 0, 300, 0, 300, 60, 0, 60]], lane: [0, -1] }, slope = (x) => 50 - x / 10, size = (b) => signedArea(orient(b.r[0], true));
const steps = stepRows([row], slope), hangs = (b, ground) => { // m from the ground before the middle of its gates up to its floor
  const r = orient(b.r[0], true), [e, n] = b.gates[0], i = facing(r, [e, n]), k = (i + 2) % r.length;
  return b.floor - ground((r[i] + r[k]) / 2 + e * 0.5, -((r[i + 1] + r[k + 1]) / 2 + n * 0.5));
};
const cut = stepCityRows(buildings, heightAt), cityRows = new Set(cut.flatMap((b) => b.of ?? [])), high = cut.filter((b) => b.of && hangs(b, heightAt) > 0.8);
// As the extruder builds them: the pieces it gives no gates in the wall that was measured, or another floor.
const wrong = (list, ground) => {
  const made = extruder.build({ THREE, heightAt: ground, stats: {} }, list, new Map(), []), at = new Set();
  for (const { position: P, aFac: F } of made.tiles) for (let i = 0; i < P.length / 3; i++) if ((F[i * 4] & 15) === PLAIN && F[i * 4 + 2] === GARAGE_DOORS) at.add(spot(P[i * 3], -P[i * 3 + 2]));
  const near = (x, y) => [-1, 0, 1].some((a) => [-1, 0, 1].some((c) => at.has(`${Math.round(x * 5) + a},${Math.round(y * 5) + c}`)));
  return list.filter((b, i) => {
    const r = orient(b.r[0], true), g = facing(r, b.gates[0]), k = (g + 2) % r.length;
    return !near(r[g], r[g + 1]) || !near(r[k], r[k + 1]) || Math.abs(made.walls[i * WALL] - b.floor) > 0.01;
  });
};
const badSteps = wrong(steps, slope), badCity = wrong(cut.filter((b) => b.of), heightAt);
/** m of daylight under the walls of a piece built by itself, at most; less than 0 where they reach into the ground. */
const daylight = (b, ground) => {
  const { tiles: own } = extruder.build({ THREE, heightAt: ground, stats: {} }, [b], new Map(), []), r = b.r[0].map((v) => v / 10);
  let foot = -Infinity, low = Infinity;
  for (let i = 0; i < r.length; i += 2) {
    const k = (i + 2) % r.length;
    let y = Infinity;
    for (const { position: P } of own) for (let j = 0; j < P.length; j += 3) if (Math.hypot(P[j] - r[i], -P[j + 2] - r[i + 1]) < 0.05) y = Math.min(y, P[j + 1]);
    foot = Math.max(foot, y);
    for (let j = 0; j < 20; j++) low = Math.min(low, ground(r[i] + ((r[k] - r[i]) * j) / 20, -(r[i + 1] + ((r[k + 1] - r[i + 1]) * j) / 20)));
  }
  return foot - low;
};
const inAir = cut.filter((b) => b.of && !(daylight(b, heightAt) < 0));
const checks = [
  [!inAir.length, `${inAir.length} pieces with daylight under a wall${inAir.slice(0, 9).map((b) => ` (${b.r[0][0] / 10},${-b.r[0][1] / 10})`)}`],
  [!badSteps.length && !badCity.length, `${badSteps.length} and ${badCity.length} pieces built without their gates or at another height${badCity.slice(0, 9).map((b) => ` (${b.r[0][0] / 10},${-b.r[0][1] / 10})`)}`],
  [stepRows([{ ...row, look: 'southGarage' }], slope).length === 1, 'a garage whose look has no gates stays whole'],
  [steps.length >= 5 && steps.every((b) => Math.abs(hangs(b, slope)) < 0.3) && Math.abs(steps.reduce((sum, b) => sum + size(b), 0) - size(row)) < 0.01, `a row on a slope stands in ${steps.length} pieces, each with its gates at the ground, and nothing of it is lost`],
  [stepRows([row], () => 50)[0] === row, 'on level ground it stays as it is'],
  [cityRows.size >= 25 && high.length <= DUG_IN, `${cityRows.size} rows of the city in steps, ${high.length} pieces with gates more than 0.8 m above the ground (at most ${DUG_IN})`],
  [buildings.every((b, i) => (cut[i].of ?? cut[i]) === b), 'and every house keeps its place in the list'],
  [rises.size > 5000 && off.length <= OFF * rises.size, `${off.length} of ${rises.size} shed doors more than ${STEP} m above or below the ground (at most ${Math.floor(OFF * rises.size)})`],
  [squat.length <= SQUAT * rises.size, `${squat.length} of them in a wall lower than a door (at most ${Math.floor(SQUAT * rises.size)})`],
  [own.length > 3000 && !without.length, `${without.length} of ${own.length} garages, sheds and service buildings without a door (none allowed)`],
  [!sheds.length, `${sheds.length} small buildings at the end of a drive that are no garages (none allowed: run pipeline/drive_garages.mjs)`],
  [ends.length > 100 && turned.length <= TURNED * ends.length, `${turned.length} of ${ends.length} garages with a drive have their gate on another side (at most ${Math.floor(TURNED * ends.length)})${turned.slice(0, 9).map(([{ r: [o] }]) => ` (${o[0] / 10},${-o[1] / 10})`).join('')}`],
  [laneless.length <= LANELESS * garages.length, `${laneless.length} of ${garages.length} garages without a lane to look at (at most ${Math.floor(LANELESS * garages.length)})`],
];
for (const [ok, what] of checks) console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}`);
for (const { c, h, r: [o] } of without.slice(0, 12)) console.log(`     (${Math.round(o[0] / 10)},${Math.round(-o[1] / 10)}) ${c}, ${h / 10} m`);
for (const { x, z, rise } of off.slice(0, 12)) console.log(`     (${Math.round(x)},${Math.round(z)}) ${rise.toFixed(2)} m`);
for (const b of high.slice(0, 12)) console.log(`     (${b.of.r[0][0] / 10},${-b.of.r[0][1] / 10}) ${hangs(b, heightAt).toFixed(2)} m`);
process.exit(checks.every(([ok]) => ok) ? 0 : 1);
