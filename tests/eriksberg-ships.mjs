// The ten ships at Eriksberg's two jetties: each hull in the water, clear of the jetties, of the three-master and of the others; and the small boats of the map keep away from them and from the pontoons.
// No browser or build needed: node tests/eriksberg-ships.mjs
import { ERIKSBERG_SHIPS, byShips } from '../src/landmarks/eriksberg-ships.js';
import { BASIN_STEPS, BREAKWATER, PONTOONS } from '../src/landmarks/eriksberg-pontoons.js';
import { THREE_MASTER } from '../src/landmarks/three-master.js';
import { flatToXZArray, pointInRing } from '../src/core/geo.js';
import { openCity, readLayer } from './lib/sense.mjs';

let failed = 0;
const check = (name, ok, detail) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name} (${detail})`); if (!ok) failed++; };

const { buildings } = readLayer('buildings'), { segments } = readLayer('roads'), { water } = readLayer('water'), { lines } = readLayer('furniture');
const city = openCity({ buildings, segments, water });

/** A pen that only notes the corners it is given. */
const penOf = (points) => {
  const note = (p) => { if (Array.isArray(p) && p.length === 3 && p.every((x) => typeof x === 'number')) points.push(p); else if (Array.isArray(p)) p.forEach(note); };
  const pen = { at() {}, finish() {}, lamp: (u, v, y) => note([u, v, y]), box: (u0, u1, v0, v1, y0, y1) => note([[u0, v0, y0], [u1, v1, y1]]) };
  for (const name of ['tri', 'quad', 'grid', 'beam', 'rope', 'railing', 'poly', 'windows']) pen[name] = (...a) => a.forEach(note);
  pen.prism = (ring, y0, y1) => ring.forEach(([x, y]) => note([[x, y, y0], [x, y, y1]]));
  return pen;
};
const points = [], hulls = ERIKSBERG_SHIPS.build(penOf(points));
check('nothing is drawn at a broken place', points.length > 5000 && points.every((p) => p.every(Number.isFinite)), `${points.length} points`);
check('ten ships', hulls.length === 10, `${hulls.length}`);

const piers = lines.filter((l) => l.c === 'pier').map((l) => flatToXZArray(l.p)), flat = (ring) => ring.flat(), others = [...hulls, THREE_MASTER.build(penOf([]))[0]];
const round = (ring) => ring.flatMap(([e, n], i) => { const [a, b] = ring[(i + 1) % ring.length]; return [0, 0.5].map((t) => [e + (a - e) * t, n + (b - n) * t]); });
const dry = [], ashore = [], together = [];
for (const [i, hull] of hulls.entries()) {
  const edge = round(hull), name = hull[0].map(Math.round).join(' ');
  if (!edge.every(([e, n]) => city.wetAt(e, -n) && !city.buildingsAt(e, -n).length)) dry.push(name);
  if (edge.some(([e, n]) => piers.some((r) => pointInRing(e, -n, r)))) ashore.push(name);
  if (edge.some(([e, n]) => others.some((o, j) => j !== i && pointInRing(e, n, flat(o))))) together.push(name);
}
check('every hull lies in the water, in no house', !dry.length, dry.join(', ') || 'all ten');
check('none lies in a jetty', !ashore.length, ashore.join(', ') || 'all ten');
check('none lies in another, nor in the three-master', !together.length, together.join(', ') || 'all ten');

for (const { name, build } of [PONTOONS, BREAKWATER, BASIN_STEPS]) {
  const drawn = []; build(penOf(drawn));
  check(`${name}: drawn, at no broken place`, drawn.length > 10 && drawn.every((p) => p.every(Number.isFinite)), `${drawn.length} points`);
}
// Higher than its deck is only the gangway, which ends on the quay.
const afloat = []; PONTOONS.build(penOf(afloat));
const inWay = hulls.flat().filter(([e, n]) => !byShips(e, -n)).length + afloat.filter(([e, n, y]) => y < 0.6 && !byShips(e, -n)).length;
check('no small boat moors in a ship or on a pontoon', !inWay, `${inWay} corners unguarded`);
check('elsewhere in the harbour they stay', !byShips(-2905, 690) && !byShips(-2790, 700), 'two places');
process.exit(failed ? 1 : 0);
