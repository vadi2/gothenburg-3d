// Outdoor stairs (src/core/stair-steps.js): no step higher than a leg lifts, none too short for a foot, nothing far below or above
// the ground, no gaps, landings at corners, none on a street. First on hills made for it, then every stair of the city.
// Needs no browser. Usage: node tests/stairs.mjs
import { readFileSync } from 'node:fs';
import * as THREE from 'three';
import stairsFeature from '../src/features/stairs.js';
import { flightsOf, levelsOf, offTheStreet, wayOf } from '../src/core/stair-steps.js';
import { terrainField } from '../src/core/terrain-mesh.js';
import { inflate } from '../src/core/unpack.js';
import { roadWidth } from '../src/core/road-width.js';
import { flatToXZArray, distSqToSegment } from '../src/core/geo.js';
import { KVARNBERGET, kvarnbergetParts } from '../src/landmarks/kvarnberget-stair-plan.js';
import { createRoadIndex } from '../src/core/road-index.js';
import { readLayer } from './lib/sense.mjs';

let failed = 0;
const check = (ok, what) => { if (!ok) failed++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}`); };
const HALF = 1;

/** The worst of a stair: gap between levels, rise, shortest tread but the last ones, ground above the middle and the edges, lead over the ground, first and last step. */
function measure(way, half, ground, levels) {
  if (!levels.length) return { gap: NaN, rise: NaN, tread: NaN, bury: NaN, side: NaN, lead: NaN, end: NaN }; // no check holds
  const w = { gap: Math.abs(levels[0].s0) + Math.abs(levels.at(-1).s1 - way.length), rise: 0, tread: Infinity, bury: 0, side: 0, lead: 0, end: 0 };
  levels.forEach((l, i) => {
    if (i) { w.gap = Math.max(w.gap, Math.abs(l.s0 - levels[i - 1].s1)); w.rise = Math.max(w.rise, Math.abs(l.y - levels[i - 1].y)); }
    if (i && i < levels.length - 1) w.tread = Math.min(w.tread, l.s1 - l.s0);
    for (let s = l.s0; s <= l.s1; s += 0.05) {
      const [x, z, nx, nz] = way.at(s), h = ground(x, z);
      w.bury = Math.max(w.bury, h - l.y); w.lead = Math.max(w.lead, l.y - h);
      for (const o of [-half, half]) w.side = Math.max(w.side, ground(x + nx * o, z + nz * o) - l.y);
    }
  });
  w.end = Math.max(Math.abs(levels[0].y - ground(...way.at(0))), Math.abs(levels.at(-1).y - ground(...way.at(way.length))));
  return w;
}

for (const [name, slope] of Object.entries({ 'gentle hill': 0.12, hill: 0.3, 'steep hill': 0.5 })) for (const [sort, line] of [['straight', [0, 0, 30, 0]], ['with a corner', [0, 0, 15, 0, 25, 8]], ['down', [30, 0, 0, 0]], ['down round a corner', [25, 8, 15, 0, 0, 0]]]) {
  const way = wayOf(line), ground = (x) => slope * x, levels = levelsOf(way, HALF, ground), w = measure(way, HALF, ground, levels);
  check(w.gap < 1e-6, `${name}, ${sort}: steps from one end to the other`);
  check(levels.length > 6 && w.rise < 0.32, `${name}, ${sort}: no step too high (${w.rise.toFixed(2)} m)`);
  check(w.tread > 0.2, `${name}, ${sort}: no tread too short`);
  check(w.bury < 0.08, `${name}, ${sort}: no tread in the ground`);
  check(w.lead < 1.3, `${name}, ${sort}: never far above the ground (${w.lead.toFixed(2)} m)`);
}
check(levelsOf(wayOf([0, 0, 8, 0]), HALF, () => 3).length === 1, 'flat ground: no steps');
check(levelsOf(wayOf([0, 0, 20, 0]), HALF, (x) => (x < 10 ? 0 : 4)).length === 0, 'a rock face: no stair');
{
  const flights = (ground, length = 20) => flightsOf(wayOf([0, 0, length, 0]), HALF, ground), hill = (x) => 0.3 * x, ledge = (x) => hill(x) + (x < 10 ? 0 : 4);
  const parts = flights(ledge), laid = parts.reduce((m, f) => m + f.way.length, 0);
  check(flights(hill).length === 1 && flights(hill)[0].way.length === 20, 'a hill: one flight');
  check(parts.length === 2 && laid > 16, `a hill with a ledge of rock across it: a flight on either side (${parts.map((f) => f.way.length.toFixed(1)).join(' and ')} m)`);
  check(parts.every(({ way, levels }) => { const [x] = way.at(0), w = measure(way, HALF, ledge, levels); return x >= 0 && w.rise < 0.32 && w.end < 0.45 && w.bury < 0.15; }), 'a hill with a ledge: both flights lie on the ground');
  check(flights(() => 3).length === 0, 'flat ground: no flights');
  check(flights((x) => 0.2 * x, 1.6).length === 1, 'a few steps up a slope: one flight');
  check(flights((x, z) => 0.2 * x + 0.2 * z, 1.6).length === 0, 'a few steps where the ground falls away beside them: none, they would stand there like a plinth');
  check(flights((x, z) => 0.2 * x + 0.2 * z).length === 1, 'many steps on the same ground: one flight');
}
{
  const way = wayOf([0, 0, 20, 0]), tent = (x) => 0.4 * Math.min(x, 20 - x);
  for (const [name, ground, top] of [['over a hill', tent, 1], ['through a dip', (x) => -tent(x), -1]]) {
    const levels = levelsOf(way, HALF, ground), w = measure(way, HALF, ground, levels), turns = levels.slice(1, -1).filter((l, i) => (l.y - levels[i].y) * (levels[i + 2].y - l.y) < 0);
    check(w.rise < 0.32 && w.lead < 0.6 && turns.length === 1 && Math.abs((turns[0].s0 + turns[0].s1) / 2 - 10) < 1 && Math.sign(turns[0].y) === top, `${name}: turns once, in the middle`);
  }
}
{
  const ground = (x, z) => 0.3 * x + 0.3 * z, way = wayOf([0, 0, 20, 0]), w = measure(way, HALF, ground, levelsOf(way, HALF, ground));
  check(w.end < 0.3 && w.side < 0.3 && w.bury < 0.05, `across a slope: level with the path at the ends (${w.end.toFixed(2)} m), hardly in the ground at the side (${w.side.toFixed(2)} m)`);
}
{
  const levels = levelsOf(wayOf([0, 0, 10, 0, 10, 10]), HALF, (x, z) => 0.3 * (x + z)), at = levels.find((l) => l.s1 > 10);
  check(at.s0 <= 9 && at.s1 >= 11, `at a corner: a landing as long as the stair is wide (${at.s0.toFixed(1)} to ${at.s1.toFixed(1)} m, corner at 10)`);
}
{
  const way = wayOf([0, 0, 10, 0, 10, 10]), [, , nx, nz] = way.at(10);
  check(Math.abs(nx + 1) < 1e-6 && Math.abs(nz - 1) < 1e-6, 'at a corner: the edges meet in a mitre');
  check(way.near(5, 0.5).join() === '5,0.5' && way.near(-0.1, 0)[1] === Infinity && way.near(10, 10.9)[1] === Infinity && way.near(10.2, -0.2)[1] < 0.3, 'a stair stops at its ends, not at its corners');
}
{
  const street = { cls: 'residential', width: 6, drawn: [[0, -20, 0, 20]] }, ctx = (...segs) => ({ nearestRoad: (x, z, r, visit) => segs.forEach(visit) }), short = (parts) => parts.map((p) => [...p].map((v) => v.toFixed(1)).join()).join(' ');
  const line = [-10, 0, 10, 0], across = offTheStreet(ctx(street), line, HALF);
  check(short(across) === '-10.0,0.0,-3.5,0.0 3.5,0.0,10.0,0.0', `a street in the middle: a stair on either side (${short(across)})`);
  check(short(offTheStreet(ctx(street), [0, 0, 10, 0], HALF)) === '3.5,0.0,10.0,0.0', 'a street at the end: the stair begins at its kerb');
  const dead = { ...street, drawn: [[-20, 0, 0, 0]] }, onward = { ...street, drawn: [[0, 0, 0, 20]] };
  check(short(offTheStreet(ctx(dead), [0, 0, 10, 0], HALF)) === '0.0,0.0,10.0,0.0', 'a street that ends at the stair: no gap between them');
  check(short(offTheStreet(ctx(dead, onward), [0, 0, 10, 0], HALF)) === '3.5,0.0,10.0,0.0', 'a street that turns there: the stair begins at its kerb');
  const [[from]] = offTheStreet(ctx({ ...dead, drawn: [[-20, -5, 0, 0]] }, { ...street, drawn: [[10, 3.8, 20, 3.8]] }), [0, 0, 20, 0], HALF);
  check(from > 0.1 && from < 0.6, `a street that ends there at an angle, another along the far end: the edges stay clear of the first (from ${from.toFixed(2)} m)`);
  const [[x]] = offTheStreet(ctx(street), [0, 0, 10, 10], HALF);
  check(x > 3.7 && x < 4, `a street at an angle: the edges stay clear of it too (from ${x.toFixed(2)} m)`);
  check(short(offTheStreet(ctx(street), [3.5, -8, 3.5, 8], HALF)) === '3.5,-8.0,3.5,8.0', 'close along a street: the stair stays');
  check(short(offTheStreet(ctx(street), [3.5, -1, 3.5, 1], HALF)) === '3.5,-1.0,3.5,1.0', 'a short one beside a street: it stays too');
  check(offTheStreet(ctx({ ...street, drawn: [[0, -0.1, 0, 0.1]] }), [3.95, -20, 3.95, 20], HALF).length === 1, 'an edge that grazes a street half way: no hole');
  check(offTheStreet(ctx(street), [-2, 0, 2, 0], HALF).length === 0, 'all on the street: no stair');
  check(offTheStreet(ctx({ ...street, cls: 'footway' }, { ...street, bridge: true }), line, HALF)[0] === line, 'footways and bridges: the line as it is');
  check(offTheStreet(ctx(), [0, 0, 10, 0, 0, 1], HALF).length === 2, 'a hairpin: two stairs');
}

// The feature itself, with one stair up a hill: how high one stands on it, and that a landmark keeps its own steps.
for (const [name, raised, solid] of [['alone', 0, false], ['where a landmark raised the ground', 0.3, false], ['through the steps of a landmark', 0, true]]) {
  const slope = (x) => 0.4 * x, landmark = (x) => x > 4 && x < 8;
  let tick;
  const ctx = {
    THREE, scene: new THREE.Scene(), camera: new THREE.Object3D(), quality: 'standard', stats: {}, materials: { use: () => ({ uniforms: {}, glsl: '' }) },
    bareAt: slope, heightAt: (x) => slope(x) + (landmark(x) ? raised : 0), blockedAt: (x) => (solid && landmark(x) ? { kind: 'landmark' } : null),
    addCollider() {}, onUpdate(fn) { tick = fn; }, spare(step) { while (!step()); }, nearestRoad(x, z, r, visit) { visit({ cls: 'steps', width: 2, drawn: [Float64Array.of(0, 0, 12, 0)] }); },
  };
  await stairsFeature.init(ctx);
  tick();
  if (raised || solid) check(ctx.stats.stairs === 0 && ctx.stairAt(2, 0) === 0, `a stair ${name}: not built`);
  else check(ctx.stats.stairs === 1 && [0.5, 6, 11.5].every((x) => ctx.stairAt(x, 0) > 0.05 && ctx.stairAt(x, 0) < 0.7) && [[-0.5, 0], [12.5, 0], [6, 1.2]].every((p) => ctx.stairAt(...p) === 0 && ctx.stairAt(...p, true) === 0), `a stair ${name}: one stands on it, and on the ground just beside it`);
}

// The city: its own hills, streets and stairs.
const data = new URL('../public/data/', import.meta.url), bin = (n) => { const b = readFileSync(new URL(n, data)); return inflate(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };
const hill = terrainField(JSON.parse(readFileSync(new URL('terrain.json', data))), await bin('terrain.bin'), await bin('terrain-fine.bin'));
const roads = createRoadIndex(), stairs = [], cycleways = [], ground = (x, z) => hill.heightAt(x, z) + 0.13;
for (const s of readLayer('roads').segments) {
  if (s.t !== 'road' || s.tu) continue;
  const xz = flatToXZArray(s.p).slice(), seg = { xz, cls: s.c, bridge: !!s.br, width: roadWidth(s), level: s.lv || 0, drawn: [xz] };
  roads.add(seg);
  if (s.c === 'cycleway') cycleways.push(seg);
  if (s.c === 'steps' && !s.br && !(s.lv < 0)) stairs.push(seg);
}
const ctx = { nearestRoad: (...a) => roads.nearest(...a) }, PATHS = new Set(['footway', 'path', 'pedestrian', 'steps', 'bridleway', 'track']);
const onAsphalt = (x, z) => {
  let on = false;
  roads.nearest(x, z, 15, (s) => { if (!PATHS.has(s.cls) && !s.bridge && !s.level) for (let k = 0, n = s.xz.length; k + 3 < n; k += 2) {
    const [ax, az, bx, bz] = s.xz.slice(k, k + 4), along = (x - ax) * (bx - ax) + (z - az) * (bz - az);
    if ((!k && along <= 0) || (k + 4 === n && along >= (bx - ax) ** 2 + (bz - az) ** 2)) continue; // a street is drawn with straight ends: nothing of it lies past them
    if (distSqToSegment(x, z, ax, az, bx, bz) < (s.width / 2) ** 2) on = true;
  } return false; });
  return on;
};
// The stair up Kvarnberget stands on walls: its steps come from its plan, not from the rock (pipeline/kvarnberget.py makes the ground).
const { foot, corner, top } = KVARNBERGET, kvarnberget = stairs.find((s) => Math.hypot(s.xz[0] - foot[0], s.xz[1] - foot[1]) < 0.1);
check(kvarnberget?.width === 2 * KVARNBERGET.half && Math.hypot(kvarnberget.xz.at(-2) - top[0], kvarnberget.xz.at(-1) - top[1]) < 0.1, 'Kvarnberget: the map has the stair as it is built');
{
  const [platform, lower, upper] = kvarnbergetParts().map((p) => ({ ...p, way: wayOf(p.line) })), y = platform.levels[0].y;
  let bury = -1, wall = 0;
  for (const { way, half, levels } of [platform, lower, upper]) for (const l of levels) for (let s = l.s0; s <= l.s1; s += 0.1) {
    const [x, z, nx, nz] = way.at(Math.min(s, way.length));
    for (const o of [-half, 0, half]) { const h = ground(x + nx * o, z + nz * o); bury = Math.max(bury, h - l.y); wall = Math.max(wall, l.y - h); }
  }
  check(bury < 0.1, `Kvarnberget: no rock through the steps (${bury.toFixed(2)} m)`);
  check(wall > 4 && wall < 6, `Kvarnberget: walls about 5 m high, as in the scan of 2022 (${wall.toFixed(1)} m)`);
  for (const [name, { way, levels }, join] of [['lower', lower, y - lower.levels.at(-1).y], ['upper', upper, upper.levels[1].y - y]]) {
    const w = measure(way, KVARNBERGET.half, ground, levels);
    check(w.gap < 1e-6 && w.rise < 0.2 && w.tread > 0.28 && join > 0 && join < 0.2, `Kvarnberget: the ${name} flight has even steps up to the platform or from it (${w.rise.toFixed(2)} m high, ${w.tread.toFixed(2)} m deep, ${join.toFixed(2)} m)`);
  }
  const step = [lower.levels[0].y - ground(...foot), upper.levels.at(-1).y - ground(...top)];
  check(step.every((d) => Math.abs(d) < 0.2), `Kvarnberget: both ends level with the ground (${step.map((d) => d.toFixed(2)).join(' and ')} m)`);
  check([[-224, -259.5], [-242.6, -248.2], [-262.4, -232.3]].every(([x, z]) => Math.abs(ground(x, z) - 4.4) < 0.6), 'Sankt Eriksgatan lies on its bank above the low land');
  check([[-199, -265.5], [-201.4, -270.4], [-206, -270.2]].every(([x, z]) => Math.abs(ground(x, z) - 4.65) < 0.25), 'and its first metres go over no rim of the pit');
  const path = cycleways.find((q) => Math.hypot(q.xz[0] + 318.9, q.xz[1] + 111.8) < 0.1), way = wayOf(path.xz);
  let tilt = 0, metres = 0, steep = 0;
  for (let s = 0; s < way.length; s++) { const [x, z, nx, nz] = way.at(s), t = Math.abs(ground(x + nx * 1.5, z + nz * 1.5) - ground(x - nx * 1.5, z - nz * 1.5)) / 3; tilt = Math.max(tilt, t); if (t > 0.12) metres++; if (s) steep = Math.max(steep, Math.abs(ground(x, z) - ground(...way.at(s - 1)))); }
  check(metres < 5, `the cycle path on that bank lies level from side to side (${metres} m tilt more than 12%, ${(tilt * 100).toFixed(0)}% at most)`);
  check(steep < 0.12, `and goes up and down it gently (${(steep * 100).toFixed(0)}% at most)`);
}
check(!flightsOf(wayOf([-378.2, 1246, -379.7, 1246.9]), 1.02, ground).length, 'by Hagge Geigerts Trappor: no box of stone on the slabs');
const MOST = { rise: 0.32, bury: 0.18, side: 0.63, lead: 1.53, end: 0.45 }; // m
let built = 0, laid = 0;
const lost = [];
const wrong = { gap: [], rise: [], tread: [], bury: [], side: [], lead: [], end: [], street: [], beyond: [] };
for (const seg of stairs) if (seg !== kvarnberget) for (const line of offTheStreet(ctx, seg.xz, seg.width / 2)) {
  const way = wayOf(line), half = seg.width / 2 + 0.02;
  if (way.length < 0.8) continue;
  const flights = flightsOf(way, half, ground);
  if (flights.length) built++;
  laid += flights.reduce((m, f) => m + f.way.length, 0);
  if (way.length > 25 && !flights.length && !levelsOf(way, half, ground).length) lost.push(`${line[0].toFixed(0)},${line[1].toFixed(0)}`);
  for (const { way, levels } of flights) {
    const w = measure(way, half, ground, levels), at = `${line[0].toFixed(1)},${line[1].toFixed(1)}`;
    if (w.gap > 1e-6) wrong.gap.push(at);
    for (const k in MOST) if (w[k] > MOST[k]) wrong[k].push(`${at} (${w[k].toFixed(2)})`);
    if (w.tread < 0.19) wrong.tread.push(`${at} (${w.tread.toFixed(2)})`);
    for (let s = 0.3; s < way.length - 0.3; s += 0.25) if (onAsphalt(...way.at(s))) { wrong.street.push(at); break; }
    for (const [s, to] of [[0, -0.5], [way.length, 0.5]]) { const [x, z, nx, nz] = way.at(s), off = way.near(x + nz * to, z - nx * to)[1]; if (off <= half && way.length > 3 && !way.corners.length) wrong.beyond.push(at); }
  }
}
check(built > 1160, `the city: ${built} stairs`);
check(laid > 14900, `the city: ${laid.toFixed(0)} m of them`);
check(lost.length < 6, `the city: hardly a long stair left out for one bad spot${lost.length ? `: ${lost.join(' ')}` : ''}`);
const SAY = { gap: 'gaps', rise: 'steps too high', tread: 'treads too short for a foot', bury: 'treads in the ground', side: 'edges deep in the ground', lead: 'treads far above the ground', end: 'ends out of reach', street: 'stairs on a street', beyond: 'stairs that go on past their ends' };
for (const k in wrong) check(!wrong[k].length, `the city: no ${SAY[k]}${wrong[k].length ? `, but ${wrong[k].length}: ${wrong[k].slice(0, 5).join(' ')}` : ''}`);
process.exit(failed ? 1 : 0);
