// Long roofs have chimneys all along, and landshövdingehus their walls against fire. Without a browser, in a few seconds.
// Usage: node tests/roof-tops.mjs
// run-all: 8 s
import { classify, settleHeights } from '../src/buildings/classify.js';
import { hipBelow, hipRoof, ridgesOf } from '../src/buildings/hip-roof.js';
import { orient, signedArea } from '../src/buildings/shapes.js';
import { LANDSHOVDING } from '../src/buildings/styles.js';
import { LOOKS } from '../src/buildings/suburbs.js';
import { readLayer } from './lib/sense.mjs';

// That there must be at least: 27,398 on 26 December, and other houses change them a little. With at most four or seven to a house, however long, there were 20,657.
const CHIMNEYS = 25000;
const FIRE_WALLS = 0.3; // to a landshövdingehus whose roof nobody drew by hand: 0.44 on 26 December. Not how many in all: fewer and fewer houses are left to the rule

globalThis.location ??= { search: '', href: 'http://localhost/' };
const THREE = await import('three'), { extruder } = await import('../src/buildings/extrude.js');
let bad = 0;
const check = (ok, text) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${text}`); if (!ok) bad++; };

// Where the ridges run, on plans whose roof one knows. Anticlockwise, yards clockwise, metres.
const SHAPES = {
  'a long house': [[[0, 0, 40, 0, 40, 10, 0, 10]], 30],
  'one that is 40 cm wider at one end': [[[0, 0, 40, 0, 40, 10.4, 0, 10]], 30],
  'a corner': [[[0, 0, 40, 0, 40, 10, 10, 10, 10, 40, 0, 40]], 60],
  'a block round its yard': [[[0, 0, 50, 0, 50, 50, 0, 50], [10, 10, 10, 40, 40, 40, 40, 10]], 160],
  'a square': [[[0, 0, 12, 0, 12, 12, 0, 12]], 1],
};
for (const [name, [rings, want]] of Object.entries(SHAPES)) {
  const hip = Object.assign(hipRoof(rings), { slope: 0.8 }), ridges = ridgesOf(hip);
  const long = ridges.reduce((sum, [x, y, u, v]) => sum + Math.hypot(u - x, v - y), 0);
  const wrong = ridges.filter(([x, y, u, v, d, e]) => { const there = hipBelow(hip, (x + u) / 2 + 1e-4, (y + v) / 2 + 2e-4); return there === null || Math.abs(there - (d + e) / 2) > 0.01; });
  check(Math.abs(long - want) < 1.5 && !wrong.length, `${name}: ${long.toFixed(1)} m of ridge (${want}), at the height of the roof`);
}

const { buildings } = readLayer('buildings');
settleHeights({ stats: {} }, buildings);
const build = (list) => extruder.build({ THREE, heightAt: () => 0, stats: {} }, list, new Map(), []).stats;
const all = build(buildings);
check(all.chimneys >= CHIMNEYS, `${all.chimneys} chimneys (at least ${CHIMNEYS})`);
const byRule = buildings.filter((b) => {
  const rings = b.r.map((o, i) => orient(o, i === 0)), area = rings.reduce((a, o) => a + signedArea(o), 0);
  return !b.mh && !b.tops && LOOKS[b.look]?.stack !== 0 && classify(b, b.h / 10, area, Math.hypot(rings[0][0], rings[0][1])) === LANDSHOVDING;
});
const each = build(byRule).fireWalls / byRule.length;
check(byRule.length > 100 && each >= FIRE_WALLS, `${each.toFixed(2)} walls against fire to each of ${byRule.length} landshövdingehus (at least ${FIRE_WALLS})`);
const fresh = buildings.filter((b) => LOOKS[b.look]?.fresh), few = build(fresh).chimneys;
check(fresh.length > 100 && !few, `${few} chimneys on ${fresh.length} houses of after 2000 (none)`);
process.exit(bad ? 1 : 0);
