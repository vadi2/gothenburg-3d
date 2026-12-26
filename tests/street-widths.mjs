// The streets are as wide as measured (pipeline/street_widths.py), and nothing has taken that away again: the widths, the lanes and the setts are in the data, no
// street changes its width in a square step where nothing joins it, none that is wider than usual runs into a house, and the lines
// and the traffic agree about the lanes. No browser, a second. Usage: node tests/street-widths.mjs
import { driveAt, laneCount, linesOf, ROAD_WIDTH, roadWidth, wornLanes } from '../src/core/road-width.js';
import { E6, STREETS } from '../src/core/beyond-edge.js';
import { distSqToSegment, flatToXZArray } from '../src/core/geo.js';
import { OPEN_CLASSES, solidAt } from '../src/core/passage-search.js';
import { paverStreet, stoneStreet } from '../src/core/street-stone.js';
import { EXTENT } from '../src/ui/map/kinds.js';
import { openCity, readLayer } from './lib/sense.mjs';

let bad = 0;
const check = (what, ok, more = '') => { if (!ok) bad++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${what} ${more}`); };
const STREET = new Set(['primary', 'secondary', 'tertiary', 'residential', 'unclassified']);
const { segments } = readLayer('roads'), streets = segments.filter((s) => s.t === 'road' && STREET.has(s.c) && s.sc !== 'link' && !s.tu);
const metres = ({ p }) => { let l = 0; for (let i = 0; i + 3 < p.length; i += 2) l += Math.hypot(p[i + 2] - p[i], p[i + 3] - p[i + 1]) / 10; return l; };
const km = (list) => list.reduce((sum, s) => sum + metres(s), 0) / 1000;
for (const [key, least] of [['w', 300], ['ln', 75]]) { const l = km(streets.filter((s) => s[key])); check(`streets with "${key}"`, l >= least, `${l.toFixed(0)} km, at least ${least}`); }
{ const l = km(segments.filter(stoneStreet)); check('streets of setts', l >= 8, `${l.toFixed(1)} km, at least 8 (pipeline/street_setts.py)`); } // 10.1 on 25 December
{ const l = km(segments.filter(paverStreet)); check('streets of concrete pavers', l >= 6.5, `${l.toFixed(1)} km, at least 6.5 (pipeline/street_setts.py)`); } // 8.6 on 25 December
{ // 266 km of street side without a pavement and 14.6 km of lanes without a kerb on 25 December (pipeline/no_pavements.py)
  let bare = 0, lanes = 0;
  for (const s of streets) for (let i = 0; i < (s.np?.length ?? 0); i += 2) {
    const long = ((s.np[i + 2] ?? metres(s) * 10) - s.np[i]) / 10000, sides = s.np[i + 1];
    bare += long * ((sides & 1) + (sides >> 1 & 1)); if (sides & 4) lanes += long;
  }
  check('streets without a pavement', bare >= 220 && lanes >= 11, `${bare.toFixed(0)} km of side, at least 220; ${lanes.toFixed(1)} km of lanes without a kerb, at least 11`);
  const at = streets.filter((s) => s.np && !(s.np.length % 2) && s.np.every((v, i) => i % 2 || (v >= 0 && v < metres(s) * 10 && (!i || v > s.np[i - 2]))));
  check('and each says where in order, within its length', at.length === streets.filter((s) => s.np).length);
  const measured = streets.filter((s) => s.pv), paved = measured.reduce((km, s) => km + (metres(s) / 1000) * s.pv.filter(Boolean).length, 0);
  check('pavements are as wide as measured', paved >= 240 && measured.every((s) => s.pv.length === 2 && s.pv.every((w) => !w || (w >= 10 && w <= 42))), `${paved.toFixed(0)} km of side, at least 240, each 1 to 4.2 m`);
}
{ // Where the houses go on beyond the old edge of the map, the streets do too (pipeline/beyond_edge_streets.py). 12.9 and 9.6 km on 25 December
  const beyond = (s, x = s.p[0] / 10, z = -s.p[1] / 10) => (x > EXTENT.maxx + 1 ? 'east' : x < EXTENT.minx - 1 || z > EXTENT.maxz + 1 ? 'south-west' : '');
  for (const [where, least] of [['east', 10], ['south-west', 7]]) { const l = km(streets.filter((s) => beyond(s) === where)); check(`streets beyond the edge in the ${where}`, l >= least, `${l.toFixed(1)} km, at least ${least}`); }
  // outskirts.js leaves these strips to the real streets: without them the ground is bare there. 1.1 km in the smallest, 68 round the E6 on 26 December
  const within = ([x0, z0, x1, z1]) => km(segments.filter((s) => { const x = s.p[0] / 10, z = -s.p[1] / 10; return s.t === 'road' && x >= x0 && x <= x1 && z >= z0 && z <= z1; }));
  const bare = STREETS.filter((area) => within(area) < (area === E6 ? 55 : 0.9));
  check('every strip that has real streets only has them', !bare.length, bare.map((area) => `${area}: ${within(area).toFixed(1)} km`).join('; '));
}

const bays = segments.filter((s) => s.c === 'layby'), LAY_BYS = 220; // 276 on 25 December
check('lay-bys and bus bays (pipeline/lay_bys.py)', bays.length >= LAY_BYS && bays.every((s) => s.w > 25 && s.w < 55), `${bays.length}, at least ${LAY_BYS}`);

// Highways have slopes there (road-taper.js), other streets have not.
const ends = new Map(), steps = [], STEPS = 25; // 15 on 24 December, most where a lane ends; 48 when bridges kept the usual width
for (const s of segments) if (s.t === 'road' && ROAD_WIDTH[s.c] >= 5) for (const e of [0, s.p.length - 2]) { const k = `${s.p[e]},${s.p[e + 1]}`; if (!ends.has(k)) ends.set(k, []); ends.get(k).push(s); }
for (const [k, [a, b, more]] of ends) {
  if (!b || more || a === b || !STREET.has(a.c) || a.c !== b.c || !a.ow !== !b.ow || Math.abs(roadWidth(a) - roadWidth(b)) <= 2) continue;
  const [x, y] = k.split(',');
  steps.push(`${x / 10} ${-y / 10} ${a.n ?? a.c}: ${roadWidth(a)} and ${roadWidth(b)} m`);
}
check('square steps of more than 2 m in the kerb', steps.length <= STEPS, `${steps.length}, at most ${STEPS}: ${steps.join('; ')}`);

const city = openCity({ buildings: readLayer('buildings').buildings, segments, water: readLayer('water').water }), hits = new Map();
{ // Gateways (src/core/passage-search.js): 1,279 streets through houses on 26 December. Where a drive ends at a door the wall is shut, for the bike too.
  const runs = [...city.passages.values()].flatMap((e) => e.runs), stilla = runs.filter(({ p }) => Math.hypot(p[0] + 2870, p[1] - 2535) < 15);
  check('streets through houses have gateways', runs.length >= 1200 && stilla.length > 0 && stilla.every((r) => r.open0 && r.open1), `${runs.length}, at least 1200; ${stilla.length} by Stilla gatan, open at both ends`);
  const closed = [];
  for (const [b, { pieces, runs: gates }] of city.passages) if (!gates.length) {
    const rings = b.r.map(flatToXZArray), deep = (x, z) => solidAt(x, z, rings) && !rings.some((r) => r.some((_, i) => !(i % 2) && distSqToSegment(x, z, r[i], r[i + 1], r[(i + 2) % r.length], r[(i + 3) % r.length]) < 1));
    for (let i = 0; i < pieces.length; i += 5) {
      const [ax, az, bx, bz] = pieces.slice(i, i + 4), n = Math.ceil(Math.hypot(bx - ax, bz - az) / 0.3);
      for (let k = 0; k <= n; k++) if (deep(ax + (bx - ax) * k / n, az + (bz - az) * k / n)) { closed.push(`${ax.toFixed(0)},${az.toFixed(0)}`); break; }
    }
  }
  check('no way of more than 1 m in through the wall of a house without a gateway', !closed.length, closed.join('; '));
}
for (const s of [...streets, ...bays]) {
  if (s.br || s.lv || !(s.w / 10 > (ROAD_WIDTH[s.c] ?? 0))) continue;
  for (let i = 0; i + 3 < s.p.length; i += 2) {
    const ax = s.p[i] / 10, az = -s.p[i + 1] / 10, dx = s.p[i + 2] / 10 - ax, dz = -s.p[i + 3] / 10 - az, l = Math.hypot(dx, dz), off = s.w / 20 - 0.1;
    for (let d = 0; d <= l; d += 2) for (const side of [-1, 1]) {
      const x = ax + (dx * d - dz * off * side) / l, z = az + (dz * d + dx * off * side) / l;
      for (const h of city.buildingsAt(x, z)) if (!h.b.mh && !OPEN_CLASSES.has(h.b.c) && !city.passages.has(h.i)) hits.set(h, `${x.toFixed(0)} ${z.toFixed(0)} ${s.n ?? s.c}`);
    }
  }
}
check('wide streets that run into a house', !hits.size, `${hits.size}: ${[...hits.values()].slice(0, 8).join('; ')}`);

const lines = (s) => linesOf(s).map((l) => +l.off.toFixed(2)).join(), wide = (w, more) => ({ t: 'road', c: 'secondary', p: [0, 0, 1000, 0], w: w * 10, ...more });
check('one lane has no line down its middle', lines(wide(5.5, { ow: 1 })) === '');
check('two lanes one way have one line', lines(wide(7.8, { ow: 1, ln: 2 })) === '0');
check('no more lanes than fit', laneCount(wide(5.5, { ln: 3 })) === 2);
const onPaint = streets.filter((s) => (s.ow ? wornLanes(s).at : [driveAt(s)]).some((at) => linesOf(s).some((l) => Math.abs(l.off - at) < 0.9)));
check('nobody drives on the line between two lanes', !onPaint.length, onPaint.slice(0, 5).map((s) => s.n ?? s.c).join('; '));
const over = streets.filter((s) => s.w && !s.ow && driveAt(s) + 0.9 > roadWidth(s) / 2 + 0.2);
check('cars keep off the pavement', !over.length, over.slice(0, 5).map((s) => s.n ?? s.c).join('; '));
process.exit(bad ? 1 : 0);
