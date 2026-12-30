// Linnégatan 9 to 11, 1898 by O. W. Nilsson: two houses behind one front of red brick, 62 m long and the same from both ends. Seven rows of
// windows, an oriel, the raised middle with its high roof, the second oriel, seven rows again; a tall turret on the north corner, a small one on the south.
// The plan follows the map outlines, simplified in the yard. The order of the front is measured in the photograph of the city museum's survey, the north
// corner is read off the city's planning papers of 2012, the roof off the city's aerial pictures. Known from no picture, so guesses: the doors to
// Linnégatan, the windows of the south bay and all yards. Names and signs are left out.
import { paint } from '../../core/landmark-kit.js';
import { around, awning, corner, onto, shop } from './corner-turrets.js';
import { edges, inset } from './facade.js';
import { front, spread, yard } from './haga-corners.js';
import { counter } from './haga-dragonen.js';
import { edge } from './linne-row.js';
import { corbels } from './masonry.js';
import { at, balcony } from './school-jarntorget.js';

const brick = (h) => paint(h, 'brick'), sheet = (h) => paint(h, 'copper'), flat = (h) => paint(h, 0);
const WALL = brick('#a5705e'), DEEP = brick('#8c6154'), LINE = brick('#b7a595'), CHIMNEY = brick('#93695d'), FOOT = paint('#8d8780', 'granite'), OAK = paint('#62452f', 'wood');
const CAP = sheet('#7d4640'), RED = sheet('#8f5a53'), SASH = flat('#2f3436'), IRON = flat('#2b2e30'), DARK = flat('#17181a'), CANVAS = flat('#8e2f2a');

const O = [-932, 1020], from = (ring) => ring.map(([x, z]) => [x - O[0], z - O[1]]);
const RING = from([[-949.05, 1080.2], [-930.9, 1021.2], [-934, 1017.3], [-962.8, 1022.8], [-960.4, 1034.5], [-947.3, 1032.3], [-959.5, 1071.8], [-969.2, 1073.6], [-966.9, 1085.5], [-951.9, 1082.7]]);
const WING = from([[-961.7, 1076.6], [-966.4, 1054.5], [-972.4, 1055.8], [-968.45, 1077.5]]); // into the yard along the neighbour's
const ALL = edges(RING), [EAST, NOSE, NORTH, , YARD_N, YARD_E, YARD_S, , SOUTH, TIP] = ALL, PARTY = [3, 7];

const EAVE = 22, RIDGE = 25.9, SILL = [2.9, 6.75, 10.6, 14.45, 18.3], FIRST = 5.8, TOP = 17.4, ATTIC = 26.4, HAT = 30, SHOPS = 4.3; // m over the footway at the north corner
// Along Linnégatan, measured from the south end.
const MID = EAST.len - 30.6, HALF = 4.8, ORIEL = 8, ROWS = Array.from({ length: 7 }, (_, i) => 12.4 + i * 2.6);
const EASTERN = [...ROWS.map((d) => MID - d).reverse(), ...ROWS.map((d) => MID + d)], SOUTHERN = [1.9, 4.5, 7.1, 9.7, 12.3];

export default [
  { name: 'Fjärde Långgatan, house with the spire', at: [-938, 1027], also: [[-950, 1068]], origin: O, heading: 0, door: [0, -3.5], build,
    shops: [counter(EAST, [EASTERN[0], EASTERN[2]], EASTERN[1], SHOPS, EAVE), counter(SOUTH, [SOUTHERN[0], SOUTHERN[2]], SOUTHERN[1], SHOPS, EAVE, true)] },
];

const o = { frame: SASH, bar: SASH, bars: [1, 1], fw: 0.06, out: 0.015, depth: 0.22, arch: 0.2, lit: 0.4 };
const COURSES = SILL.flatMap((y, k) => (k ? [y + 0.14, y + 1.55] : [y + 1.2]));
/** What runs round the whole house, bays included: [from, to, how far out, colour]. */
const BANDS = [[FIRST, FIRST + 0.15, 0.12, DEEP], [FIRST + 0.15, FIRST + 0.4, 0.24, DEEP], [TOP, TOP + 0.15, 0.08, DEEP], [TOP + 0.15, TOP + 0.31, 0.16, DEEP], [EAVE - 0.85, EAVE - 0.75, 0.08, DEEP], [EAVE - 0.3, EAVE - 0.14, 0.34, DEEP], [EAVE - 0.14, EAVE, 0.46, RED]];
const cornice = (f, e) => corbels(f, e, EAVE - 0.7, DEEP, { pitch: 0.36, w: 0.17, h: 0.4, d: 0.24 });
const up = ([x, z], y) => [x, y, z];

/** Roof with a ridge: a slope over every wall, but an upright brick gable over those numbered `party`, where a neighbour stands. */
function ridged(p, f, ring, party, deep, y0, y1) {
  const all = edges(ring), by = (d) => inset(ring, (i) => (party.includes(i) ? 0 : d)), low = by(-0.44), high = by(deep), d = deep + 0.44;
  all.forEach((e, i) => { const j = (i + 1) % all.length, wall = party.includes(i), top = wall ? y1 - 0.05 : y1; f.quad(wall ? WALL : RED, up(low[i], y0), up(low[j], y0), up(high[j], top), up(high[i], top), wall ? [e.n[0], 0, e.n[1]] : [e.n[0] * (y1 - y0), d, e.n[1] * (y1 - y0)]); });
  p.prism(high, y1 - 0.05, y1, RED, RED);
}

/** One window of an upper floor, `k` = which. */
function light(F, t, k, w = 1.12) {
  const y = SILL[k], h = k ? 2.15 : 2.25; F.window(t, y, w, h, o); F.block(t, w + 0.28, y - 0.14, y, 0.1, DEEP);
  if (k === 1 || k === 2) F.hood(t, y + h + 0.1, w + 0.38, DEEP, 'arc', 0.16); else F.block(t, 0.26, y + h - 0.02, y + h + 0.26, 0.07, DEEP);
}
/** Gateway into the house, in a frame of stone. */
function gate(p, F, t, top = 5) { const y = p.ground(...at(F.e, t)) + 0.08; F.window(t, y, 1.7, top - y, { ...o, arch: true, frame: FOOT, fw: 0.3, out: 0.12, glass: OAK, bar: OAK, bars: [1, 3], door: true }); }
/** Shop windows and a glass door from the footway up, for a `counter` at the same places. */
function shopfront(p, F, ts, door) {
  for (const t of ts) { const y = p.ground(...at(F.e, t)) + 0.5; F.window(t, y, 1.9, SHOPS - y, { ...o, arch: false, fw: 0.09, bars: [1, 0], lit: 0.85, shop: true }); }
  const y = p.ground(...at(F.e, door)) + 0.06; F.window(door, y, 1.2, SHOPS - y, { ...o, arch: false, fw: 0.09, bars: [0, 1], lit: 0.85, shop: true });
}
/** Two windows wide and three floors high, on brackets; a balcony on top. */
function oriel(f, t) {
  const n = EAST.n, w = 4.6, d = 0.85, P = (u) => at(EAST, t + u).map((v, i) => v + n[i] * d), e = edge(P(-w / 2), P(w / 2)), F = front(f, e), S = front(f, EAST), y0 = FIRST + 0.05, y1 = TOP + 0.05;
  S.block(t, w, y0 - 0.17, y0, d - 0.15, DEEP); for (const u of [-2.05, 2.05]) { S.block(t + u, 0.36, y0 - 0.75, y0 - 0.17, 0.55, DEEP); S.block(t + u, 0.36, y0 - 1.25, y0 - 0.75, 0.28, DEEP); }
  S.block(t, w, y0 + 0.1, y1, d, WALL); S.block(t, w + 0.2, y0, y0 + 0.35, d + 0.12, DEEP); S.block(t, w + 0.2, y1, y1 + 0.3, d + 0.12, DEEP);
  for (const u of [-1.15, 1.15]) for (const k of [1, 2, 3]) light(F, w / 2 + u, k);
  F.lines(COURSES.filter((y) => y > FIRST && y < TOP), 0.11, LINE);
  balcony(f, ...at(EAST, t), n, y1 + 0.31, w / 2, d, DEEP, IRON, DEEP, false);
  for (const u of [-1.15, 1.15]) light(S, t + u, 4);
}

/** Bay of eight sides over the corner between two fronts, with a turret on it. `open`: loggias in the faces that look out, as on the north corner. `least`: how far a face looks out if it has windows. */
function bay(p, f, a, b, { back, r, open, least }) {
  const c = corner(a, b, back), A = around(p, c, 8);
  A.stack([[r - 1.4, FIRST - 1.6], [r - 0.7, FIRST - 0.8], [r + 0.15, FIRST]], FOOT); f.walls(A.ring(r), FIRST, EAVE + 0.2, WALL); for (const [y0, y1, d, hex] of BANDS) f.band(A.ring(r), y0, y1, d, hex);
  A.faces(r, least, (e, q) => {
    const F = front(f, e), m = e.len / 2; cornice(f, e);
    for (const y of SILL.slice(1)) {
      if (open && q > 0.6) { F.window(m, y + 0.3, 1.4, 2.25, { ...o, frame: DEEP, bar: DEEP, bars: [0, 0], depth: 0.9, arch: y > TOP ? false : 0.3, glass: DARK, door: false }); F.block(m, 1.56, y + 0.16, y + 0.3, 0.12, FOOT); F.block(m, 1.2, y - 0.5, y - 0.05, 0.05, DEEP); } else F.window(m, y, open ? 0.6 : 0.8, 2.15, { ...o, bars: [0, 1] });
    }
    F.lines(COURSES.slice(1), 0.11, LINE);
  });
  return { c, A };
}
/** The turret's windows, from `y`; on the south one not at the back, where the roof climbs over them. */
const lights = (f, A, r, least, y, w, h) => A.faces(r, least, (e, q, m) => f.window(...m, ...e.n, y, w, h, { ...o, bars: [0, 1], lit: 0.3 }));

function northTurret(p, f) {
  const { c, A } = bay(p, f, EAST, NORTH, { back: 2.75, r: 2.3, open: true, least: -0.2 }), T0 = EAVE + 0.95, T1 = EAVE + 4, r = 1.95;
  A.stack([[2.6, EAVE], [r + 0.1, T0]], CAP); f.walls(A.ring(r), T0 - 0.2, T1, WALL); for (const [y0, y1, d] of [[T0, T0 + 0.18, 0.1], [T1 - 0.75, T1 - 0.6, 0.06], [T1 - 0.25, T1, 0.22]]) f.band(A.ring(r), y0, y1, d, DEEP);
  lights(f, A, r, -2, T0 + 0.5, 0.62, 1.5);
  A.stack([[r + 0.55, 0], [r + 0.35, 0.35], [r, 0.6], [r - 0.02, 1], [1.62, 1.65], [1.0, 2.1], [0.68, 2.25], [0.64, 3.15], [1.0, 3.3], [0.82, 3.65], [0.42, 4.3], [0.16, 5.8], [0.05, 6.1]].map(([q, y]) => [q, T1 + y]), CAP);
  A.faces(0.66, -2, (e, q, m) => { const P = onto(...m, e.n); f.quad(DARK, P(-0.14, T1 + 2.4, 0.03), P(0.14, T1 + 2.4, 0.03), P(0.14, T1 + 3.05, 0.03), P(-0.14, T1 + 3.05, 0.03), [e.n[0], 0, e.n[1]]); });
  p.limb([c.x, T1 + 6, c.z], [c.x, T1 + 8.3, c.z], 0.04, 0.025, IRON, 5); p.ball(0.2, IRON, c.x, T1 + 6.9, c.z);
  for (const s of [1, -1]) f.tri(IRON, [c.x, T1 + 7.7, c.z], [c.x, T1 + 8.25, c.z], [c.x + 0.75, T1 + 7.85, c.z], [0, 0, s]);
}
function southTurret(p, f) {
  const { c, A } = bay(p, f, SOUTH, EAST, { back: 1.75, r: 1.95, open: false, least: 0.3 }), T0 = EAVE + 0.7, T1 = EAVE + 3.1, r = 1.45;
  A.stack([[2.25, EAVE], [r + 0.1, T0]], CAP); f.walls(A.ring(r), T0 - 0.2, T1, WALL); f.band(A.ring(r), T0, T0 + 0.15, 0.08, DEEP); f.band(A.ring(r), T1 - 0.2, T1, 0.16, DEEP);
  lights(f, A, r, -0.3, T0 + 0.45, 0.5, 1.3);
  A.stack([[r + 0.4, 0], [r + 0.2, 0.3], [r - 0.15, 0.6], [0.95, 1.2], [0.4, 1.9], [0.14, 3], [0.05, 3.4]].map(([q, y]) => [q, T1 + y]), CAP);
  p.limb([c.x, T1 + 3.3, c.z], [c.x, T1 + 4.7, c.z], 0.035, 0.02, IRON, 5); p.ball(0.14, IRON, c.x, T1 + 3.9, c.z);
}

/** The raised middle: another floor above the eaves, and a steep roof with a flat, glazed top. */
function middle(p, f) {
  const F = front(f, EAST), n = EAST.n, Q = (t, d) => at(EAST, t).map((v, i) => v - n[i] * d), rect = (s, d0, d1) => [Q(MID - HALF + s, d0), Q(MID + HALF - s, d0), Q(MID + HALF - s, d1), Q(MID - HALF + s, d1)];
  const box = rect(0, 0, 9.5), top = rect(2.3, 2.3, 7.2);
  f.walls(box, EAVE - 0.4, ATTIC, WALL); f.band(box, ATTIC - 0.55, ATTIC - 0.4, 0.1, DEEP); f.band(box, ATTIC - 0.2, ATTIC, 0.3, DEEP);
  for (const u of [-3, 0, 3]) { for (const y of SILL.slice(1)) light(F, MID + u, SILL.indexOf(y), 1.5); F.window(MID + u, EAVE + 0.85, 1.5, 2.3, { ...o, arch: true }); F.block(MID + u, 1.8, EAVE + 0.7, EAVE + 0.84, 0.12, DEEP); }
  f.slope(p.grow(box, 0.35), top, ATTIC, HAT, RED); p.prism(top, HAT - 0.05, HAT, RED, RED);
  const glass = rect(3.2, 3.2, 6.3); f.walls(glass, HAT, HAT + 0.35, CAP); p.prism(glass, HAT + 0.3, HAT + 0.36, CAP, flat('#8fa3ad'));
}

function build(p, f, drop) {
  f.walls(RING, -drop, 2.1, FOOT); f.walls(RING, 2.1, EAVE, WALL); f.band(RING, 2.1, 2.4, 0.08, FOOT); for (const [y0, y1, d, hex] of BANDS) f.band(RING, y0, y1, d, hex);
  f.walls(WING, -drop, EAVE, WALL); for (const [y0, y1, d, hex] of BANDS.slice(-2)) f.band(WING, y0, y1, d, hex);
  const low = (F, t) => { light(F, t, 0); shop(p, F, t, 1.6, 1.85, { ...o, arch: false, bars: [1, 0] }, -0.6); };
  const dormer = (e, t) => { const [x, z] = at(e, t); f.dormer(x - e.n[0] * 0.5, z - e.n[1] * 0.5, ...e.n, EAVE + 0.75, 1, 1.15, 2.2, CAP, RED, { ...o, arch: 0.35, rise: 0.3, sill: 0.1, trim: 0.25, frame: CAP }); };
  { const F = front(f, EAST);
    middle(p, f); for (const s of [-1, 1]) oriel(f, MID + s * ORIEL);
    EASTERN.forEach((t, i) => { if (i > 2) low(F, t); for (const k of [1, 2, 3, 4]) light(F, t, k); });
    gate(p, F, MID); for (const u of [-3, 3]) low(F, MID + u);
    gate(p, F, MID - ORIEL, 4.6); for (const u of [-1.15, 1.15]) low(F, MID + ORIEL + u);
    shopfront(p, F, [EASTERN[0], EASTERN[2]], EASTERN[1]);
    for (const s of [-1, 1]) { for (let d = 12.2; d < 29.5; d += 4) dormer(EAST, MID + s * d); F.drain(MID + s * 5.25, -drop, EAVE - 0.9, CAP, 0.24); F.keep(MID + s * ORIEL - 2.3, MID + s * ORIEL + 2.3, FIRST - 0.2, TOP + 0.5); }
    F.lines(COURSES, 0.11, LINE); cornice(f, EAST); }
  { const F = front(f, NORTH);
    spread(1.7, NORTH.len - 0.3, 11).forEach((t, i) => { if (i === 5) gate(p, F, t); else low(F, t); for (const k of [1, 2, 3, 4]) light(F, t, k); if (i % 2) dormer(NORTH, t); });
    F.lines(COURSES, 0.11, LINE); cornice(f, NORTH); F.drain(NORTH.len - 0.25, -drop, EAVE - 0.9, CAP, 0.24); }
  { const F = front(f, SOUTH);
    SOUTHERN.forEach((t, i) => { if (i > 2) low(F, t); for (const k of [1, 2, 3, 4]) light(F, t, k); if (i % 2 === 0) dormer(SOUTH, t); });
    shopfront(p, F, [SOUTHERN[0], SOUTHERN[2]], SOUTHERN[1]); awning(f, at(SOUTH, SOUTHERN[1]), SOUTH.n, 7, 3.4, 4.35, 1.3, CANVAS);
    F.lines(COURSES, 0.11, LINE); cornice(f, SOUTH); F.drain(0.25, -drop, EAVE - 0.9, CAP, 0.24); }
  for (const e of [NOSE, TIP]) { const y = p.ground(...at(e, e.len / 2)) + 0.06; front(f, e).window(e.len / 2, y, 1.4, 2.7, { ...o, arch: 0.3, glass: OAK, bar: OAK, door: true, frame: FOOT, fw: 0.16, out: 0.06 }); }

  const [side, end] = edges(WING); // the first 5 m of its side lie within the house
  yard(f, [YARD_N, YARD_E, YARD_S, edge(at(side, 5), side.b), end], [0, 1, 3, 4], SILL, o); for (const y of SILL) f.row(edge(YARD_S.a, at(YARD_S, 2.4)), 1, y, 1.05, 1.7, o);
  ridged(p, f, RING, PARTY, 4.2, EAVE - 0.02, RIDGE); ridged(p, f, WING, [2], 2.4, EAVE - 0.02, RIDGE - 1.2);
  for (const [x, z] of [[-938.5, 1031], [-942.5, 1040], [-945, 1023.5], [-954.5, 1026], [-950, 1063], [-953, 1073], [-960, 1078.5]]) f.chimney(x - O[0], z - O[1], RIDGE - 0.8, RIDGE + 1.7, 1.2, 0.8, CHIMNEY);
  northTurret(p, f); southTurret(p, f);
}
