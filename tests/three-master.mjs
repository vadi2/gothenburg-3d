// The three-masted ship at Pier 4: afloat, clear of the pier and its street, as long, wide and high as the real one, gangways on the pier.
// No browser or build needed: node tests/three-master.mjs
import { THREE_MASTER as SHIP } from '../src/landmarks/three-master.js';
import { flatToXZArray, pointInRing } from '../src/core/geo.js';
import { openCity, readLayer } from './lib/sense.mjs';

let failed = 0;
const check = (name, ok, detail) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name} (${detail})`); if (!ok) failed++; };

const { buildings } = readLayer('buildings'), { segments } = readLayer('roads'), { water } = readLayer('water'), { lines } = readLayer('furniture');
const city = openCity({ buildings, segments, water });

// A pen that only notes where it is asked to draw: in the ship's own frame, u to the bow, v to port, y up from the water.
const points = [], note = (p) => { if (Array.isArray(p) && p.length === 3 && p.every((x) => typeof x === 'number')) points.push(p); else if (Array.isArray(p)) p.forEach(note); };
const pen = new Proxy({}, { get: (_, name) => (...a) => { if (name !== 'at') a.forEach(note); } });
const [side, ...ways] = SHIP.build(pen);
check('nothing is drawn at a broken place', points.length > 5000 && points.every((p) => p.every(Number.isFinite)), `${points.length} points`);
const span = (i, of = points) => [Math.min(...of.map((p) => p[i])), Math.max(...of.map((p) => p[i]))];
const high = span(2)[1], out = span(0)[1];
check('the rig stands about 40.5 m above the water', Math.abs(high - 40.5) < 0.5, `${high.toFixed(1)} m`);

const c = Math.cos(SHIP.angle), k = Math.sin(SHIP.angle), local = side.map(([e, n]) => [(e - SHIP.e) * c + (n - SHIP.n) * k, (n - SHIP.n) * c - (e - SHIP.e) * k]);
const [u0, u1] = span(0, local), [v0, v1] = span(1, local);
check('the hull is about 41 m long and 11 m wide', Math.abs(u1 - u0 - 40.9) < 1.5 && Math.abs(v1 - v0 - 11) < 0.6, `${(u1 - u0).toFixed(1)} x ${(v1 - v0).toFixed(1)} m`);
check('with the bowsprit she is 50 to 58 m long', out - u0 > 50 && out - u0 < 58, `${(out - u0).toFixed(1)} m`);

// The pier of the map that she lies at, and the way along it.
const piers = lines.filter((l) => l.c === 'pier').map((l) => flatToXZArray(l.p)), onPier = ([e, n]) => piers.some((r) => pointInRing(e, -n, r));
const along = side.flatMap(([e, n], i) => { const [a, b] = side[(i + 1) % side.length]; return [0, 0.5].map((t) => [e + (a - e) * t, n + (b - n) * t]); });
check('the hull lies in the water, clear of the pier', along.every((p) => city.wetAt(p[0], -p[1]) && !onPier(p)), `${along.length} places round it`);
check('no house and no street under the hull', along.every(([e, n]) => !city.buildingsAt(e, -n).length && !city.linesAt(e, -n).length), `${along.length} places`);
for (const [i, w] of ways.entries()) {
  const foot = [(w[0][0] + w[1][0]) / 2, (w[0][1] + w[1][1]) / 2];
  check(`gangway ${i + 1} ends on the pier`, onPier(foot) && !city.buildingsAt(foot[0], -foot[1]).length, foot.map((x) => x.toFixed(1)).join(', '));
  check(`gangway ${i + 1} leaves the way along the pier free`, w.every(([e, n]) => !city.linesAt(e, -n).length), '4 corners');
}
process.exit(failed ? 1 : 0);
