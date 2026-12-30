// The old ships at Gullbergskajen: each hull in the water, in no other and not in the hotel ship; what stands on deck stays within its hull; planks reach the quay; the small boats of the map keep away.
// No browser or build needed: node tests/gullberg-ships.mjs
import { GULLBERG_SHIPS, byGullbergShips, quayAt } from '../src/landmarks/gullberg-ships.js';
import { flatToXZArray, pointInRing } from '../src/core/geo.js';
import { openCity, readLayer } from './lib/sense.mjs';

let failed = 0;
const check = (name, bad, all) => { console.log(`${bad.length ? 'FAIL' : 'ok  '} ${name} (${bad.length ? `${bad.length}: ${bad.slice(0, 6).join('; ')}` : all})`); if (bad.length) failed++; };
const { buildings } = readLayer('buildings'), { segments } = readLayer('roads'), { water } = readLayer('water'), { lines } = readLayer('furniture');
const city = openCity({ buildings, segments, water });

/** A pen that only notes the corners it is given, in metres east and north, and the ground plans of houses and boxes. */
const points = [], blocks = [], ropes = [];
let place = [0, 0, 0];
const world = ([u, v, y]) => { const [e, n, a] = place, c = Math.cos(a), k = Math.sin(a); return [e + u * c - v * k, n + u * k + v * c, y]; };
const note = (p) => { if (Array.isArray(p) && p.length === 3 && p.every((x) => typeof x === 'number')) points.push(world(p)); else if (Array.isArray(p)) p.forEach(note); };
const pen = { at: (...a) => { place = a; }, finish() {}, prism: (ring, y0, y1) => blocks.push(ring.map(([u, v]) => world([u, v, y0]).concat(y1))) };
pen.box = (u0, u1, v0, v1, y0, y1) => blocks.push([[u0, v0], [u1, v0], [u1, v1], [u0, v1]].map(([u, v]) => world([u, v, y0]).concat(y1)));
for (const name of ['tri', 'quad', 'grid', 'beam', 'poly', 'windows', 'railing']) pen[name] = (...a) => a.forEach(note);
pen.rope = (a, b) => ropes.push([world(a), world(b)]);
const hulls = GULLBERG_SHIPS.flatMap((m) => m.build(pen)), name = (ring) => ring[6].map(Math.round).join(' '), flat = (ring) => ring.flatMap(([e, n]) => [e, n]);
check('Nothing is drawn at a broken place', [...points, ...blocks.flat(), ...ropes.flat()].filter((p) => !p.every(Number.isFinite)).map(String), `${points.length} points, ${hulls.length} ships`);

const edge = (ring) => ring.flatMap(([e, n], i) => { const [a, b] = ring[(i + 1) % ring.length]; return [0, 0.5].map((t) => [e + (a - e) * t, n + (b - n) * t]); });
check('Every hull lies in the water, in no house', hulls.filter((h) => !edge(h).every(([e, n]) => city.wetAt(e, -n) && !city.buildingsAt(e, -n).length)).map(name), 'all of them');
check('None lies in another', hulls.filter((h, i) => hulls.some((o, j) => j !== i && edge(h).some(([e, n]) => pointInRing(e, n, flat(o))))).map(name), 'all of them');
const piers = lines.filter((l) => l.c === 'pier').map((l) => flatToXZArray(l.p));
check('None lies in a jetty of the map', hulls.filter((h) => edge(h).some(([e, n]) => piers.some((r) => pointInRing(e, -n, r)))).map(name), 'all of them');
check('What stands on deck stands within its hull', blocks.filter((b) => !b.every(([e, n]) => hulls.some((h) => pointInRing(e, n, flat(h))))).map((b) => b[0].slice(0, 2).map(Math.round).join(' ')), `${blocks.length} houses, hatches and chests`);
const off = []; for (let s = -100; s <= 598; s += 4) { if (s > -60 && s < 0) continue; const a = Math.atan2(309, 533), c = Math.cos(a), k = Math.sin(a), at = (v) => [497 + s * c - v * k, -(1070 + s * k + v * c)], q = quayAt(s); if (!city.wetAt(...at(q + 0.6)) || city.wetAt(...at(q - 0.6))) off.push(`${s} m along`); }
check('The planks and lines end where the quay does', off, 'within 0.6 m of the shore');
check('No small boat moors among them', hulls.flat().filter(([e, n]) => !byGullbergShips(e, -n)).map(String), 'no corner unguarded');
check('Across the river they stay', byGullbergShips(665, -1290) || byGullbergShips(380, -1010) ? ['a boat too many gone'] : [], 'two places');
process.exit(failed ? 1 : 0);
