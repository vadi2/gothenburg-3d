// The red-roofed houses by the river at Eriksberg, the blue one, the slabs behind them and the brick curve: each ridge lies over its own house, the heads of the stairs stand
// just out of the slope, the house of three outlines has one roof, and no piece hangs over an edge. No browser or build needed: node tests/eriksberg-row.mjs
import { readFileSync } from 'node:fs';
import { colourRoofs } from '../src/buildings/roof-colours.js';
import { foldedRoof, PARAPET, roofAt } from '../src/buildings/roofs.js';
import { LOOKS, settle } from '../src/buildings/districts/eriksberg.js';
import { LOOKS as DOCK_LOOKS, settle as settleDocks } from '../src/buildings/districts/eriksberg-docks.js';
import { RED_ROOFS } from '../src/buildings/districts/eriksberg-row.js';
import { boxMiddle } from '../src/buildings/districts/settle.js';
import { pointInRing } from '../src/core/geo.js';
import { terrainField } from '../src/core/terrain-mesh.js';
import { inflate } from '../src/core/unpack.js';
import { readLayer } from './lib/sense.mjs';

globalThis.location ??= { search: '', href: 'http://localhost/' };
const THREE = await import('three'), { extruder } = await import('../src/buildings/extrude.js');
const packed = (name) => { const b = readFileSync(`public/data/${name}`); return inflate(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };
const { heightAt } = terrainField(JSON.parse(readFileSync('public/data/terrain.json')), await packed('terrain.bin'), await packed('terrain-fine.bin'));

let failed = 0;
const check = (name, ok, detail) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name} (${detail})`); if (!ok) failed++; };
const { buildings } = readLayer('buildings');
colourRoofs(buildings, readLayer('roofs')); // before the looks, as in the game
const shaded = buildings.filter((b) => b.rc !== undefined).length;
settle(buildings);
settleDocks(buildings);
const looks = { ...LOOKS, ...DOCK_LOOKS };
const metres = (b) => b.r[0].map((v) => v / 10);
const points = (flat) => Array.from({ length: flat.length / 2 }, (_, i) => [flat[2 * i], flat[2 * i + 1]]);
const middle = (list) => [0, 1].map((o) => list.reduce((a, p) => a + p[o] / list.length, 0));
/** Points every quarter of a metre in a strip of panels, [x, z, x, z, width]. */
const stripPoints = ([x0, z0, x1, z1, wide]) => {
  const long = Math.hypot(x1 - x0, z1 - z0), [ux, uz] = [(x1 - x0) / long, (z1 - z0) / long], out = [];
  for (let u = 0; u <= long; u += 0.25) for (let v = -wide / 2; v <= wide / 2; v += 0.25) out.push([x0 + ux * u - uz * v, z0 + uz * u + ux * v]);
  return out;
};
/** The one house with a look; its name may go on with the place, where solar panels lie on it. */
const house = (look) => {
  const found = buildings.filter((b) => b.look === look || b.look?.startsWith(`${look} `));
  if (found.length !== 1) check(`${look}: one house`, false, found.length);
  return found[0];
};

// How high each house stands: `top`, its eaves over the sea, is set as it is built on the real ground.
extruder.build({ THREE, heightAt, stats: {} }, buildings.filter(({ r: [q] }) => q[0] > -33200 && q[0] < -31000 && q[1] > -9200 && q[1] < -7000), new Map(), []);
const roofs = new Map();
for (const look of [...Object.keys(RED_ROOFS), 'riverBlue']) {
  const b = house(look), { fold, works } = looks[b.look], planes = foldedRoof(metres(b), fold);
  roofs.set(look, (x, y) => b.top + roofAt(planes, x, y));
  const corners = points(metres(b)).map(([x, y]) => roofAt(planes, x, y)), top = fold[0][2];
  check(`${look}: a low roof down to the eaves`, Math.min(...corners) > -0.01 && Math.min(...corners) < 0.3 && Math.max(...corners) < top + 0.1, `corners ${corners.map((c) => c.toFixed(1)).join(' ')} m over them`);
  const out = works.map(({ at, walls }) => { const [x, z] = middle(points(at)); return [walls - PARAPET - roofAt(planes, x, -z), points(at).every(([a, c]) => pointInRing(a, -c, metres(b)))]; });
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
const floorsOf = (b) => {
  const [x, z] = boxMiddle(b.r[0]);
  return Math.abs(counted.find(([east, north]) => Math.abs(east - x * 10) + Math.abs(north + z * 10) <= 10)?.[2] ?? 0);
};
check('floors of slab and wing', floorsOf(slab) === 4 && floorsOf(wing) === 3, `${floorsOf(slab)} and ${floorsOf(wing)}`);
const links = buildings.filter((b) => b.look === 'riverRedLink');
check('the links: roofs of their own, not the shade in the photo', shaded > 1000 && links.length === 3 && links.every((b) => b.rc === undefined), `${links.length} links, ${shaded} houses with a roof from the photo`);
const { works: rooms, solar } = looks[house('slabWest').look], hidden = solar.at.filter((strip) => stripPoints(strip).some(([x, z]) => rooms.some(({ at }) => pointInRing(x, z, at))));
check('slabWest: no panel in a room', solar.at.length > 5 && !hidden.length, `${hidden.length} of ${solar.at.length}`);
process.exit(failed ? 1 : 0);
