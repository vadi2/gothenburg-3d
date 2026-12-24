// Road bridges on land run straight from bank to bank, where the ground is as high as they are, instead of following the valley below.
// Works out heights the way the build does (src/bridges/raised.js, plan.js). Needs no browser.
import { readFileSync } from 'node:fs';
import { findRaised } from '../src/bridges/raised.js';
import { openPlan, packPlan } from '../src/bridges/plan.js';
import { buildShore } from '../src/bridges/shore.js';
import { terrainField } from '../src/core/terrain-mesh.js';
import { inflate } from '../src/core/unpack.js';
import { readLayer } from './lib/sense.mjs';

let failed = 0;
const check = (name, ok, detail) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name} (${detail})`); if (!ok) failed++; };

// ---------- A made-up valley, 200 m wide and 10 m deep, with a road across it at x = 50 that lies `floor` high.
function valley(bridges, floor = 0) {
  const road = (p, more) => ({ t: 'road', c: 'primary', p: p.map((v) => v * 10), ...more });
  const segments = [road([-200, 0, 0, 0]), ...bridges.map((p) => road(p, { br: 1, lv: 1 })), road([200, 0, 400, 0]), road([50, -100, 50, 100])];
  const boxes = segments.flatMap(({ p }) => {
    const x = p.filter((_, i) => i % 2 === 0).map((v) => v / 10), z = p.filter((_, i) => i % 2).map((v) => -v / 10);
    return [Math.min(...x), Math.min(...z), Math.max(...x), Math.max(...z)];
  });
  const ground = (x) => (x <= 0 || x >= 200 ? 10 : floor);
  const { decks } = findRaised({ segments, boxes, ground, owned: new Set(), fixed: new Map(), bridges: [], viaducts: new Set(), carryOn() {} });
  return decks.flatMap((d) => d.pts).filter((p) => p.x >= 0 && p.x <= 200);
}
for (const [name, bridges] of [['in one piece', [[0, 0, 200, 0]]], ['in two pieces that meet in the air', [[0, 0, 100, 0], [100, 0, 200, 0]]]]) {
  const y = valley(bridges).map((p) => p.y);
  check(`level across a valley, ${name}`, y.length > 10 && y.every((v) => Math.abs(v - 10) < 0.1), `${y.length} places, ${Math.min(...y).toFixed(1)} to ${Math.max(...y).toFixed(1)} m, banks at 10 m`);
}
const over = valley([[0, 0, 200, 0]], 7).filter((p) => Math.abs(p.x - 50) < 4).map((p) => p.y - 7);
check('raised where the line from bank to bank is too low over a road', over.length > 0 && Math.min(...over) > 4.4, `${Math.min(...over).toFixed(1)} m of room`);

// ---------- The city.
const data = new URL('../public/data/', import.meta.url);
const packed = (name) => { const b = readFileSync(new URL(name, data)); return inflate(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };
const { heightAt } = terrainField(JSON.parse(readFileSync(new URL('terrain.json', data))), await packed('terrain.bin'), await packed('terrain-fine.bin'));
const { segments } = readLayer('roads'), shore = buildShore(readLayer('water').water, JSON.parse(readFileSync(new URL('meta.json', data))).extent_m, heightAt);
const { decks } = openPlan(packPlan({ segments, shore, ground: heightAt }), segments);
/** Height of the road deck of class c nearest to (x, z), within 6 m. */
const deckAt = (c, x, z) => {
  let best = 6, y = null;
  for (const d of decks) if (d.s.c === c) for (const p of d.pts) { const l = Math.hypot(p.x - x, p.z - z); if (l < best) { best = l; y = p.y; } }
  return y;
};
for (const [x, z] of [[1891, 1828], [1937, 1925]]) {
  const y = deckAt('motorway', x, z);
  check(`the ramp south of Örgrytemotet is up on its bridge at (${x}, ${z})`, y !== null && y > 8.5, y === null ? 'no deck' : `${y.toFixed(1)} m, the ground ${heightAt(x, z).toFixed(1)} m`);
}
{
  const y = deckAt('service', 201, -396);
  check('no lane 1.5 m above the streets where there is no room for a bridge, at Hisingsbron', y === null || y - heightAt(201, -396) > 4.4, y === null ? 'no deck' : `${y.toFixed(1)} m`);
}
if (failed) process.exit(1);
