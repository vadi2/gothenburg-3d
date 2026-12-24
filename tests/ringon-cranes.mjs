// The cranes on Ringön: on land, in nobody's way, and the right ones.
// No browser or build needed: node tests/ringon-cranes.mjs
import { RINGON_CRANES, ringonCrane } from '../src/landmarks/ringon-cranes.js';
import { STREETS, openCity, readLayer } from './lib/sense.mjs';

let failed = 0;
const check = (name, ok, detail) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name} (${detail})`); if (!ok) failed++; };

const { buildings } = readLayer('buildings'), { segments } = readLayer('roads'), { water } = readLayer('water');
const city = openCity({ buildings, segments, water });
const pen = new Proxy({}, { get: () => () => {} }); // draws nothing: only the outlines that stop the bike count here
const inRing = ([x, y], r) => { let c = false; for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) if ((r[i + 1] > y) !== (r[j + 1] > y) && x < ((r[j] - r[i]) * (y - r[i + 1])) / (r[j + 1] - r[i + 1]) + r[i]) c = !c; return c; };
for (const c of RINGON_CRANES) {
  const tips = [], feet = ringonCrane(c, tips)(pen, null, () => 0).map((r) => r.map(([e, n]) => [e, -n]));
  const own = buildings.filter((b) => inRing([c.e * 10, c.n * 10], b.r[0])).length; // the model takes this one out
  const spots = feet.flatMap((r) => r.flatMap(([x, z], i) => { const [a, b] = r[(i + 1) % r.length]; return [0, 0.25, 0.5, 0.75].map((t) => [x + (a - x) * t, z + (b - z) * t]); }));
  check(`${c.name} stands on land`, spots.every(([x, z]) => !city.wetAt(x, z)), `${spots.length} places round its feet`);
  check(`${c.name} stands in no building`, spots.every(([x, z]) => city.buildingsAt(x, z).length <= own), `${feet.length} feet, ${own} outline replaced`);
  check(`${c.name} stands on no street`, spots.every(([x, z]) => !city.linesAt(x, z).some(({ s }) => STREETS.has(s.c))), `${feet.length} feet`);
  check(`${c.name} has its red lamps`, tips.length >= 2 && tips.every((t) => t[1] > 20 && t[1] < 50), `${tips.map((t) => t[1].toFixed(0)).join(' and ')} m up`);
}
check('the map has one house for the boatyard crane, which the model replaces', buildings.filter((b) => inRing([1023, 10708], b.r[0])).length === 1, 'at 102, 1071');
process.exit(failed ? 1 : 0);
