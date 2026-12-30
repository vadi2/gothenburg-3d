// What stands by hand on Ringön stands in no street, no house, no water and on no rails: the goods in the yards, the growing beds, the boulders of the quay park. And so with the heaps and lorries of the concrete works in Gullbergsvass.
// No browser or build needed: node tests/ringon-yards.mjs
import { HEAPS, MIXERS } from '../src/yards/gullberg-concrete.js';
import { heapRing } from '../src/yards/heaps.js';
import { BEDS, GOODS } from '../src/yards/ringon-works.js';
import { DECK, STONES } from '../src/yards/ringon-park.js';
import { openCity, readLayer } from './lib/sense.mjs';

const HALF = { container: [1.22, 3.03], skip: [0.95, 1.9], heap: [2.7, 2.7], pallets: [0.4, 0.6], stones: [0.45, 0.6], timber: [0.55, 2.4] }; // m, half its width and length: KINDS in features/terrain-yards.js
const TO = 8; // a point every eighth of its size
const city = openCity({ buildings: readLayer('buildings').buildings, segments: readLayer('roads').segments, water: readLayer('water').water });

/** Points all over a rectangle, turned as three.js turns it. */
const spots = (x, z, rot, hx, hz) => Array.from({ length: (TO + 1) ** 2 }, (_, i) => { const u = hx * (((i % (TO + 1)) * 2) / TO - 1), v = hz * ((Math.floor(i / (TO + 1)) * 2) / TO - 1); return [x + Math.cos(rot) * u + Math.sin(rot) * v, z - Math.sin(rot) * u + Math.cos(rot) * v]; });
const things = [
  ...GOODS.flatMap(([kind, rot, , , size, ...places]) => places.map(([x, z]) => { const [wide, , long] = size ?? [1, 1, 1], [hx, hz] = HALF[kind]; return [kind, x, z, spots(x, z, rot, hx * wide, hz * long)]; })),
  ...BEDS.map(([x, z, n]) => ['growing bed', x, z, spots(x, z, Math.atan2(DECK.along[0], DECK.along[1]), 0.4 + (n - 1) * 0.55, 1.45)]),
  ...STONES.map(([x, z]) => ['boulder', x, z, spots(x, z, 0, 0.4, 0.4)]),
  ...MIXERS.map(([x, z, turn]) => ['lorry', x, z, spots(x, z, ((turn + 90) * Math.PI) / 180, 1.25, 4.6)]),
  ...HEAPS.map(([x, z, long, wide, high, turn]) => { const ring = heapRing([x, z, long / 0.8, wide / 0.8, high, turn]); return ['heap of gravel', x, z, Array.from({ length: 10 }, (_, i) => [ring[2 * i], ring[2 * i + 1]])]; }), // heapRing leaves out a fifth
];

const FREE = { 'a street': (x, z) => city.linesAt(x, z).length === 0, 'a house': (x, z) => city.buildingsAt(x, z).length === 0, 'the water': (x, z) => !city.wetAt(x, z) };
let failed = 0;
for (const [what, free] of Object.entries(FREE)) {
  const bad = things.filter(([, , , at]) => !at.every(([x, z]) => free(x, z)));
  console.log(`${bad.length ? 'FAIL' : 'ok  '} nothing stands in ${what} (${things.length} things${bad.length ? ': ' + bad.map(([kind, x, z]) => `${kind} at ${x.toFixed(1)}, ${z.toFixed(1)}`).join('; ') : ''})`);
  if (bad.length) failed++;
}
process.exit(failed ? 1 : 0);
