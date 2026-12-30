// The boats at Eriksberg's first two piers, the ferry's stage and the two propellers: each hull in the water, clear of the piers and of the others, the small boats of the
// map keep away, the stage takes the place of the map's, and the propellers lie on land, in no house. No browser or build needed: node tests/eriksberg-pier.mjs
import { readFileSync } from 'node:fs';
import { PIER_BOATS, SHIP_PROPELLERS, STAGE, byFirstPier } from '../src/landmarks/eriksberg-pier.js';
import restaurant from '../src/features/landmarks/dockepiren.js';
import { overStage } from '../src/bridges/eriksberg-deck.js';
import { planPiers } from '../src/bridges/piers.js';
import { buildShore } from '../src/bridges/shore.js';
import { distSqToSegment, pointInRing } from '../src/core/geo.js';
import { DROP } from '../src/core/low-water.js';
import { openCity, readLayer } from './lib/sense.mjs';

let failed = 0;
const check = (name, ok, detail) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name} (${detail})`); if (!ok) failed++; };
const { buildings } = readLayer('buildings'), { segments } = readLayer('roads'), { water } = readLayer('water'), { lines } = readLayer('furniture');
const city = openCity({ buildings, segments, water });
const plan = planPiers(lines, buildShore(water, readLayer('meta').extent_m, () => 0), () => null, () => 0), piers = plan.map((p) => p.edge);

/** Builds a model with a pen that only notes the corners it is given, [east, north, up]. */
function draw({ build }) {
  const points = [], ropes = [], walls = []; let place = [0, 0, 0];
  const note = (p) => { if (!Array.isArray(p)) return; if (p.length !== 3 || p.some((x) => typeof x !== 'number')) { p.forEach(note); return; } const [e, n, a] = place, c = Math.cos(a), k = Math.sin(a); points.push([e + p[0] * c - p[1] * k, n + p[0] * k + p[1] * c, p[2]]); };
  const pen = { at: (...a) => { place = a; }, finish() {}, box: (u0, u1, v0, v1, y0, y1) => note([[u0, v0, y0], [u1, v1, y1]]), prism: (ring, y0, y1) => ring.forEach(([x, y]) => note([[x, y, y0], [x, y, y1]])) };
  for (const name of ['tri', 'quad', 'grid', 'beam', 'rope', 'railing', 'poly', 'windows', 'cap', 'loft']) pen[name] = (...a) => a.forEach(note);
  const listed = (name, list) => { const plain = pen[name]; pen[name] = (...a) => { const from = points.length; plain(...a); list.push(points.slice(from)); }; };
  listed('rope', ropes); listed('prism', walls); listed('box', walls);
  return { rings: build(pen), points, ropes, walls };
}
const boats = draw(PIER_BOATS), stage = draw(STAGE), props = SHIP_PROPELLERS.map(draw);
check('nothing is drawn at a broken place', [boats, stage, ...props].every(({ points }) => points.length > 50 && points.every((p) => p.every(Number.isFinite))), `${boats.points.length} points of boats`);
check('fifteen boats', boats.rings.length === 15, `${boats.rings.length}`);

const round = (ring) => ring.flatMap(([e, n], i) => { const [a, b] = ring[(i + 1) % ring.length]; return [0, 0.25, 0.5, 0.75].map((t) => [e + (a - e) * t, n + (b - n) * t]); });
const wrong = (bad) => boats.rings.filter((hull, i) => round(hull).some(([e, n]) => bad(e, n, i))).map((h) => h[0].map(Math.round).join(' ')), all = (name, list) => check(name, !list.length, list.join(', ') || 'all fifteen');
all('every hull lies in the water, in no house', wrong((e, n) => !city.wetAt(e, -n) || city.buildingsAt(e, -n).length));
all('none lies in a pier', wrong((e, n) => piers.some((r) => pointInRing(e, -n, r))));
all('none lies in another', wrong((e, n, i) => boats.rings.some((o, j) => j !== i && pointInRing(e, n, o.flat()))));
all("the map's small boats keep away from it", wrong((e, n) => !byFirstPier(e, -n)));
check('the five berths the map had there are left out', [[-3122.7, 797.4], [-3091.6, 751.9], [-3055.3, 777.3], [-2997.1, 759.3], [-3017, 863.9]].every(([x, z]) => byFirstPier(x, z)), 'five places');
check('elsewhere they stay', !byFirstPier(-2979.8, 762.2) && !byFirstPier(-2905, 690) && !byFirstPier(-2975.5, 842.3), 'three places');
const { moored } = JSON.parse(readFileSync(new URL('../src/features/boats.data.json', import.meta.url)));
const left = []; for (let i = 0; i < moored.length; i += 4) { const x = moored[i + 1] / 10, z = -moored[i + 2] / 10; if (!byFirstPier(x, z) && boats.rings.some((h) => h.some(([e, n]) => Math.hypot(e - x, n + z) < 6))) left.push(`${x} ${z}`); }
check('no boat of the map lies right beside one of them', !left.length, left.join(', ') || 'none');

/** m that a corner lies outside the nearest hull. */
const outside = ([e, n]) => Math.min(...boats.rings.map((h) => (pointInRing(e, n, h.flat()) ? 0 : Math.sqrt(Math.min(...h.map(([a, b], i) => distSqToSegment(e, n, a, b, ...h[(i + 1) % h.length])))))));
const moorings = boats.ropes.map(([, end]) => end).filter((p) => outside(p) > 1); // the others are stays
const adrift = moorings.filter(([e, n, y]) => y > 0.5 && city.wetAt(e, -n) && !piers.some((r) => pointInRing(e, -n, r)));
check('every bow line ends on a pier or the quay', moorings.length === 48 && !adrift.length, `${moorings.length} ropes, ${adrift.map((p) => p.map(Math.round).join(' ')).join(', ') || 'none in the air'}`);
const over = boats.walls.flat().filter((p) => outside(p) > 0.3);
check('cabins and wells stay within the hulls', boats.walls.length > 80 && over.length <= 2, `${over.length} corners outside: ${over.map((p) => p.map((x) => x.toFixed(1)).join(' ')).join(', ')}`); // the plank over the cruiser's bow

const own = piers.filter((r) => pointInRing(-3070, 742, r));
check("one stage, not the map's as well", own.length === 1, `${own.length}`);
const rails = stage.points.filter(([, , y]) => y > 1.5 && y < 2.5), off = rails.filter(([e, n]) => !pointInRing(e, -n, own[0] ?? []));
check('its rails stand on it', rails.length > 20 && !off.length, `${rails.length} points, ${off.length} beside it`);
const feet = Math.min(...stage.points.filter(([, , y]) => y > 0).map((p) => p[2])) - DROP, deck = plan.find((p) => p.edge === own[0]);
check('their posts start at its deck, which goes down to the water', Math.abs(feet - (deck?.y ?? 9)) < 0.1 && deck.solid, `${feet.toFixed(2)} m, the deck ${deck?.y.toFixed(2)}`);
check('its piles stand in the water beside it', stage.rings.length === 2 && stage.rings.every((r) => r.every(([e, n]) => city.wetAt(e, -n)) && !pointInRing(r[0][0] + 0.4, -r[0][1] - 0.4, own[0] ?? [])), `${stage.rings.length}`);
const ways = segments.filter((s) => s.t === 'road' && overStage(s.p[s.p.length - 2] / 10, -s.p[s.p.length - 1] / 10));
check("the map's way over it is found", ways.length === 1, `${ways.length}`);

for (const [i, { points, rings: [ring] }] of props.entries()) {
  const { e, n, name } = SHIP_PROPELLERS[i], r = Math.max(...points.map(([a, b]) => Math.hypot(a - e, b - n))), low = Math.min(...points.map((p) => p[2])), high = Math.max(...points.map((p) => p[2]));
  check(`${name}: standing on land, in no house, as wide as on the photo`, r > 2.6 && r < 3 && low < 0 && high < 2.6 && round(ring).every(([a, b]) => !city.wetAt(a, -b) && !city.buildingsAt(a, -b).length), `${(r * 2).toFixed(1)} m across`);
}
const [{ origin, solids }] = restaurant, end = solids.map((ring) => ring.map(([x, z]) => [x + origin[0], z + origin[1]])).filter((ring) => ring.every(([, z]) => z > 870));
check("the hut, the lighthouse and the flagpoles stand on the pier's end", end.length === 7 && end.every((ring) => ring.every(([x, z]) => piers.some((r) => pointInRing(x, z, r)))), `${end.length} of 7`);
const text = (f) => readFileSync(new URL(`../src/features/${f}.js`, import.meta.url), 'utf8').replace(/^import .*$/gm, '');
check('the game draws them all and leaves the berths out', ['PIER_BOATS', 'STAGE', 'SHIP_PROPELLERS'].every((n) => text('landmarks-river').includes(n)) && text('boats').includes('!byFirstPier(') && PIER_BOATS.afloat && STAGE.afloat, 'landmarks-river.js and boats.js');
process.exit(failed ? 1 : 0);
