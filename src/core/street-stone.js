// Which stone lies where, after docs/reference/streets-and-paving.md. No three.js or ctx: the workers use this too.
// The names are streets seen in photos or named in the city's paving policy; the outline of the inner city is an estimate.
import { distSqToSegment, flatToXZArray, pointInRing } from './geo.js';
import { KUGGEN_MIDDLE } from './kuggen-paving.js';
import { PIER_MIDDLE } from './pier-paving.js';
import { roadWidth } from './road-width.js';
import { hasNet } from './square-nets.js';
import { Grid } from './spatial.js';

const HAGA = new Set(['Haga Nygata', 'Haga Östergata', 'Kaponjärgatan', 'Frigångsgatan', 'Bergsgatan', 'Mellangatan', 'Västra Skansgatan', 'Östra Skansgatan', 'Skolgatan']);
const SQUARES = new Set(['Kungstorget']); // seen in the photo that the setts in arcs are made from
const DARK = new Set(['Magasinsgatan', 'Vallgatan']); // where the map says setts: south of Södra Larmgatan, Magasinsgatan is an ordinary street of asphalt on the city's aerial photo of 2025
const SLABS = new Set(['Kungsgatan', 'Postgatan', 'Köpmansgatan']); // large slabs in rows, where they are for walking only
export const WIDE = new Set(['Kungsportsavenyen']); // footways of some 15 m, paved in strips from the kerb to the houses
// Red of the vertex colour: tells street-surfaces.js which setts these are. Other paving has up to 0.49, bunkers over 0.65.
export const STONE_RED = { rows: 0.501, pavers: 0.508, paversRed: 0.511, paversSand: 0.514, liseberg: 0.517, dark: 0.52, haga: 0.55, quay: 0.57, torg: 0.58, arena: 0.6, slabs: 0.61, kuggen: 0.618, stigberg: 0.627, pier: 0.635, net: 0.641, arsenal: 0.648 };

/** Kronhuset, the old arsenal: the middle of the house, the way it runs (a unit vector) and half its depth, as in landmarks/kronhuset.js. Its yard is laid by street-surfaces.js. */
export const ARSENAL = { x: -187.6, z: -73.1, ux: 0.9583, uz: -0.2857, half: 7.55 };
/** A place in metres along the house from its door, and out from its front. */
export const fromArsenal = (x, z) => { const dx = x - ARSENAL.x, dz = z - ARSENAL.z; return [dx * ARSENAL.ux + dz * ARSENAL.uz, dz * ARSENAL.ux - dx * ARSENAL.uz - ARSENAL.half]; };
export const inArsenalYard = (x, z) => { const [along, out] = fromArsenal(x, z); return Math.abs(along) < 26 && out > 0 && out < 22; };

/** For walking only: mapped as such, or with a sign that closes it to cars (pipeline/street_access.py).
 * Closed 'unclassified' roads are links across car parks and squares, not streets to stroll in. */
export const walkingOnly = (s) => s.c === 'pedestrian' || (s.no === 1 && (s.c === 'residential' || s.c === 'living_street'));

const NOT_LAID = new Set(['footway', 'path', 'steps', 'service', 'track', 'cycleway']), NOT_DRIVEN = new Set(['footway', 'path', 'steps', 'pedestrian', 'bridleway', 'track', 'cycleway']);
/** Between Kyrkogatan and Drottninggatan the setts reach from wall to wall also where the map has an ordinary street (docs/reference/kvarteret-varnamo.md). */
const WALL_TO_WALL = new Set(['Drottninggatan', 'Kyrkogatan']);
/** Does the map say that the carriageway of s is made of setts? See pipeline/street_setts.py. */
export const stoneStreet = (s) => s.t === 'road' && s.s === 2 && !NOT_DRIVEN.has(s.c);
const PAVERS = { 4: 'pavers', 5: 'paversRed', 6: 'paversSand' };
/** The same for concrete pavers: a name in STONE_RED for their colour, or null. */
export const paverStreet = (s) => (s.t === 'road' && !NOT_DRIVEN.has(s.c) && PAVERS[s.s]) || null;
/** Paved like that from wall to wall, without a kerb: where the map says that people walk in the street, and in the red-brown one, as the aerial photo shows. */
const paverYard = (s) => !walkingOnly(s) && (s.c === 'living_street' || s.s === 5) && s.c !== 'service' ? paverStreet(s) : null;
/** STONE_RED of a carriageway, 0 for asphalt. */
export const carriagewayRed = (s) => (stoneStreet(s) ? STONE_RED.rows : STONE_RED[paverStreet(s)] ?? 0);
/** One of those where cars and people share the paving from wall to wall. */
export const sharedStreet = (s) => !!paverYard(s) || sharedSetts(s);
const sharedSetts = (s) => stoneStreet(s) && !!s.n && !HAGA.has(s.n) && !SQUARES.has(s.n) && !DARK.has(s.n) && !walkingOnly(s) && (s.c === 'living_street' || WALL_TO_WALL.has(s.n));

/**
 * What street s (a segment of the roads layer) is laid with from wall to wall: 'haga' or 'dark' setts, 'slabs',
 * 'mixed', setts in the middle and slabs at the sides, or concrete pavers in one of three colours. Null for streets with a carriageway and a kerb: it may be of setts or pavers too, see carriagewayRed.
 */
export function settStreet(s) {
  if (s.t !== 'road' || NOT_LAID.has(s.c)) return null;
  const pavers = paverYard(s);
  if (pavers || !s.n) return pavers;
  if (sharedSetts(s)) return 'dark';
  const kind = HAGA.has(s.n) || SQUARES.has(s.n) ? 'haga' : DARK.has(s.n) && s.s === 2 ? 'dark' : !walkingOnly(s) ? null : SLABS.has(s.n) ? 'slabs' : 'mixed';
  const n = s.p.length;
  return kind && (inInnerCity(s.p[0] / 10, -s.p[1] / 10) || inInnerCity(s.p[n - 2] / 10, -s.p[n - 1] / 10)) ? kind : null;
}

/** Returns fn(x, z): is this on the paving of a street for walking only? It ends square, as the paving is drawn, but where another such street goes on. segments: the roads layer. */
export function walkingArea(segments) {
  const grid = new Grid(20), streets = segments.filter((s) => s.t === 'road' && !s.tu && walkingOnly(s) && settStreet(s)), at = new Map(); // corner -> how many streets have it
  for (const { p } of streets) for (const k of new Set(corners(p))) at.set(k, (at.get(k) ?? 0) + 1);
  for (const s of streets) {
    const xz = flatToXZArray(s.p), r = roadWidth(s) / 2, n = xz.length, ks = corners(s.p), tips = []; // its own ends: x, z and a point the street comes from
    if (at.get(ks[0]) === 1) tips.push(xz.subarray(0, 4));
    if (at.get(ks.at(-1)) === 1) tips.push([xz[n - 2], xz[n - 1], xz[n - 4], xz[n - 3]]);
    for (let i = 0; i + 3 < n; i += 2) {
      const [ax, az, bx, bz] = xz.subarray(i, i + 4);
      grid.insert([ax, az, bx, bz, r * r, tips], Math.min(ax, bx) - r, Math.min(az, bz) - r, Math.max(ax, bx) + r, Math.max(az, bz) + r);
    }
  }
  const past = (x, z, r2) => ([ex, ez, fx, fz]) => (x - ex) * (fx - ex) + (z - ez) * (fz - ez) < 0 && (x - ex) ** 2 + (z - ez) ** 2 < r2;
  return (x, z) => grid.at(x, z).some(([ax, az, bx, bz, r2, tips]) => distSqToSegment(x, z, ax, az, bx, bz) < r2 && !tips.some(past(x, z, r2)));
}
const corners = (p) => Array.from({ length: p.length / 2 }, (_, i) => `${p[2 * i]},${p[2 * i + 1]}`);

const INNER = [-1650, 700, -900, 600, -450, 60, 200, -150, 480, 50, 520, 400, 1000, 1000, 700, 1350, 0, 1350, -300, 1250, -600, 1700, -950, 1750, -1250, 1200, -1650, 1050];
/** Inside Vallgraven, Haga, Vasastaden, Lorensberg, Linné and Långgatorna: footways with lines of granite slabs between setts. */
export const inInnerCity = (x, z) => pointInRing(x, z, INNER);

/** Gustaf Adolfs torg, up to just outside its bollards. */
const TORGET = [-43, -4, 33, -25, 48, 28, -28, 50];
export const onTorget = (x, z) => pointInRing(x, z, TORGET);

/** The middles of Bältespännarparken, Brunnsparken, the square by the fish market, Slussplatsen with its quay and Masthuggstorget: grey setts in arcs. */
export const GREY_ARCS = [[314.2, 449.8], [141.2, 43.1], [-651.7, 536.3], [400.2, -12.5], [-1405.4, 918.6]];
/** Liseberg's paving as the map has it, a middle per piece: the floor between the houses, that before the gate, that on the hill and three small ones south of the pool. */
const LISEBERG = [[1558.4, 1384.6], [1444.5, 1136.7], [1506.2, 1498.3], [1591.8, 1248.7], [1568.5, 1250.5], [1605.4, 1262.6]];
/** Lindholmsplatsen round Kuggen has dark slabs with white lines, Kungstorget has setts in arcs, Gustaf Adolfs torg, Packhuskajen with the square behind it and the end of Stora Nygatan by the moat have red-brown setts, Bältespännarparken, Brunnsparken and the square by the fish market grey ones, Stenpiren slabs with dark bands, the floor in front of Scandinavium long narrow slabs, Kronhuset's yard setts and cobbles, Stigbergstorget setts with squares of cobbles, round its kiosks and before the park hotel plain slabs, Liseberg pinkish pavers, the round place at Vasaplatsen setts in rows. ring: the outline of a square, x, z in metres. */
export function squareRed(ring, red) {
  let x = 0, z = 0;
  for (let i = 0; i < ring.length; i += 2) { x += ring[i]; z += ring[i + 1]; }
  const at = (cx, cz) => Math.hypot((x * 2) / ring.length - cx, (z * 2) / ring.length - cz) < 12;
  return at(21, 14) ? STONE_RED.torg : at(120, 444.7) ? STONE_RED.haga : GREY_ARCS.some((m) => at(...m)) ? STONE_RED.dark : at(-431, -123) || at(-351.5, -236) || at(457.2, 61.8) ? STONE_RED.quay : at(...PIER_MIDDLE) ? STONE_RED.pier : at(...KUGGEN_MIDDLE) ? STONE_RED.kuggen : at(-1944.4, 935.4) ? STONE_RED.stigberg : at(-1981.5, 940) || at(1560.7, 1706.9) || at(1533.8, 1733.3) ? STONE_RED.slabs : at(1222, 823) ? STONE_RED.arena : at(-182, -55) ? STONE_RED.arsenal : LISEBERG.some((m) => at(...m)) ? STONE_RED.liseberg : at(174.5, 880.2) ? STONE_RED.rows : hasNet((x * 2) / ring.length, (z * 2) / ring.length) ? STONE_RED.net : red;
}
