// The railway tunnel's building sites: their pits open no street, and what stands round them stands in no street, no house, no water, over no pit and not in each other.
// No browser or build needed: node tests/station-pits.mjs
import { CABINS, GOODS, HOARDINGS, MACHINES, PITS, STACKS, TENTS, TOWER_CRANES } from '../src/yards/station-pits.js';
import { pointInRing } from '../src/core/geo.js';
import { openCity, readLayer } from './lib/sense.mjs';

const HALF = { container: [1.22, 3.03], barrier: [0.3, 1] }; // m, half its width and length: KINDS in features/terrain-yards.js
const REACH = { lattice: [3.3, -6.9, 4.4], rig: [2.2, -4.3, 5.4], crane: [2.2, -4.4, 2.9], mixer: [1.25, -4.4, 4.6], excavator: [1.45, -2.8, 7.6] }; // half the width, back and front: what `solid` gets there
const city = openCity({ buildings: readLayer('buildings').buildings, segments: readLayer('roads').segments, water: readLayer('water').water });

/** Points all over a rectangle from u0, v0 to u1, v1 in a frame turned as three.js turns it. */
const spots = (x, z, turn, u0, v0, u1, v1, n = 12) => Array.from({ length: (n + 1) ** 2 }, (_, i) => {
  const u = u0 + ((u1 - u0) * (i % (n + 1))) / n, v = v0 + ((v1 - v0) * Math.floor(i / (n + 1))) / n;
  return [x + u * Math.cos(turn) + v * Math.sin(turn), z - u * Math.sin(turn) + v * Math.cos(turn)];
});
const things = [ // name, points, whether it stands down in a pit
  ...GOODS.flatMap(([kind, turn, , , , ...places]) => places.map(([x, z]) => [`${kind} at ${x}, ${z}`, spots(x, z, turn, -HALF[kind][0], -HALF[kind][1], ...HALF[kind])])),
  ...MACHINES.map(([kind, x, z, turn, , y]) => { const [w, back, front] = REACH[kind]; return [`${kind} at ${x}, ${z}`, spots(x, z, turn, -w, back, w, front), y !== undefined]; }),
  ...TOWER_CRANES.map(([x, z, tx, tz, , , , foot = 4.4]) => { const r = foot + 0.8; return [`tower crane at ${x}, ${z}`, spots(x, z, Math.atan2(tx - x, tz - z), -r, -r, r, r)]; }),
  ...TENTS.map(([x, z, turn, wide, long, y]) => [`tent at ${x}, ${z}`, spots(x, z, turn, -wide / 2, -long / 2, wide / 2, long / 2), y !== undefined]),
  ...STACKS.map(([x, z, turn, wide, , long]) => [`stack at ${x.toFixed(1)}, ${z.toFixed(1)}`, spots(x, z, turn, -wide / 2, -long / 2, wide / 2, long / 2)]),
  ...CABINS.map(([x, z, turn, n, , lift]) => [`cabins at ${x}, ${z}`, [...spots(x, z, turn, -n * 1.25, -3.1, n * 1.25, 4.3, 24), ...spots(x, z, turn, n * 1.25, 3.1, n * 1.25 + (lift + 2.8) * 0.95, 4.3)]]), // the second: their stairs
];
const lines = HOARDINGS.flatMap(([kind, ...p]) => Array.from({ length: p.length / 2 - 1 }, (_, i) => [`${kind} from ${p[2 * i]}, ${p[2 * i + 1]}`, Array.from({ length: 41 }, (_, k) => [0, 1].map((j) => p[2 * i + j] + ((p[2 * i + 2 + j] - p[2 * i + j]) * k) / 40))]));
const pits = PITS.map(({ name, quad: q }) => [name, Array.from({ length: 41 * 41 }, (_, i) => { const u = (i % 41) / 40, v = Math.floor(i / 41) / 40; return [0, 1].map((j) => (q[j] * (1 - u) + q[2 + j] * u) * (1 - v) + (q[6 + j] * (1 - u) + q[4 + j] * u) * v); })]);

let failed = 0;
const check = (what, bad, n) => { console.log(`${bad.length ? 'FAIL' : 'ok  '} ${what} (${n}${bad.length ? ': ' + bad.join('; ') : ''})`); if (bad.length) failed++; };
const all = [...things, ...lines, ...pits], out = (free) => all.filter(([, at]) => !at.every(([x, z]) => free(x, z))).map(([name]) => name);
check('nothing in a street or on rails', out((x, z) => city.linesAt(x, z).length === 0), all.length);
check('nothing in a house', out((x, z) => city.buildingsAt(x, z).length === 0), all.length);
check('nothing in the water', out((x, z) => !city.wetAt(x, z)), all.length);
check('nothing hangs over a pit', [...things.filter((t) => !t[2]), ...lines].filter(([, at]) => at.some(([x, z]) => PITS.some((p) => pointInRing(x, z, p.quad)))).map(([name]) => name), things.length + lines.length);
check('what stands down in a pit is in it', things.filter((t) => t[2] && !PITS.some((p) => t[1].every(([x, z]) => pointInRing(x, z, p.quad)))).map(([name]) => name), things.filter((t) => t[2]).length);
const close = (a, b) => a.some(([x, z]) => b.some(([u, v]) => Math.hypot(x - u, z - v) < 0.35));
check('nothing in each other', things.flatMap((a, i) => [...things.slice(i + 1), ...lines].filter((b) => Math.hypot(a[1][0][0] - b[1][0][0], a[1][0][1] - b[1][0][1]) < 60 && close(a[1], b[1])).map((b) => `${a[0]} and ${b[0]}`)), things.length);
process.exit(failed ? 1 : 0);
