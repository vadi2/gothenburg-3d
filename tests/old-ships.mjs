// The old ships at Gullbergskajen and the working ones on Ringön: each hull in the water, in no other and not in the hotel ship; what stands on deck stays within its hull; lines and planks reach the quay; no small boat lies among them.
// No browser or build needed: node tests/old-ships.mjs
import { GULLBERG_SHIPS } from '../src/landmarks/gullberg-ships.js';
import { RINGON_SHIPS } from '../src/landmarks/ringon-ships.js';
import { readFileSync } from 'node:fs';
import { flatToXZArray, pointInRing } from '../src/core/geo.js';
import { openCity, readLayer } from './lib/sense.mjs';

let failed = 0;
const check = (name, bad, all) => { console.log(`${bad.length ? 'FAIL' : 'ok  '} ${name} (${bad.length ? `${bad.length}: ${bad.slice(0, 30).join('; ')}` : all})`); if (bad.length) failed++; };
const { buildings } = readLayer('buildings'), { segments } = readLayer('roads'), { water } = readLayer('water'), { lines } = readLayer('furniture');
const city = openCity({ buildings, segments, water });

/** A pen that only notes the corners it is given, in metres east and north, and the ground plans of houses and boxes. */
const points = [], blocks = [], ropes = [], planks = [], floors = [], uprights = [];
let place = [0, 0, 0];
const world = ([u, v, y]) => { const [e, n, a] = place, c = Math.cos(a), k = Math.sin(a); return [e + u * c - v * k, n + u * k + v * c, y]; };
const note = (p) => { if (Array.isArray(p) && p.length === 3 && p.every((x) => typeof x === 'number')) points.push(world(p)); else if (Array.isArray(p)) p.forEach(note); };
const pen = { at: (...a) => { place = a; }, finish() {}, photo() {}, prism: (ring, y0, y1) => blocks.push(ring.map(([u, v]) => world([u, v, y0]).concat(y1))) };
pen.box = (u0, u1, v0, v1, y0, y1) => blocks.push([[u0, v0], [u1, v0], [u1, v1], [u0, v1]].map(([u, v]) => world([u, v, y0]).concat(y1)));
pen.loft = (levels) => levels.forEach(([ring, y]) => pen.prism(ring, y, y));
for (const name of ['tri', 'grid', 'beam', 'poly', 'windows', 'railing']) pen[name] = (...a) => a.forEach(note);
pen.beam = (a, b) => { note([a, b]); if (Math.abs(b[2] - a[2]) > 1.2 && Math.hypot(b[0] - a[0], b[1] - a[1]) < Math.abs(b[2] - a[2]) * 0.2) uprights.push(world(a[2] < b[2] ? a : b)); };
pen.poly = (ring) => { note(ring); floors.push(ring.map(world)); };
pen.rope = (a, b) => ropes.push([world(a), world(b), place.every((q) => !q)]); // the last: drawn between ship and quay, not on a ship
pen.quad = (...p) => { p.slice(0, 4).forEach(note); floors.push(p.slice(0, 4).map(world)); if (place.every((q) => !q)) planks.push(p.slice(0, 4)); };
const models = [...GULLBERG_SHIPS, ...RINGON_SHIPS], drawn = (set) => { const hulls = set.flatMap((m) => m.build(pen)); return [hulls, ropes.filter((q) => q[2]).length, planks.length, uprights.length]; };
const [g, gLines, gPlanks, gPoles] = drawn(GULLBERG_SHIPS), [r, allLines, allPlanks] = drawn(RINGON_SHIPS), hulls = [...g, ...r], name = (ring) => ['e', 'n'].map((_, i) => Math.round(ring.reduce((a, p) => a + p[i], 0) / ring.length)).join(' '), flat = (ring) => ring.flatMap(([e, n]) => [e, n]);
check('Nothing is drawn at a broken place', [...points, ...blocks.flat(), ...ropes.flatMap((q) => q.slice(0, 2))].filter((p) => !p.every(Number.isFinite)).map(String), `${points.length} points, ${hulls.length} ships`);

const edge = (ring) => ring.flatMap(([e, n], i) => { const [a, b] = ring[(i + 1) % ring.length]; return [0, 0.5].map((t) => [e + (a - e) * t, n + (b - n) * t]); });
check('No model stands on a house, which the game would then take away', models.filter((m) => city.buildingsAt(m.e, -m.n).length).map((m) => m.name), `${models.length} models`);
check('Every hull lies in the water, in no house', hulls.filter((h) => !edge(h).every(([e, n]) => city.wetAt(e, -n) && !city.buildingsAt(e, -n).length)).map(name), 'all of them');
check('None lies in another', hulls.filter((h, i) => hulls.some((o, j) => j !== i && edge(h).some(([e, n]) => pointInRing(e, n, flat(o))))).map(name), 'all of them');
const piers = lines.filter((l) => l.c === 'pier').map((l) => flatToXZArray(l.p));
check('None lies in a jetty of the map', hulls.filter((h) => edge(h).some(([e, n]) => piers.some((r) => pointInRing(e, -n, r)))).map(name), 'all of them');
check('What stands on deck stands within its hull', blocks.filter((b) => !b.every(([e, n]) => hulls.some((h) => pointInRing(e, n, flat(h))))).map((b) => b[0].slice(0, 2).map(Math.round).join(' ')), `${blocks.length} houses, hatches and chests`);
// Between ship and quay: from a ship's rail to a place just inside the quay's edge.
const dry = ([e, n]) => !city.wetAt(e, -n), onShip = ([e, n], r) => hulls.some((h) => pointInRing(e, n, flat(h)) || edge(h).some(([a, b]) => Math.hypot(a - e, b - n) < r)), at = ([e, n]) => `${e.toFixed(1)},${(-n).toFixed(1)}`;
const toHull = ([e, n], among = hulls) => Math.min(...among.flatMap((h) => h.map(([x, y], i) => { const [p, q] = h[(i + 1) % h.length], dx = p - x, dy = q - y, t = Math.max(0, Math.min(1, ((e - x) * dx + (n - y) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(x + dx * t - e, y + dy * t - n); })));
const byWater = ([e, n]) => [0, 1, 2, 3, 4, 5, 6, 7].some((i) => city.wetAt(e + Math.cos(i * 0.785), -n + Math.sin(i * 0.785)));
const lineSet = ropes.filter((q) => q[2]), few = (what, at, ringon, least) => [...(at < least[0] ? [`only ${at} ${what} at Gullbergskajen`] : []), ...(ringon < least[1] ? [`only ${ringon} ${what} on Ringön`] : [])];
check('Every line runs from a ship to the quay', [...few('lines', gLines, allLines - gLines, [54, 54]), ...lineSet.filter(([a, b], i) => toHull(a) > 0.3 || a[2] < 0.8 || a[2] > (i < gLines ? 4 : 5) || !dry(b) || !byWater(b)).map(([, b]) => at(b))], `${lineSet.length} lines`);
const passes = ([a, b], h) => Array.from({ length: 40 }, (_, i) => i / 40).some((t) => pointInRing(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, flat(h)));
const from = ([a]) => hulls.reduce((o, h) => { const d = toHull(a, [h]); return d < o[1] ? [h, d] : o; }, [null, Infinity])[0]; // the vessel a line is made fast to
check('None of Ringön\'s lines runs over another vessel', lineSet.slice(gLines).filter((q) => { const own = from(q); return hulls.some((h) => h !== own && passes(q, h)); }).map(([, b]) => at(b)), `${allLines - gLines} lines`);
const within = (e, n, ring) => pointInRing(e, n, flat(ring)), stands = ([e, n, y]) => blocks.some((b) => y >= b[0][2] - 0.02 && y <= b[0][3] + 0.02 && within(e, n, b)) || floors.some((f) => { const h = f.map((p) => p[2]); return Math.min(...h) - y > -0.05 && Math.max(...h) - y < 0.7 && within(e, n, f); });
check('No mast, funnel or pole of Ringön\'s hangs in the air', uprights.slice(gPoles).filter((p) => !stands(p)).map((p) => `${at(p)} at ${p[2].toFixed(1)} m`), `${uprights.length - gPoles} uprights`);
check('Every plank leads from the quay onto a ship', [...few('planks', gPlanks, allPlanks - gPlanks, [27, 4]), ...planks.filter((q) => q.filter(dry).length !== 2 || q.filter((p) => onShip(p, 0)).length !== 2).map(([a]) => at(a))], `${planks.length} planks`);
const { moored } = JSON.parse(readFileSync(new URL('../src/features/boats.data.json', import.meta.url))), among = [];
for (let i = 0; i < moored.length; i += 4) { const e = moored[i + 1] / 10, n = moored[i + 2] / 10; if (onShip([e, n], 9)) among.push(at([e, n])); }
check('No small boat of boats.data.json moors among them', among, `${moored.length / 4} boats`);
process.exit(failed ? 1 : 0);
