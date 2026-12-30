// The restaurant boat below Kungsportsbron: it lies where the map has it, clear of the quay, the bridge, the sightseeing boats and all
// that is moored there, and the shed stands beside the street. The ships of the museum at Packhuskajen lie clear of each other. No browser or build needed: node tests/moat-boat.mjs
import { readFileSync } from 'node:fs';
import { SHED, atTourBoats, outline, tourCorners, world } from '../src/landmarks/moat-boat.js';
import { clearShips } from '../src/landmarks/afloat.js';
import { isShip } from '../src/landmarks/ships.js';
import { MONITOR, PATROL } from '../src/landmarks/museum-ships.js';
import { axis, hull as loft } from '../src/landmarks/ship-parts.js';
import { distSqToSegment, pointInRing } from '../src/core/geo.js';
import { readLayer } from './lib/sense.mjs';

let failed = 0;
const check = (name, ok, detail) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name} (${detail})`); if (!ok) failed++; };
const toLine = (e, n, p) => { let d = Infinity; for (let i = 2; i < p.length; i += 2) d = Math.min(d, Math.sqrt(distSqToSegment(e * 10, n * 10, p[i - 2], p[i - 1], p[i], p[i + 1])) / 10); return d; };
/** Points every half metre along a ring of [e, n]. */
const along = (ring) => ring.flatMap(([x, y], i) => { const [a, b] = ring[(i + 1) % ring.length], k = Math.ceil(Math.hypot(a - x, b - y) * 2); return Array.from({ length: k }, (_, j) => [x + ((a - x) * j) / k, y + ((b - y) * j) / k]); });

const house = readLayer('buildings').buildings.find((b) => b.n === 'Floating Saigon'), hull = along(outline().map((p) => world(...p)));
check('The map has it, and it is a ship to the game', !!house && isShip(house), house?.n);
const edge = [...house.r[0], ...house.r[0].slice(0, 2)], off = Math.max(...hull.map(([e, n]) => toLine(e, n, edge)));
check('The hull follows the outline on the map', off < 2, `at most ${off.toFixed(1)} m off`);

const { water } = readLayer('water'), wet = ([e, n]) => water.some((w) => w.r && pointInRing(e * 10, n * 10, w.r[0]) && !w.r.slice(1).some((h) => pointInRing(e * 10, n * 10, h)));
const tours = tourCorners(), open = tours.flatMap(along);
check('Boat and open boats lie in the water', [...hull, ...open].every(wet), `${[...hull, ...open].filter(wet).length} of ${hull.length + open.length} places`);
const { loop, moored } = JSON.parse(readFileSync('src/features/boats.data.json', 'utf8')), least = (list) => Math.min(...list.map(([e, n]) => toLine(e, n, loop.p)));
check('Sightseeing boats pass well clear', least(hull) > 4 && least(open) > 4, `boat ${least(hull).toFixed(1)} m, open boats ${least(open).toFixed(1)} m from their course`);
const others = Array.from({ length: moored.length / 4 }, (_, i) => [moored[4 * i + 1] / 10, moored[4 * i + 2] / 10]).filter(([e, n]) => !atTourBoats(e, -n));
const gap = (a, b) => a.reduce((d, [e, n]) => b.reduce((m, [x, y]) => Math.min(m, Math.hypot(e - x, n - y)), d), Infinity);
const near = gap(others, [...hull, ...open]), between = gap(open, hull);
check('Nothing is moored on top of them', near > 2.5 && between > 1, `nearest boat ${near.toFixed(1)} m, open boats ${between.toFixed(1)} m from the hull`);
const pier = readLayer('furniture').lines.find((l) => l.c === 'pier' && Math.hypot(l.p[0] - 1559, l.p[1] + 4397) < 100), rows = tours.map(along);
const over = rows.flatMap((r, i) => tours.flatMap((t, j) => (i !== j && r.some(([e, n]) => pointInRing(e, n, t.flat())) ? [`boats ${i + 1} and ${j + 1}`] : [])));
const jetty = pier ? Math.min(...rows.flat().map(([e, n]) => toLine(e, n, pier.p))) : 0; // its deck reaches 1.2 m to each side
check('Open boats lie beside each other and the jetty', !over.length && jetty > 1.2 && jetty < 2, over.join(', ') || `${jetty.toFixed(1)} m from the middle of the jetty`);
const { segments } = readLayer('roads'), shed = along([[SHED.u0, SHED.v0], [SHED.u1, SHED.v0], [SHED.u1, SHED.v1], [SHED.u0, SHED.v1]].map((p) => world(...p)));
const road = Math.min(...segments.filter((r) => r.t === 'road' && r.c !== 'footway').map((r) => Math.min(...shed.map(([e, n]) => toLine(e, n, r.p)))));
check('The shed stands beside the street', road > 3.5, `${road.toFixed(1)} m from the middle of it`);
// The ship museum: the patrol boat lies elsewhere than on the map, Kalmarsund has left.
const pairs = (r) => r.reduce((a, v, i) => (i % 2 ? a : [...a, [v / 10, r[i + 1] / 10]]), []);
const ships = clearShips({ buildings: readLayer('buildings').buildings, water: readLayer('water').water, segments: [] }).filter((b) => Math.hypot(b.r[0][0] + 4000, b.r[0][1] - 2300) < 1200);
const fleet = ships.map((b) => ({ n: b.n, ring: along(pairs(b.r[0])) }));
const hugin = fleet.find((b) => b.n === 'HMS Hugin')?.ring ?? [], beside = fleet.filter((b) => b.n !== 'HMS Hugin').map((b) => [b.n, gap(hugin, b.ring)]).sort((a, b) => a[1] - b[1]);
const clash = fleet.flatMap((a) => fleet.filter((b) => a !== b && a.ring.some(([e, n]) => pointInRing(e, n, b.ring.flat()))).map((b) => `${a.n} in ${b.n}`));
check('The patrol boat lies beside the monitor', beside[0][0] === 'Sölve' && beside[0][1] < 2 && !fleet.some((b) => b.n === 'Kalmarsund'), beside.slice(0, 2).map(([n, d]) => `${n} ${d.toFixed(1)} m`).join(', '));
check('No museum ship lies in another', fleet.length > 8 && !clash.length, clash.join(', ') || `${fleet.length} vessels`);
// As drawn: a hull is lofted from middle, length and beam, a little fuller than the outline. Both decks' edges, metres.
const edgeOf = (n, spec) => { const a = axis(pairs(ships.find((b) => b.n === n).r[0])), h = loft({ grid() {}, quad() {} }, a.half, a.beam, spec), c = Math.cos(a.angle), s = Math.sin(a.angle);
  return Array.from({ length: 81 }, (_, i) => (i / 40 - 1) * a.half).flatMap((u) => [-1, 1].map((d) => [a.e + u * c - d * h.side(u) * s, a.n + u * s + d * h.side(u) * c])); };
const low = edgeOf('Sölve', MONITOR), m = axis(pairs(ships.find((b) => b.n === 'Sölve').r[0])), across = ([e, n]) => (n - m.n) * Math.cos(m.angle) - (e - m.e) * Math.sin(m.angle), lengthways = ([e, n]) => (e - m.e) * Math.cos(m.angle) + (n - m.n) * Math.sin(m.angle);
const apart = Math.min(...edgeOf('HMS Hugin', PATROL).map((p) => Math.abs(across(p)) - Math.max(0, ...low.filter((q) => Math.abs(lengthways(q) - lengthways(p)) < 0.8).map((q) => Math.abs(across(q))))));
check('Their drawn hulls do not touch', apart > 0.1 && apart < 1.5, `${apart.toFixed(2)} m`);
const afloat = Array.from({ length: moored.length / 4 }, (_, i) => [moored[4 * i + 1] / 10, moored[4 * i + 2] / 10]);
check('It lies in open water', hugin.every(wet) && gap(afloat, hugin) > 5, `nearest moored boat ${gap(afloat, hugin).toFixed(1)} m`);
process.exit(failed ? 1 : 0);
