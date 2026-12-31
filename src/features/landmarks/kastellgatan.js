// Kastellgatan from Risåsgatan down to Skanstorget: the brick houses of the block Batteriet on the right, and the corset factory of 1898 on its terrace on the left.
// Read off two photos of the street in the city's report on Skanstorget, 2022 (skanstorget-report in docs/reference/photos.md): the walls, arches, ground floors and window axes of five fronts, scaled along them in perspective by the widths on
// the map; the balconies and where their stacks hang; the factory's stripes, its lower corner and the wall of its terrace. Read off its first drawing, by Gustaf Wickman (city museum's programme): seven bays, windows, blind panels, ledges.
// Read off a photo of Skolgatan in the same report: the corner house's front on the square as far as 15 m from the corner, its balconies and pointed roof.
// Read off the city's aerial photo of 2025: where one house ends and the next begins, the colours and slopes of the roofs, the factory's saw-tooth roof. Heights of the eaves: the city's survey.
// Guesses: the third house from the square, the front on Risåsgatan, the square front's eastern end, what the camera cuts off of the first floors, the factory's sides and back, the windows and walls of all yards. Signs are left out.
// The yard behind Risåsgatan and Kastellgatan: which wings stand there, their eaves, the three round bays and the chimneys are the city's survey and its aerial photo of 2025.
import { pointInRing } from '../../core/geo.js';
import { paint } from '../../core/landmark-kit.js';
import { bow } from './barken-west.js';
import { onto } from './corner-turrets.js';
import { eaves } from './facade.js';
import { front, spread } from './haga-corners.js';
import { counter } from './haga-dragonen.js';
import { foot } from './haga-kanonen.js';
import { door, low, shell } from './linne-east.js';
import { edge, ledge, off } from './linne-row.js';
import { at, balcony } from './school-jarntorget.js';

const flat = (h) => paint(h, 0), brick = (h) => paint(h, 'brick'), sheet = (h) => paint(h, 'copper'), plaster = (h) => paint(h, 'ochre');
const IRON = flat('#25282a'), SLAB = flat('#b8b5ac'), STONE = paint('#a39c91', 'granite'), PALE = paint('#c4bfb4', 'granite'), YARD = plaster('#d6ccae'), OAK = paint('#8a5f38', 'wood'), DARKOAK = paint('#4a2f25', 'wood'), CHIM = brick('#a57a68'), BOX = flat('#dcd9d0'), UP = [0, 1, 0];
const O = [-612, 1350], V = ([x, z], y) => [x, y, z], place = ([x, z]) => [x - O[0], z - O[1]], ringOf = (list) => list.map(place);
const round = (ring) => ring.map((a, i) => edge(a, ring[(i + 1) % ring.length]));

// Every plan runs with the house on its left, from the north end of its front on Kastellgatan.
const CORNER = ringOf([[-630.8, 1383.9], [-648.3, 1406.8], [-647.9, 1408.4], [-622.7, 1423.6], [-616.2, 1412.4], [-626.8, 1406.3], [-635.2, 1402.4], [-633.4, 1399.9], [-628.6, 1398.5], [-623, 1390.2]]);
const CREAM = ringOf([[-620.9, 1371.15], [-630.8, 1383.9], [-623, 1389.9], [-613.6, 1376.8]]), TAN = ringOf([[-611, 1358.4], [-620.9, 1371.15], [-613.6, 1376.8], [-604.2, 1363.7]]);
const THIRD = ringOf([[-600.2, 1344.6], [-611, 1358.4], [-604.2, 1363.7], [-592.1, 1349.9]]), ROUGH = ringOf([[-590, 1331.6], [-600.2, 1344.6], [-592.1, 1349.9], [-582, 1337.1]]);
const SQUARE = ringOf([[-578.5, 1316.4], [-590, 1331.6], [-581.9, 1337.1], [-576.1, 1329.7], [-567.7, 1333.3], [-569.6, 1338.4], [-562.9, 1341.2], [-554.9, 1324.5], [-575, 1315.6]]);
// What stands behind them in the yards: wings, stair towers.
const WINGS = { corner: [[[-619.2, 1411], [-616.6, 1407.2], [-617.4, 1405.4], [-624.6, 1402.8], [-626.8, 1406.1]]],
  // The long wing, the hipped one south of it, the low row north of it.
  middle: [[[-617.6, 1380.3], [-609.5, 1385.6], [-594.6, 1396.1], [-589.7, 1387.7], [-609.5, 1372.2]], [[-612.7, 1391.9], [-604.2, 1397.9], [-599.9, 1391.6], [-608.4, 1385.6]], [[-602.9, 1377.6], [-594.4, 1384], [-591.2, 1378.4], [-599, 1372.5]]],
  north: [[[-598.5, 1355.6], [-578.6, 1369.4], [-571.4, 1357.4], [-588.6, 1345.5]]] };

/** Round bays to the yard, [middle, radius]. */
const BAYS = [[[-629.9, 1397.9], 1.95], [[-630.9, 1405], 1.9], [[-620.4, 1404.4], 1.85]];

/* The fronts. lower, upper: walls; band: top of the ground floor; storey: height of each of the five floors above it; ts: middles of the windows from the left, [middle, width] for wide ones; stack: [middle, width] of the
 * balconies on the four upper floors; low: the ground floor, [middle, width, what]. */
const H1 = { band: 3.9, storey: 3.12, lower: brick('#b39668'), upper: brick('#bdbcb0'), rim: brick('#bfa673'), bands: brick('#bfa673'), sash: flat('#33302c'), foot: PALE, roof: sheet('#87767b'), w: 0.85, arch: 0.2, stack: [7.4, 3.6], closed: sheet('#4b4a4c'), quoins: true };
const H2 = { band: 4, storey: 3, lower: plaster('#a8663f'), upper: plaster('#d3cba9'), rim: brick('#8d5244'), sash: flat('#6a3128'), foot: PALE, roof: sheet('#8c6a58'), w: 0.85, arch: 0.34, stack: [9.1, 3.8], frieze: true };
const H3 = { band: 4, storey: 3, lower: brick('#8b7259'), upper: brick('#988066'), rim: brick('#87523f'), sash: flat('#5a3a30'), foot: STONE, roof: sheet('#94715c'), w: 0.9, arch: 0.22, stack: [10.2, 3.8], closed: sheet('#7b7d7e') };
const H4 = { band: 4.4, storey: 3.1, lower: paint('#8f6f5c', 'rubble'), upper: brick('#88705a'), rim: brick('#b8a076'), sash: flat('#35322e'), foot: STONE, roof: sheet('#b57550'), w: 0.8, arch: 0.4, stack: [7.4, 3.8], closed: sheet('#8d867b'), quoins: true };
const H5 = { band: 3.7, storey: 3.13, lower: brick('#9b7c66'), upper: brick('#a38666'), rim: brick('#8b4f3e'), bands: null, sash: flat('#5f352c'), foot: STONE, roof: sheet('#8f7672'), w: 0.9, arch: 0.24, closed: sheet('#9b958a'), ledges: true };

const AXES1 = [1, 2.8, 4.85, 6.2, 8.1, 9.65, [12, 1.9], [16.8, 1.9], 19.15, 20.7, 22.6, 23.95, 26, 27.8], AXES2 = spread(0.2, 15.9, 9);
// Ground floors leave room for the passages of the map: 7.8 to 10.2 m along the first front, 10.8 to 13.1 in the cream house, 4.4 to 6.7 in the tan one, 1.4 to 3.7 in the one over rough stone.
const LOW1 = [[1.6, 1.3, 'shop'], [3.7, 1.1, 'door'], [5.9, 1.5, 'shop'], [12.3, 2.1, 'shop'], [15, 1.9, 'shop'], [17.6, 1.1, 'door'], [20.2, 1.6, 'shop'], [23, 1.6, 'shop'], [26.2, 1.6, 'shop']];
const front0 = (ring) => round(ring)[0];

export default [
  { name: 'Kastellgatan, corner of Risåsgatan', at: [-632, 1404], origin: O, heading: 0, door: place([-634.5, 1386.5]), build: first, fine: true, shops: [counter(front0(CORNER), [5.9], 3.7, 3.1, 19.5, true), counter(front0(CORNER), [15], 17.6, 3.1, 19.5, true)] },
  { name: 'Kastellgatan, the cream house and the tan one', at: [-611, 1379], origin: O, heading: 0, door: place([-622, 1370.2]), build: middle, fine: true, shops: [counter(front0(CREAM), [1.7, 3.9], 6, 3.2, 19, true)] },
  { name: 'Kastellgatan, the houses over rough stone', at: [-591, 1350], origin: O, heading: 0, door: place([-601.2, 1343.8]), build: north, fine: true },
  { name: 'Kastellgatan, corner of Skanstorget', at: [-572, 1328], origin: O, heading: 0, door: place([-584.8, 1322.8]), build: square, fine: true },
  { name: 'Corset factory on Kastellgatan', at: [-624, 1323], origin: O, heading: 0, door: place([-622.2, 1343.4]), build: factory, fine: true, solids: [deck()] },
];

/* ---------- the houses ---------- */
/** Thin plate seen from both sides, from a to b. */
function plate(f, a, b, y0, y1, hex, lines) {
  const e = edge(a, b), N = [e.n[0], 0, e.n[1]], q = (h, t0, t1, d, s, g = f) => g.quad(h, V(off(at(e, t0), e.n, d), y0), V(off(at(e, t1), e.n, d), y0), V(off(at(e, t1), e.n, d), y1), V(off(at(e, t0), e.n, d), y1), N.map((v) => v * s));
  q(hex, 0, e.len, 0.02, 1); q(hex, 0, e.len, -0.02, -1);
  for (let t = 0.14; t < e.len; t += 0.2) q(lines, t - 0.018, t + 0.018, 0.035, 1, f.fine);
}
/** Steel balconies one above the other on slanting brackets: fronts of upright sheet, or of bars with a panel at the end. */
function stack(p, f, e, [t, w], ys, closed, glass) {
  const D = 1.35, [x, z] = at(e, t), P = onto(x, z, e.n), Q = (u, d) => { const q = P(u, 0, d); return [q[0], q[2]]; }, h = w / 2, dark = sheet('#3b3b3d');
  // Their feet stand on the wall beside the windows.
  const free = (s) => glass.every(([m, g]) => Math.abs(t + s - m) > g / 2 + 0.16), feet = [-1, 0, 1].map((k) => Array.from({ length: 41 }, (_, i) => k * (h - 0.25) + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 0.05).find((s) => Math.abs(s) < h - 0.05 && free(s))).filter((s) => s !== undefined);
  for (const y of ys) {
    if (closed) {
      f.block(x, z, ...e.n, w, y - 0.16, y, D, SLAB);
      for (const [a, b] of [[Q(-h, 0), Q(-h, D)], [Q(-h, D), Q(h, D)], [Q(h, D), Q(h, 0)]]) { plate(f, a, b, y - 0.12, y + 1, closed, dark); const m = edge(a, b); f.block(...at(m, m.len / 2), ...m.n, m.len, y + 1, y + 1.05, 0.05, IRON); }
    } else { balcony(f, x, z, e.n, y, h, D, SLAB, IRON, SLAB, false); plate(f, Q(-h, 0.05), Q(-h, D * 0.8), y + 0.1, y + 1.25, flat('#6d342c'), flat('#592a24')); }
    for (const s of feet) p.limb(P(s, y - 1.25, 0), P(s, y - 0.15, D - 0.2), 0.035, 0.035, IRON, 5);
  }
}
/** One street front: five floors over a ground floor. */
function face(p, f, drop, e, S, ts, lows, { stacks = [S.stack] } = {}) {
  const F = front(f, e), near = front(f.fine, e), eave = S.band + 5 * S.storey, o = { frame: S.rim, bar: S.sash, fw: 0.13, out: 0.03, depth: 0.22, lit: 0.4 };
  for (let k = 0; k < 5; k++) for (const q of ts) {
    const [t, w = S.w] = [q].flat(), y = S.band + k * S.storey + 0.75, h = Math.min(1.95, S.storey - 1.05), r = S === H4 && k === 0 ? w / 2 : S.arch;
    F.window(t, y, w, h, { ...o, arch: r, bars: [w > 1.4 ? 2 : 1, 1] }); bow(f, e, t, y + h - r, w / 2 + 0.1, r + 0.08, 0.2, S.rim, 0.05); F.block(t, w + 0.4, y - 0.12, y, 0.1, S.quoins ? S.rim : STONE);
    if (S.quoins) for (const s of [-1, 1]) for (let i = 0; i < 4; i++) near.block(t + s * (w / 2 + 0.2), 0.16, y + 0.1 + i * 0.42, y + 0.31 + i * 0.42, 0.02, S.rim);
  }
  for (const q of stacks) if (q) stack(p, f, e, q, [1, 2, 3, 4].map((k) => S.band + k * S.storey + 0.05), S.closed, ts.map((q) => (q.length ? q : [q, S.w])));
  if (S.bands) for (let k = 0; k < 5; k++) { const y = S.band + k * S.storey; F.lines([y + 1.15, y + 2.15], 0.09, S.bands); if (k) F.lines([y - 0.02, y + 0.14, y + 0.3], 0.07, S.bands); }
  // Between the ground floor and the first; under the eaves.
  ledge(f, e, S.band - 0.12, S.band + 0.1, 0.16, S.ledges ? S.lower : S.roof); if (S.ledges) ledge(f, e, S.band - 0.75, S.band - 0.62, 0.1, S.lower);
  if (S.frieze) { const y = S.band + S.storey + 0.2; ledge(f, e, y, y + 0.1, 0.07, S.rim); near.brackets(y - 0.16, y, 0.42, 0.14, 0.05, S.rim); }
  ledge(f, e, eave - 0.32, eave - 0.12, 0.2, S.upper); near.brackets(eave - 0.55, eave - 0.32, 0.55, 0.16, 0.14, S.upper);
  for (const [t, w, what] of lows) {
    const top = S.band - 0.8;
    if (what === 'door') { (F.gaps ??= []).push([t, w + 0.3]); door(p, F, t, w, Math.max(top - 0.35, p.ground(...at(e, t)) + 2.3), { frame: S.rim, fw: 0.1, out: 0.04, glass: S === H1 ? OAK : DARKOAK, bar: S.sash }); continue; }
    const cellar = what === 'cellar', y = low(p, e, t, cellar ? 0.35 : 0.6); if (top - y < 0.6) continue;
    F.window(t, y, w, top - y, { frame: S.lower, bar: S === H1 ? OAK : S.sash, bars: [w > 1.7 ? 2 : cellar ? 0 : 1, cellar ? 1 : 0], fw: 0.1, out: 0.03, depth: 0.28, lit: cellar ? 0.3 : 0.85 });
    if (S === H1) F.block(t, w + 0.1, top - 0.3, top, 0.12, BOX); if (!cellar) F.block(t, w + 0.3, y - 0.12, y, 0.12, S.foot);
  }
  foot(p, F, S.foot, 0.4); F.drain(0.25, -drop, eave - 0.3, S.roof, 0.16);
}
/** Walls and roof of a front house; `party`: walls against a neighbour, `yard`: walls to the yard. */
const body = (p, f, drop, ring, S, party, yard, inset = 4.1) => shell(p, f, ring, -drop, S.band + 5 * S.storey, [[inset, inset * 0.45]], { wall: S.upper, side: YARD, foot: S.lower, footTop: S.band, roof: S.roof, party, yard, over: 0.35 });
/** Rows of windows on yard walls, but for those that one of the buildings `others` stands against. */
function yard(f, E, list, sills, others, bar = BOX) {
  for (const i of list) {
    const e = E[i], n = Math.max(1, Math.round(e.len / 2.9)), hidden = (k) => others.some((ring) => [-0.7, 0, 0.7].some((d) => pointInRing(...off(at(e, (e.len * (k + 0.5)) / n + d), e.n, 0.3), ring.flat())));
    for (const y of sills) f.row(e, n, y, 1.05, 1.65, { frame: YARD, bar, fw: 0.06, out: 0.02, bars: [1, 1], lit: 0.4, depth: 0, skip: hidden });
  }
}
/** What stands in the yard behind the houses `fronts`. */
function wings(p, f, drop, list, tops, roof, open, fronts = [], steps = [1.6, 0.7]) {
  const rings = list.map(ringOf);
  rings.forEach((ring, i) => {
    const top = tops[i], E = shell(p, f, ring, -drop, top, [steps], { wall: YARD, roof, over: 0.25 });
    if (open) yard(f, E, open[i] ?? [], [1.4, 4.4, 7.4, 10.4, 13.4, 16.4].filter((y) => y + 1.9 < top), [...fronts, ...rings.filter((other) => other !== ring)]);
  });
}
/** A round bay from the ground to above the eaves, its windows under each other; `others`: the houses it stands against. */
function roundBay(p, f, drop, [middle, r], top, S, others) {
  const [x, z] = place(middle), ring = Array.from({ length: 10 }, (_, i) => [x + r * Math.cos(-i * Math.PI / 5), z + r * Math.sin(-i * Math.PI / 5)]), E = round(ring);
  f.walls(ring, -drop, top, YARD); f.band(ring, top - 0.25, top - 0.05, 0.1, YARD);
  for (const e of round(eaves(p, f, ring, top, 0.25, S.roof))) f.tri(S.roof, V(e.a, top + 0.02), V(e.b, top + 0.02), [x, top + 0.45, z], [e.n[0] * 0.2, 1, e.n[1] * 0.2]);
  E.forEach((e, i) => { if (i % 2 === 0 && !others.some((o) => pointInRing(...off(at(e, e.len / 2), e.n, 0.3), o.flat()))) for (const y of rows(S)) f.row(e, 1, y, 0.7, 1.65, { frame: YARD, bar: BOX, fw: 0.06, out: 0.02, bars: [1, 1], lit: 0.4, depth: 0 }); });
}
/** Small gabled roofs across the edge `e` of a low wing, their middles at `ts`. */
function gables(f, e, ts, eave, roof) {
  const half = 1.7, up = 1.6, deep = 3.2, P = (t, d, y) => V(off(at(e, t), e.n, -d), y), n = [e.n[0], 0, e.n[1]], along = [(e.b[0] - e.a[0]) / e.len, 0, (e.b[1] - e.a[1]) / e.len];
  for (const t of ts) {
    f.tri(YARD, P(t - half, -0.02, eave - 0.1), P(t + half, -0.02, eave - 0.1), P(t, -0.02, eave + up), n);
    for (const s of [-1, 1]) f.quad(roof, P(t + s * (half + 0.2), -0.25, eave - 0.2), P(t, -0.25, eave + up), P(t, deep, eave + up), P(t + s * (half + 0.2), deep, eave - 0.2), [along[0] * s, 1, along[2] * s]);
  }
}
const rows = (S) => [1, 2, 3, 4, 5].map((k) => S.band + (k - 1) * S.storey + 0.75);
const chimneys = (f, list, y) => { for (const q of list) f.chimney(...place(q), y - 2.4, y + 1.2, 1.1, 0.7, CHIM); };

function first(p, f, drop) {
  const E = body(p, f, drop, CORNER, H1, [3, 9], [4, 5, 6, 7, 8], 3.3), L = E[2].len;
  face(p, f, drop, E[0], H1, AXES1, LOW1); face(p, f, drop, E[2], H1, [1.2, 2.8, 4.9, 6.4, 8.6, 10.1, [12.4, 1.9], [17, 1.9], 19.3, 20.8, 23, 24.5, 26.6, L - 1.2], [[3, 1.8, 'shop'], [6.4, 1.6, 'shop'], [9.4, 1.1, 'door'], [12.6, 1.6, 'shop'], [16, 1.6, 'shop'], [19.4, 1.6, 'shop'], [23, 1.6, 'shop'], [26.6, 1.6, 'shop']], { stacks: [[21.9, 3.6]] });
  yard(f, E, [4, 5, 7, 8], rows(H1), WINGS.corner.map(ringOf)); wings(p, f, drop, WINGS.corner, [19.2], H1.roof, [[0, 1, 2, 3]], [CORNER]);
  for (const b of BAYS) roundBay(p, f, drop, b, 21, H1, [CORNER, ...WINGS.corner.map(ringOf)]);
  chimneys(f, [[-631.4, 1389.8], [-635.9, 1395.6], [-641.6, 1402.4], [-634.2, 1406.6], [-629.4, 1409.4], [-624.6, 1417.6], [-632.6, 1411.4]], 21.3);
}
function middle(p, f, drop) {
  const A = body(p, f, drop, CREAM, H2, [1, 3], [2]), B = body(p, f, drop, TAN, H3, [1, 3], [2]);
  face(p, f, drop, A[0], H2, AXES2, [[1.7, 1.7, 'shop'], [3.9, 1.7, 'shop'], [6, 1.1, 'door'], [8.7, 1.4, 'shop'], [14.6, 1.4, 'shop']]);
  face(p, f, drop, B[0], H3, AXES2, [[2, 1.5, 'shop'], [8.5, 1.4, 'shop'], [10.9, 1.1, 'door'], [13.7, 1.6, 'shop']]);
  yard(f, [A[2], B[2]], [0, 1], rows(H2), WINGS.middle.map(ringOf)); wings(p, f, drop, WINGS.middle, [17.9, 15.1, 14.5], H3.roof, [[0, 1, 2, 3], [0, 1, 2], [1, 2, 3]], [CREAM, TAN], [3, 1.5]);
  gables(f, round(ringOf(WINGS.middle[2]))[2], [2.6, 7.2], 14.5, H3.roof);
  chimneys(f, [[-625.6, 1382.4], [-622.8, 1378.6], [-620, 1375], [-616.2, 1370], [-613, 1365.8], [-609.6, 1361.6]], 20.6); chimneys(f, [[-608.5, 1381.6], [-601, 1386.4]], 19.2);
}
function north(p, f, drop) {
  const C = body(p, f, drop, THIRD, H4, [1, 3], [2]), D = body(p, f, drop, ROUGH, { ...H4, roof: sheet('#b0634c') }, [1, 3], [2]);
  const TS = [1.1, 3.1, 5.3, [7.9, 1.2], 10.4, 12.2, 14, 15.6], L = C[0].len;
  face(p, f, drop, C[0], H4, TS.map((q) => (q.length ? [L - 0.3 - q[0], q[1]] : L - 0.3 - q)), [[1.6, 1.2, 'shop'], [4, 1.1, 'door'], [6.8, 1.6, 'shop'], [9.6, 1.6, 'shop'], [12.4, 1, 'shop'], [15.2, 1.6, 'shop']], { stacks: [[L - 0.3 - H4.stack[0], H4.stack[1]]] });
  face(p, f, drop, D[0], H4, TS, [[4.8, 0.8, 'shop'], [7.4, 1.7, 'shop'], [10, 1.1, 'door'], [12.5, 1.6, 'shop'], [15, 1.2, 'shop']]);
  yard(f, [C[2], D[2]], [0, 1], rows(H4), WINGS.north.map(ringOf)); wings(p, f, drop, WINGS.north, [19.5], sheet('#a5604a'), [[0, 1, 2]], [THIRD, ROUGH]);
  chimneys(f, [[-603, 1357], [-597.5, 1350.5], [-592, 1343], [-585.5, 1358.5]], 21.6);
}
function square(p, f, drop) {
  const E = body(p, f, drop, SQUARE, H5, [1, 6], [2, 3, 4, 5], 3.3), W = E[0], N = E[7], cellars = spread(0.4, 14.6, 8).map((t) => [t, 0.95, 'cellar']);
  face(p, f, drop, W, H5, [1.3, 3.5, [6.1, 0.8], [7.2, 0.8], 9.8, [12.3, 0.8], [13.4, 0.8], [17, 1.2]], [...cellars, [16.9, 1.4, 'door']], { stacks: [] });
  // The square, from the corner leftwards: a wide window, a pair, a wide one, a pair and a stack of balconies; the rest is taken to go on the same way. The passage of the map is at 8.7 to 11 m.
  const L = N.len; face(p, f, drop, N, H5, [1.1, [2.9, 0.8], [4.2, 0.8], L - 15.4, [L - 13.2, 0.8], [L - 11.7, 0.8], [L - 8.9, 1.3], [L - 6, 0.8], [L - 4.5, 0.8], [L - 1.65, 1.4]],
    [[1.6, 1.8, 'shop'], [4.2, 1.8, 'shop'], [6.9, 1.1, 'door'], [12.9, 2.2, 'shop'], [15.6, 1.1, 'door'], [17.8, 1.8, 'shop'], [20.3, 1.8, 'shop']], { stacks: [[L - 15.6, 2.8]] });
  // The cut corner: a balcony on every floor but the lowest, and a pointed roof.
  const cut = E[8], eave = H5.band + 5 * H5.storey; face(p, f, drop, cut, H5, [[cut.len / 2, 1.1]], [], { stacks: [[cut.len / 2, 2.9]] });
  { const [x, z] = at(cut, cut.len / 2), P = onto(x, z, cut.n), q = [P(-1, 0, 0.15), P(1, 0, 0.15), P(1, 0, -1.8), P(-1, 0, -1.8)].map((c) => [c[0], c[2]]), y = eave + 1.5, tip = P(0, y + 3.4, -0.85);
    f.walls(q, eave - 0.1, y, H5.upper); f.band(q, y - 0.2, y + 0.02, 0.12, H5.rim); for (const e of round(p.grow(q, 0.12))) f.tri(H5.roof, V(e.a, y), V(e.b, y), tip, [e.n[0], 0.3, e.n[1]]); }
  yard(f, E, [2, 3, 4, 5], rows(H5), []);
  chimneys(f, [[-583, 1328], [-576.5, 1321.5], [-566, 1326], [-559.5, 1331]], 20.6);
}

/* ---------- the corset factory ---------- */
const GOLD = brick('#c8b488'), CLAY = brick('#946350'), GREEN = sheet('#9cc4b0'), FRAME = flat('#607368'), ROCK = paint('#6c675e', 'rubble'), CAP = paint('#77736b', 'granite');
const MAIN = ringOf([[-624.35, 1341.8], [-604.1, 1313.9], [-613.5, 1307.1], [-616.15, 1310.75], [-626.1, 1303.5], [-630.8, 1309.9], [-634, 1307.6], [-642.3, 1318.8], [-639.4, 1320.9], [-644.2, 1327.4]]);
const APSE = ringOf([[-616.15, 1310.75], [-613.5, 1307.1], [-614.3, 1304.9], [-616.9, 1303.6], [-619.4, 1304.7], [-620.2, 1306.4], [-620, 1307.9]]), PORCH = ringOf([[-624.35, 1341.8], [-623.4, 1342.5], [-619.8, 1337.55], [-620.75, 1336.85]]);
// Heights over the ramp at the porch: ledges below the first and the second row of windows and below the blind panels, underside of the cornice, top.
const L1 = 3.6, L2 = 8.4, L3 = 12.9, CORNICE = 16, TOP = 17.7;

/** Bays of large windows on two floors, under a panel of upright bricks over an arch. */
function bays(p, f, e, ts, { skip = [], ground = () => true } = {}) {
  const F = front(f, e), o = { frame: CLAY, bar: FRAME, bars: [3, 4], fw: 0.09, out: 0.03, depth: 0.25, lit: 0.6, thick: 0.03 };
  ts.forEach((t, i) => {
    if (!skip.includes(i)) F.window(t, 4.8, 2.8, 2.8, { ...o, arch: 0.3 });
    F.window(t, 9.2, 2.8, 3.2, { ...o, arch: 0.4 }); F.keep(t - 1.5, t + 1.5, 12.4, CORNICE);
    // The panel: a flat arch filled with slanting bricks, stripes above it, a rhomb of bricks in the middle.
    const P = onto(...at(e, t), e.n), N = [e.n[0], 0, e.n[1]], y0 = 12.95, half = 1.4, rise = 1.15, top = (u) => y0 + rise * Math.sqrt(Math.max(0, 1 - (u / (half + 0.02)) ** 2));
    for (let k = -4; k <= 4; k++) { const u = k * 0.32, w = 0.055, y = top(u) + 0.12; f.quad(CLAY, P(u - w, y, 0.02), P(u + w, y, 0.02), P(u + w, CORNICE - 0.15, 0.02), P(u - w, CORNICE - 0.15, 0.02), N); }
    bow(f, e, t, y0, half, rise, 0.1, CLAY, 0.04, 12);
    for (let k = 0; k < 7; k++) { const u = -1.2 + k * 0.4; for (const s of [-1, 1]) { const u1 = u + s * 0.2, h = Math.min(top(u), top(u1)) - y0 - 0.12; if (h > 0.2 && Math.abs(u1) < 1.35) f.quad(CLAY, P(u - 0.03, y0 + 0.05, 0.02), P(u + 0.03, y0 + 0.05, 0.02), P(u1 + 0.03, y0 + 0.05 + h, 0.02), P(u1 - 0.03, y0 + 0.05 + h, 0.02), N); } }
    for (let k = 0; k < 4; k++) f.quad(CLAY, P(0, 14.4 + k * 0.3, 0.035), P(0.16, 14.53 + k * 0.3, 0.035), P(0, 14.66 + k * 0.3, 0.035), P(-0.16, 14.53 + k * 0.3, 0.035), N);
    if (ground(i) && !skip.includes(i)) { const y = low(p, e, t, 0.9); if (3.2 - y > 0.6) F.window(t, y, 2.3, 3.2 - y, { ...o, bars: [2, 1], frame: CLAY }); }
  });
  stripes(F); for (let i = 0; i <= ts.length; i++) { const a = ts[i - 1], b = ts[i], t = a === undefined ? b - (ts[1] - ts[0]) / 2 : b === undefined ? a + (ts[1] - ts[0]) / 2 : (a + b) / 2; if (t > 0.3 && t < e.len - 0.3) F.block(t, 0.5, L3 + 0.15, CORNICE, 0.05, GOLD); }
  return F;
}
/** Red bricks in the yellow wall: thick bands low down, thin lines above. */
function stripes(F, top = CORNICE) {
  const ys = (a, b, s) => Array.from({ length: Math.max(0, Math.round((Math.min(b, top) - a) / s)) }, (_, i) => a + i * s);
  F.lines(ys(L1 + 0.35, L2 - 0.2, 0.62), 0.2, CLAY, 0, F.e.len, 0.015); F.lines(ys(L2 + 0.4, CORNICE, 0.42), 0.07, CLAY, 0, F.e.len, 0.015);
}
function factory(p, f, drop) {
  const E = round(MAIN), walls = (ring, top) => { f.walls(ring, -drop, L1, CLAY); f.walls(ring, L1, top, GOLD); f.band(ring, L1 - 0.1, L1 + 0.12, 0.08, CLAY); if (top > L2) f.band(ring, L2 - 0.15, L2 + 0.05, 0.1, CLAY); };
  walls(MAIN, TOP); f.band(MAIN, L3 - 0.12, L3 + 0.08, 0.1, CLAY); f.band(MAIN, CORNICE, CORNICE + 0.3, 0.16, CLAY); f.band(MAIN, CORNICE + 0.9, CORNICE + 1.25, 0.34, GOLD); f.band(MAIN, TOP - 0.12, TOP, 0.2, GREEN);
  const F = bays(p, f, E[0], spread(0.7, E[0].len - 0.7, 7), { skip: [0], ground: (i) => i > 1 }), side = E[9]; bays(p, f, side, spread(0.8, side.len - 0.6, 5), { ground: () => false });
  F.brackets(CORNICE + 0.6, CORNICE + 0.9, 0.9, 0.3, 0.12, CLAY); front(f, side).brackets(CORNICE + 0.6, CORNICE + 0.9, 0.9, 0.3, 0.12, CLAY);
  { const t = 7.6; door(p, F, t, 1.3, p.ground(...at(E[0], t)) + 2.5, { frame: CLAY, glass: DARKOAK, bar: DARKOAK }); }
  for (const i of [1, 4, 5, 7]) { const G = front(f, E[i]), n = Math.max(1, Math.round(E[i].len / 3.6)); for (const t of spread(0.4, E[i].len - 0.4, n)) for (const [y, h] of [[4.9, 2.4], [9.4, 2.5]]) { const s = low(p, E[i], t, y); if (y + h - s > 1) G.window(t, s, 1.5, y + h - s, { frame: CLAY, bar: FRAME, bars: [1, 3], fw: 0.09, out: 0.03, depth: 0.2, arch: 0.3 }); } stripes(G); }
  // The round bay at the north corner, and the lower corner at the ramp.
  walls(APSE, L3 + 0.3); f.band(APSE, L3 - 0.1, L3 + 0.3, 0.28, CLAY); p.prism(APSE, L3 + 0.25, L3 + 0.32, GREEN, GREEN);
  for (const e of round(APSE).slice(1, 6)) { const G = front(f, e); if (e.len > 1.6) for (const [y, h] of [[4.8, 2.6], [9.1, 2.9]]) G.window(e.len / 2, y, 0.95, h, { frame: CLAY, bar: FRAME, bars: [1, 3], fw: 0.09, out: 0.03, arch: true, depth: 0.2 }); stripes(G, L3 - 0.1); }
  walls(PORCH, L2 + 0.35); f.band(PORCH, L2 + 0.05, L2 + 0.35, 0.22, GOLD); p.prism(PORCH, L2 + 0.3, L2 + 0.37, CAP, CAP);
  const G = front(f, round(PORCH)[1]), m = G.e.len / 2; G.window(m, 4.9, 1.8, 2.5, { frame: CLAY, bar: FRAME, bars: [2, 3], fw: 0.12, out: 0.03, arch: 0.8 }); G.window(m, 1, 1.9, 1.7, { frame: CLAY, bar: FRAME, bars: [2, 1], fw: 0.12, out: 0.03, arch: true }); stripes(G, L2); for (const i of [0, 2]) stripes(front(f, round(PORCH)[i]), L2);
  // Roof: a strip along the street, behind it six saw-teeth, steep and glazed towards the north-east.
  p.prism(p.grow(MAIN, -0.05), TOP - 0.45, TOP - 0.4, GREEN, GREEN); f.walls(MAIN, TOP - 0.42, TOP, GREEN, true);
  const e = E[0], P = (t, d) => at({ ...e, a: off(e.a, e.n, -d), b: off(e.b, e.n, -d) }, t), pitch = 4.95;
  for (let i = 0; i < 6; i++) {
    const t0 = 0.9 + i * pitch, t1 = t0 + 3.5, y0 = TOP - 0.4, y1 = TOP + 1.5, d0 = 3.9, d1 = [23.4, 23.4, 19.8, 19.8, 23, 23][i] - 0.6;
    f.quad(GREEN, V(P(t0, d0), y0), V(P(t1, d0), y1), V(P(t1, d1), y1), V(P(t0, d1), y0), UP);
    const g = [(e.b[0] - e.a[0]) / e.len, 0, (e.b[1] - e.a[1]) / e.len]; f.quad(FRAME, V(P(t1, d0), y0), V(P(t1, d1), y0), V(P(t1, d1), y1), V(P(t1, d0), y1), g);
    for (const [d, s] of [[d0, 1], [d1, -1]]) f.tri(GREEN, V(P(t0, d), y0), V(P(t1, d), y0), V(P(t1, d), y1), [e.n[0] * s, 0, e.n[1] * s]);
  }
  terrace(p, f, drop);
}

/* ---------- the wall of the terrace ---------- */
// From the south, where the ramp leaves the street, to the corner at the square, and round it to the hill. The city's survey has it a metre farther in, where the game's smooth ground already is two to three metres above the street.
function terraceLine() {
  const A = place([-620.7, 1346.1]), B = place([-591.8, 1308.1]), e = edge(A, B), S = off(at(e, 2), e.n, 1), C = off(B, e.n, 1), N = place([-590.4, 1305.6]), W = place([-604, 1302.9]);
  return { street: edge(S, [C[0] + 0.2, C[1] - 0.26]), corner: N, west: W };
}
/** Everything the terrace's edge covers, as one ring. */
function deck() {
  const { street: e, corner, west } = terraceLine();
  return [e.a, e.b, corner, west, place([-602.6, 1306.7]), off(at(e, e.len - 9), e.n, -3.7), off(at(e, e.len - 12), e.n, -2.7), off(e.a, e.n, -1)];
}
function terrace(p, f, drop) {
  const { street, corner, west } = terraceLine(), ring = deck(), high = p.ground(...place([-604.5, 1307])) + 0.12;
  // Its top follows the ramp, and is level round the corner.
  const top = (t) => Math.min(high, Math.max(p.ground(...off(at(street, t), street.n, -2.8)), p.ground(...off(at(street, t), street.n, -4))) + 0.3), n = Math.round(street.len / 2), T = (i) => (street.len * i) / n;
  const ys = Array.from({ length: n + 1 }, (_, i) => top(T(i))); for (let i = 1; i <= n; i++) ys[i] = Math.max(ys[i], ys[i - 1]); ys[n] = high;
  const deep = (q, e) => Math.min(-drop, p.ground(...off(q, e.n, 0.15)) - 1, p.ground(...off(q, e.n, 1)) - 1), depth = (t) => (t > street.len - 12 ? 2.7 : 1 + (1.7 * t) / (street.len - 12)), piece = (e, t0, t1, y0, y1) => {
    const [a, b] = [at(e, t0), at(e, t1)], out = (q, d) => off(q, e.n, d), N = [e.n[0], 0.05, e.n[1]];
    f.quad(ROCK, V(out(a, 0.15), deep(a, e)), V(out(b, 0.15), deep(b, e)), V(b, y1 - 0.2), V(a, y0 - 0.2), N);
    f.quad(CAP, V(out(a, 0.1), y0 - 0.2), V(out(b, 0.1), y1 - 0.2), V(out(b, 0.1), y1), V(out(a, 0.1), y0), N); f.quad(CAP, V(out(a, 0.1), y0 - 0.2), V(out(b, 0.1), y1 - 0.2), V(b, y1 - 0.2), V(a, y0 - 0.2), [0, -1, 0]);
    f.quad(CAP, V(out(a, 0.1), y0), V(out(b, 0.1), y1), V(out(b, -0.45), y1), V(out(a, -0.45), y0), UP);
    const m = Math.max(1, Math.round((t1 - t0) / 0.16)), Y = (s) => y0 + (y1 - y0) * s, R = (s, y) => V(out(at(e, t0 + (t1 - t0) * s), -0.15), Y(s) + y);
    for (const y of [0.15, 1.05]) p.limb(R(0, y), R(1, y), 0.02, 0.02, IRON, 4);
    for (let i = 0; i < m; i++) p.limb(R(i / m, 0), R(i / m, i ? 1.05 : 1.2), i ? 0.009 : 0.028, i ? 0.009 : 0.028, IRON, 3);
  };
  for (let i = 0; i < n; i++) {
    const [t0, t1] = [T(i), T(i + 1)], [y0, y1] = [ys[i], ys[i + 1]], I = (t) => off(at(street, t), street.n, -depth(t)); piece(street, t0, t1, y0, y1);
    if (t1 > street.len - 11.9) continue;
    f.quad(CAP, V(off(at(street, t0), street.n, -0.45), y0), V(off(at(street, t1), street.n, -0.45), y1), V(I(t1), y1), V(I(t0), y0), UP); f.quad(CAP, V(I(t0), y0 - 1.2), V(I(t1), y1 - 1.2), V(I(t1), y1), V(I(t0), y0), [-street.n[0], 0, -street.n[1]]);
  }
  const e1 = edge(street.b, corner), e2 = edge(corner, west); piece(e1, 0, e1.len, high, high); piece(e2, 0, e2.len, high, high);
  const end = off(at(street, street.len - 12), street.n, -2.7), lid = [at(street, street.len - 12), street.b, corner, west, ring[4], ring[5], end];
  p.prism(lid, high - 1.6, high - 0.01, CAP, paint('#8d8981', 'granite'));
}
