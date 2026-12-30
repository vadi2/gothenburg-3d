// The red-roofed houses by the river at Eriksberg, the blue one, the slabs behind them and the brick curve: each ridge lies over its own house, the heads of the stairs stand
// just out of the slope, the house of three outlines has one roof, and no piece hangs over an edge. No browser or build needed: node tests/eriksberg-row.mjs
import { readFileSync } from 'node:fs';
import { foldedRoof, roofAt } from '../src/buildings/roofs.js';
import { LOOKS, settle } from '../src/buildings/districts/eriksberg.js';
import { LOOKS as DOCK_LOOKS, settle as settleDocks } from '../src/buildings/districts/eriksberg-docks.js';
import { pointInRing } from '../src/core/geo.js';
import { readLayer } from './lib/sense.mjs';

let failed = 0;
const check = (name, ok, detail) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name} (${detail})`); if (!ok) failed++; };
const { buildings } = readLayer('buildings');
settle(buildings);
settleDocks(buildings);
const looks = { ...LOOKS, ...DOCK_LOOKS };
const metres = (b) => b.r[0].map((v) => v / 10);
const points = (flat) => Array.from({ length: flat.length / 2 }, (_, i) => [flat[2 * i], flat[2 * i + 1]]);
const middle = (list) => [0, 1].map((o) => list.reduce((a, p) => a + p[o] / list.length, 0));
/** The one house with a look; its name may go on with the place, where solar panels lie on it. */
const house = (look) => {
  const found = buildings.filter((b) => b.look === look || b.look?.startsWith(`${look} `));
  if (found.length !== 1) check(`${look}: one house`, false, found.length);
  return found[0];
};

const EAVES = 0.7; // roof-works.js counts from this far under the edge
const roofs = new Map();
for (const look of ['riverRedWest', 'riverRedLong', 'riverRedEast', 'riverRedNorthEast', 'riverRedNorthWest', 'riverRedSouth', 'riverRedSouthMiddle', 'riverRedSouthEnd', 'riverBlue']) {
  const b = house(look), { fold, works = [] } = looks[b.look], planes = foldedRoof(metres(b), fold);
  roofs.set(look, (x, y) => b.h / 10 + roofAt(planes, x, y));
  const corners = points(metres(b)).map(([x, y]) => roofAt(planes, x, y)), top = fold[0][2];
  check(`${look}: a low roof down to the eaves`, Math.min(...corners) > -0.01 && Math.min(...corners) < 0.3 && Math.max(...corners) < top + 0.1, `corners ${corners.map((c) => c.toFixed(1)).join(' ')} m over them`);
  const out = works.map(({ at, walls }) => { const [x, z] = middle(points(at)); return [walls - EAVES - roofAt(planes, x, -z), pointInRing(x, -z, metres(b))]; });
  if (look !== 'riverRedSouthEnd') check(`${look}: it has heads`, works.length >= 2 && works.every(({ at }) => at.length === 8), `${works.length} pieces of four corners`); // roof-works.js draws four
  check(`${look}: the heads stand out of the roof`, out.every(([up, inside]) => inside && up > 0.35 && up < 0.7), `${out.map(([up]) => up.toFixed(2)).join(' ')} m`);
}

// Corners that two of the outlines share, east and north.
const JOINTS = [['riverRedSouth', 'riverRedSouthMiddle', [[-3182.6, -851.4], [-3191.2, -845]]], ['riverRedSouthMiddle', 'riverRedSouthEnd', [[-3186.8, -857.6], [-3194.8, -851.2]]]];
for (const [a, b, corners] of JOINTS) {
  const steps = corners.map(([x, y]) => Math.abs(roofs.get(a)(x, y) - roofs.get(b)(x, y)));
  check(`${a} and ${b}: one roof`, Math.max(...steps) < 0.15, `steps of ${steps.map((s) => s.toFixed(2)).join(' and ')} m`);
}

for (const [look, pieces] of [['slabWest', 6], ['slabEast', 5], ['redLong', 4]]) {
  const b = house(look), { works, tower } = looks[b.look], ring = metres(b);
  const out = [...works.flatMap(({ at }) => points(at).map(([x, z]) => [x, -z])), ...(tower ? points(tower.ring) : [])].filter(([x, y]) => !pointInRing(x, y, ring));
  check(`${look}: ${pieces} pieces, all on the roof`, works.length === pieces && !out.length, `${works.length}, outside: ${out.map((p) => p.map((v) => v.toFixed(1))).join(' | ') || 'none'}`);
}
const wing = house('slabEastWing'), slab = house('slabEast');
check('the wing is a floor lower than its slab', slab.h - wing.h > 25 && slab.h - wing.h < 35, `${wing.h / 10} and ${slab.h / 10} m`);
const counted = JSON.parse(readFileSync(`${process.env.PIPELINE ?? 'pipeline'}/storeys.json`, 'utf8'));
const floorsOf = (b) => { const [x, y] = [0, 1].map((o) => { const all = b.r[0].filter((_, i) => i % 2 === o); return (Math.min(...all) + Math.max(...all)) / 2; }); return Math.abs(counted.find(([a, c]) => Math.abs(a - x) + Math.abs(c - y) <= 10)?.[2] ?? 0); };
check('floors of slab and wing', floorsOf(slab) === 4 && floorsOf(wing) === 3, `${floorsOf(slab)} and ${floorsOf(wing)}`);
for (const look of ['riverRedLink', 'slabEastWing']) check(`${look}: its own roof, not the shade in the photo`, buildings.filter((b) => b.look === look).every((b) => b.rc === undefined), look);
process.exit(failed ? 1 : 0);
