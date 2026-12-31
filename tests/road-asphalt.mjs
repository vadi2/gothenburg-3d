// The asphalt between the carriageways and in the holes of junctions (public/data/road-asphalt.json, by pipeline/road_medians.py) lies where the city's aerial
// photo of 2025 has it, and not in water, in houses or over the setts of a street. Fails when roads.json has changed and that script was not run again.
// No browser or build needed: node tests/road-asphalt.mjs
import { readFileSync } from 'node:fs';
import { readLayer } from './lib/sense.mjs';
import { flatToXZArray, inRings, ringBounds } from '../src/core/geo.js';
import { roadWidth } from '../src/core/road-width.js';
import { Grid } from '../src/core/spatial.js';

let failed = 0;
const check = (name, ok, detail) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name} (${detail})`); if (!ok) failed++; };
const { areas, chinks } = JSON.parse(readFileSync('public/data/road-asphalt.json'));

/** fn(x, z): how many of these shapes, each a list of flat rings, lie there. */
function shapes(list) {
  const grid = new Grid(60);
  for (const flat of list) { const rings = flat.map(flatToXZArray), b = ringBounds(rings[0]); grid.insert(inRings(rings), b.minx, b.minz, b.maxx, b.maxz); }
  return (x, z) => grid.at(x, z).filter((within) => within(x, z)).length;
}
const field = shapes(areas), chink = shapes(chinks);

for (const [name, x, z] of [['E6 at Gårda', 1692, 930], ['Oscarsleden at Jaegerdorffsplatsen', -3165, 1720], ['the motorway at Marklandsgatan', -1700, 4070], ['Heden\'s bus station', 494, 489], ['Parkgatan and Viktoriagatan', -136, 830]]) {
  let most = 0; // the carriageways themselves are no field
  for (let dx = -12; dx <= 12; dx++) for (let dz = -12; dz <= 12; dz++) most += field(x + dx, z + dz) ? 1 : 0;
  check(`Asphalt, not lawn, between the lanes: ${name}`, most > 40, `${most} m2 within 12 m`);
}
for (const [x, z] of [[-3692, 2330], [-1736, 4040]]) check(`The grass between the slip roads at ${x}, ${z} stays, as on the photo`, !field(x, z), 'road-asphalt.json');
for (const [x, z] of [[762.5, 830], [766.5, 826], [750, 829], [758.5, 837]]) check(`No hole in the junction of Engelbrektsgatan and Södra Vägen at ${x}, ${z}`, chink(x, z), 'chinks');

for (const [x, z] of [[453, 722], [454.2, 724], [447, 713.8]]) check(`Nor between the tram tracks of Avenyn and Vasagatan at ${x}, ${z}`, chink(x, z), 'chinks');
for (const [name, x, z] of [['Södra Allégatan', -712, 811.5], ['Skånegatan', 1109, 571.5], ['Per Dubbsgatan', -659.7, 2497.7]]) check(`Asphalt, not slabs or grass, between the tram rails of ${name}`, chink(x, z), 'chinks');
for (const [x, z] of [[2560, -1065], [-1846, 1772]]) check(`None on the ballast between the rails at ${x}, ${z}`, !chink(x, z), 'chinks');
const { segments } = readLayer('roads');
const lanes = [[472.6, 516], [499.2, 487.1]].map(([x, z]) => segments.filter((s) => s.c === 'service' && s.s && s.p.some((v, i) => i % 2 === 0 && Math.hypot(v / 10 - x, -s.p[i + 1] / 10 - z) < 1)).length);
check('The lanes of Heden\'s bus station are asphalt', !lanes[0] && !lanes[1], 'roads.json');

// A bus shelter has no floor: where it stands on a yard of asphalt, that goes on below it (pipeline/shelter_floors.py).
const { buildings } = readLayer('buildings'), yards = readLayer('landuse').landuse.filter((l) => l.c === 'asphalt').map((l) => l.r);
const yard = shapes(yards), hole = shapes(yards.flatMap((r) => r.slice(1).map((h) => [h]))), shelters = buildings.filter((b) => b.c === 'shelter');
const middle = ({ r: [ring] }) => { const { minx, minz, maxx, maxz } = ringBounds(flatToXZArray(ring)); return [(minx + maxx) / 2, (minz + maxz) / 2]; };
const lawn = shelters.map(middle).filter(([x, z]) => hole(x, z) && !yard(x, z));
check('No shelter stands in a hole of its yard', !lawn.length && shelters.length > 300, `${lawn.length} of ${shelters.length}${lawn.length ? `, at ${lawn.slice(0, 5).map((q) => q.map(Math.round)).join('; ')}` : ''}`);

// Points a metre apart in every shape, against houses, water and carriageways of setts.
const house = shapes(buildings.map((b) => b.r)), wet = shapes(readLayer('water').water.filter((w) => w.r).map((w) => w.r));
const stone = new Grid(30);
for (const s of segments) if (s.t === 'road' && s.s === 2 && !s.br && !s.tu && ['residential', 'tertiary', 'secondary', 'living_street', 'unclassified'].includes(s.c)) {
  const l = flatToXZArray(s.p), h = roadWidth(s) / 2 - 0.6;
  for (let i = 0; i + 3 < l.length; i += 2) stone.insert([l[i], l[i + 1], l[i + 2], l[i + 3], h], Math.min(l[i], l[i + 2]) - h, Math.min(l[i + 1], l[i + 3]) - h, Math.max(l[i], l[i + 2]) + h, Math.max(l[i + 1], l[i + 3]) + h);
}
const onSetts = (x, z) => stone.at(x, z).some(([ax, az, bx, bz, h]) => { const dx = bx - ax, dz = bz - az, n = dx * dx + dz * dz || 1, t = ((x - ax) * dx + (z - az) * dz) / n; return t > 0 && t < 1 && Math.hypot(x - ax - dx * t, z - az - dz * t) < h; });
for (const [what, list] of [['fields', areas], ['chinks', chinks]]) {
  let all = 0; const bad = { houses: [], water: [], ...(what === 'chinks' && { setts: [] }) }; // between main roads there are no setts
  for (const flat of list) {
    const rings = flat.map(flatToXZArray), b = ringBounds(rings[0]), within = inRings(rings);
    for (let x = Math.ceil(b.minx); x < b.maxx; x++) for (let z = Math.ceil(b.minz); z < b.maxz; z++) if (within(x, z)) {
      all++;
      if (house(x, z)) bad.houses.push([x, z]);
      if (wet(x, z)) bad.water.push([x, z]);
      if (bad.setts && onSetts(x, z)) bad.setts.push([x, z]);
    }
  }
  for (const [where, at] of Object.entries(bad)) check(`The ${what} keep off ${where}`, !at.length, `${at.length} of ${all} m2${at.length ? `, at ${at.slice(0, 5).join('; ')}` : ''}`);
}
process.exit(failed ? 1 : 0);
