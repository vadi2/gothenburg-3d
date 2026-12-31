// Andra Långgatan 7 and 9. No. 7: brick and plaster under a steep mansard of blue-grey sheet with seven dormers, each under a tall pointed cap, and a bare side wall that shows over
// no. 9. No. 9: a low house of yellow brick with toothed courses, white windows in flat arches and a pub.
// Read off a photo of October 2023 (docs/reference/langgatorna.md, row 340): every window, door, pipe and course, placed along the street by the lengths of both fronts on the map and scaled by
// the eaves of no. 9 on the city's base map. Off the city's aerial photo of 2025: the roofs, the square yard of no. 7, chimneys and roof lights. Guesses: the whole side towards the yards, the
// doors in the shop windows of no. 7, the western end of no. 9 as the mirror of the eastern one.
import { paint } from '../../core/landmark-kit.js';
import { at } from './facade.js';
import { front } from './haga-corners.js';
import { counter, gateway } from './haga-dragonen.js';
import { edge } from './linne-row.js';
import { arch, field, teeth } from './two-bricks.js';

const UP = [0, 1, 0], DOWN = [0, -1, 0], N = (e) => [e.n[0], 0, e.n[1]], back = (e) => N(e).map((v) => -v), V = ([x, z], y) => [x, y, z];
const O = [-971, 868.3], place = ([x, z]) => [x - O[0], z - O[1]];
const [NW, SW, SE, NE] = [[-986.1, 840], [-971, 868.3], [-949.2, 863.8], [-955.1, 834.3]].map(place); // no. 7
const COURT = [[-975.2, 843.5], [-970.1, 854.3], [-958.4, 851.9], [-961.4, 841.1]].map(place); // its yard, corner by corner behind those of the house
const NINE = [[-1000.5, 856.1], [-997.3, 873.2], [-971, 868.3], [-979.8, 852.4], [-993.3, 854.5], [-993.6, 853.6], [-995.2, 852.6], [-996.9, 853], [-997.9, 854.5], [-997.8, 855.3]].map(place);

/* ---------- no. 7 ---------- */
const STONE = paint('#cfc2a8', 'ochre'), JOINT = paint('#a89c86', 0), TRIM = paint('#d3c5aa', 0), BRICK = paint('#bfae8e', 'brick'), ORNATE = paint('#d0b07c', 0), WOOD = paint('#4c2f2a', 0), OXBLOOD = paint('#5a2a28', 'wood');
const SHEET = paint('#717e82', 'copper'), LOW = paint('#8a9599', 'copper'), RIM = paint('#5f6b70', 'copper'), OCHRE = paint('#b8812f', 0), BARE = paint('#b9b3ac', 'ochre'), YARD = paint('#b9a071', 'ochre'), WHITE = paint('#d8d5cc', 0);
const TOP = 13.3, KNEE = 15, RIDGE = 16.7, INNER = 14.6, AXES = [2.15, 4.95, 7.7, 10.6, 13.8, 16.65, 19.65], PIERS = [[0, 1.2], [9.2, 9.75], [11.5, 12.05], [21.2, 22.2]], FEET = [[0, 1.2], [8.8, 9.44], [12.2, 12.64], [21.2, 22.2]], GATE = 10.7, SHOPS = [[1.55, 8.2], [12.75, 20.6]];

function seven(p, f, drop) {
  const street = edge(SW, SE), west = edge(NW, SW), east = edge(SE, NE), north = edge(NE, NW), L = street.len, F = front(f, street), P = (t, y, d) => V(at(street, t, d), y);
  const ledge = (y0, y1, d, hex, a = 0, b = L) => F.block((a + b) / 2, b - a, y0, y1, d, hex);
  field(f, street, STONE, 0, L, -drop, 5); for (const [a, b] of [[1.2, 9.2], [12.05, 21.2]]) field(f, street, BRICK, a, b, 5, TOP); for (const [a, b] of [[0, 1.2], [9.2, 12.05], [21.2, L]]) field(f, street, STONE, a, b, 5, TOP);
  for (const e of [west, east, north]) field(f, e, BARE, 0, e.len, -drop, e === north ? KNEE : TOP - 0.1);

  // Ground floor: two wide shop fronts in dark red frames, an arched gateway between them.
  for (const [a, b] of SHOPS) {
    const w = (b - a - 1.2) / 2, y = 0.45, o = { frame: OXBLOOD, bar: OXBLOOD, fw: 0.12, out: 0.03, lit: 1, bars: [1, 0] };
    for (const i of [0, 1]) { F.window(a + w * (i + 0.5), y, w - 0.14, 2.6, { ...o, shop: true }); F.window(a + w * (i + 0.5), 3.12, w - 0.14, 0.66, { ...o, bars: [2, 0] }); }
    F.door(b - 0.6, 3.78, 1.1, { ...o, glass: OXBLOOD, door: true, panes: true }); ledge(3.8, 3.9, 0.08, TRIM, a - 0.1, b + 0.1);
  }
  gateway(F, GATE); arch(f, street, GATE, 3.02, 2.6, 0.8, 0.24, TRIM, 0.14); for (let i = 0; i < 10; i++) { const q = (j) => { const a = Math.PI * (1 - j / 10); return P(GATE + Math.cos(a) * 1.3, 3.02 + Math.sin(a) * 0.8, 0.05); }; f.tri(OXBLOOD, P(GATE, 3.02, 0.05), q(i), q(i + 1), N(street)); } F.block(GATE, 0.26, 3.78, 4.2, 0.16, TRIM); // the map's footway into the yard
  // The piers stand clear of the opening, and far enough out to hide the ends of the passage's walls.
  for (const [a, b] of FEET) for (const [more, y0, y1, d, hex] of [[0, 0.7, 4.2, 0.2, STONE], [0.08, -drop, 0.7, 0.26, STONE], [0.1, 2.2, 2.4, 0.28, TRIM], [0.08, 4.2, 4.36, 0.28, TRIM]]) {
    F.block((a + b) / 2, b - a + more, y0, y1, d, hex);
    if (a === FEET[1][0]) { const q = b + more / 2, r = d - 0.04; f.quad(hex, P(9.2, y0, r), P(q, y0, r), P(q, y1, r), P(9.2, y1, r), back(street)); } // the wall behind this edge is cut away: its back shows from the passage
  }
  ledge(4.86, 5, 0.12, TRIM); ledge(5, 5.1, 0.24, TRIM);

  // Two floors of tall windows between strips of jointed stone.
  for (const [a, b] of PIERS) { F.block((a + b) / 2, b - a, 5.1, 12.2, 0.07, STONE); for (let y = 5.55; y < 12.1; y += 0.46) field(f, street, JOINT, a, b, y, y + 0.05, 0.075); }
  for (const t of AXES) {
    const o = { frame: WOOD, bar: WOOD, fw: 0.06, out: 0.02, bars: [1, 1], depth: 0.22 };
    for (const [y, h] of [[5.75, 1.95], [9.2, 1.75]]) {
      F.window(t, y, 1, h, o); F.block(t, 1.7, y - 0.17, y - 0.04, 0.2, TRIM); F.block(t, 1.5, y - 0.55, y - 0.17, 0.05, TRIM);
      for (const s of [-1, 1]) { const u = t + s * 0.67; F.block(u, 0.26, y - 0.04, y + h + 0.1, 0.1, TRIM); for (const v of [0.1, h * 0.55, h - 0.1]) F.block(u, 0.3, y + v, y + v + 0.13, 0.15, ORNATE); }
      F.block(t, 1.6, y + h + 0.1, y + h + 0.24, 0.13, TRIM);
    }
    // Over the first floor a carved field and a heavy cap on two brackets, over the second a small crest.
    F.block(t, 1.3, 7.94, 8.32, 0.07, TRIM); for (const s of [-0.42, 0, 0.42]) F.block(t + s, 0.16, 7.96, 8.3, 0.13, ORNATE); for (const s of [-1, 1]) F.block(t + s * 0.67, 0.2, 7.94, 8.32, 0.26, ORNATE);
    F.block(t, 1.72, 8.32, 8.44, 0.32, TRIM); F.block(t, 1.86, 8.44, 8.56, 0.42, TRIM); F.block(t, 0.8, 8.56, 8.66, 0.22, TRIM);
    F.block(t, 0.5, 11.19, 11.55, 0.13, ORNATE); F.block(t, 0.2, 11.55, 11.75, 0.13, ORNATE); for (const s of [-1, 1]) F.block(t + s * 0.67, 0.22, 11.19, 11.4, 0.15, ORNATE);
  }
  // The cornice: a smooth band, pairs of brackets, a wide moulding.
  ledge(12.2, 12.32, 0.16, TRIM); ledge(12.32, 12.86, 0.06, STONE); const n = 24; for (let i = 0; i <= n; i++) F.block(0.2 + ((L - 0.4) * i) / n, 0.2, 12.42, 12.86, 0.42, TRIM);
  ledge(12.86, 13.02, 0.55, TRIM); ledge(13.02, 13.2, 0.66, TRIM); ledge(13.2, TOP, 0.72, RIM);

  // The mansard: steep to the knee, then flat up to the ridge; the other wings lean from the outer walls down to the yard.
  const deep = 0.75, rear = 6.2, k = (RIDGE - KNEE) / (rear - deep), up = (e, t, y) => V(at(e, t), y);
  const cut = (e, d, near) => { const c = e.n[0] * street.n[0] + e.n[1] * street.n[1], s = Math.sqrt(1 - c * c); return near ? e.len - d / s : d / s; }; // where the line `d` metres behind the front meets a side wall
  const wk = up(west, cut(west, deep, true), KNEE), wr = up(west, cut(west, rear, true), RIDGE), ek = up(east, cut(east, deep), KNEE), er = up(east, cut(east, rear), RIDGE), [cNW, cSW, cSE, cNE] = COURT.map((q) => V(q, INNER)), nw = V(NW, RIDGE), ne = V(NE, RIDGE);
  f.quad(SHEET, P(0, TOP, 0), P(L, TOP, 0), ek, wk, [N(street)[0], 0.4, N(street)[2]]); f.quad(RIM, P(0, TOP, 0.72), P(L, TOP, 0.72), P(L, TOP, 0), P(0, TOP, 0), UP);
  f.quad(LOW, wk, ek, er, wr, UP); f.quad(LOW, wr, er, cSE, cSW, UP); f.quad(SHEET, wr, cSW, cNW, nw, UP); f.quad(LOW, nw, cNW, cNE, ne, UP); f.quad(SHEET, ne, cNE, cSE, er, UP);
  // Side walls up to the roof's bend, edged in sheet; the northern one too.
  for (const [e, foot, knee, ridge, far] of [[west, SW, wk, wr, nw], [east, SE, ek, er, ne]]) {
    const wall = (y, q) => [q[0], y, q[2]];
    f.tri(BARE, V(foot, TOP - 0.1), wall(TOP - 0.1, knee), knee, N(e)); f.quad(BARE, wall(TOP - 0.1, knee), wall(TOP - 0.1, ridge), ridge, knee, N(e)); f.quad(BARE, wall(TOP - 0.1, ridge), wall(TOP - 0.1, far), far, ridge, N(e));
    const line = [V(foot, TOP), knee, ridge, far], o = (q, d, y) => [q[0] + e.n[0] * d, q[1] + y, q[2] + e.n[1] * d];
    for (let i = 0; i < 3; i++) { const [a, b] = [line[i], line[i + 1]]; f.quad(RIM, o(a, 0.08, -0.3), o(b, 0.08, -0.3), o(b, 0.08, 0.16), o(a, 0.08, 0.16), N(e)); f.quad(RIM, o(a, 0.08, 0.16), o(b, 0.08, 0.16), o(b, -0.3, 0.16), o(a, -0.3, 0.16), UP); f.quad(RIM, o(a, -0.3, 0.16), o(b, -0.3, 0.16), o(b, -0.3, -0.2), o(a, -0.3, -0.2), back(e)); f.quad(RIM, o(a, 0.08, -0.3), o(b, 0.08, -0.3), o(b, 0, -0.3), o(a, 0, -0.3), DOWN); }
  }
  f.quad(BARE, V(NW, KNEE), V(NE, KNEE), ne, nw, N(north));

  // Seven dormers in ochre wood, each under a pointed cap with a ball; the middle cap ends in a small block.
  AXES.forEach((t, i) => {
    const w = 0.72, d0 = 0.02, y0 = TOP, y1 = 15.1, roofAt = (y) => (y < KNEE ? -(deep + 0.1) * ((y - TOP) / (KNEE - TOP)) + 0.1 : -deep - (y - KNEE) / k), Q = (u, y, d) => P(t + u, y, d), mid = i === 3;
    f.quad(OCHRE, Q(-w, y0, d0), Q(w, y0, d0), Q(w, y1, d0), Q(-w, y1, d0), N(street));
    for (const s of [-1, 1]) { f.quad(RIM, Q(s * w, y0, d0), Q(s * w, y1, d0), Q(s * w, y1, roofAt(y1)), Q(s * w, KNEE, roofAt(KNEE)), [street.n[1] * s, 0, -street.n[0] * s]); f.tri(RIM, Q(s * w, y0, d0), Q(s * w, KNEE, roofAt(KNEE)), Q(s * w, y0, roofAt(y0)), [street.n[1] * s, 0, -street.n[0] * s]); }
    f.window(...at(street, t, d0), ...street.n, y0 + 0.12, 0.86, 1.4, { frame: WHITE, bar: WHITE, fw: 0.05, out: 0.02, depth: 0, bars: [1, 1], arch: true });
    const block = (u, bw, a, b, d, hex) => f.block(...at(street, t + u, d0), ...street.n, bw, a, b, d, hex);
    for (const s of [-1, 1]) { block(s * 0.6, 0.2, y0, y1 - 0.12, 0.1, OCHRE); block(s * 0.6, 0.26, y0 + 0.92, y0 + 1.04, 0.15, OCHRE); } arch(f, street, t, y0 + 1.1, 0.98, 0.5, 0.1, OCHRE, d0 + 0.09); block(0, 0.2, y0 + 1.55, y0 + 1.76, 0.14, OCHRE);
    block(0, 1.62, y1 - 0.12, y1, 0.16, OCHRE);
    // The cap: flared eaves, then steep to its tip.
    const c = -0.62, ring = (h, y) => [Q(-h, y, c + h), Q(h, y, c + h), Q(h, y, c - h), Q(-h, y, c - h)], steps = mid ? [[0.88, y1], [0.6, y1 + 0.28], [0.2, y1 + 1.75]] : [[0.88, y1], [0.6, y1 + 0.28], [0.03, y1 + 1.6]], sides = [N(street), [street.n[1] * 1, 0, -street.n[0]], back(street), [-street.n[1], 0, street.n[0]]].map((q) => [q[0], 0.4, q[2]]);
    for (let j = 0; j < 2; j++) { const a = ring(...steps[j]), b = ring(...steps[j + 1]); for (let m = 0; m < 4; m++) f.quad(m % 2 ? RIM : SHEET, a[m], a[(m + 1) % 4], b[(m + 1) % 4], b[m], sides[m]); }
    f.quad(RIM, ...ring(0.88, y1), DOWN);
    const tip = steps[2][1], pole = at(street, t, c); if (mid) for (const [h, a, b] of [[0.24, tip, tip + 0.14], [0.02, tip + 0.1, tip + 1.5]]) { const q = ring(h, b); f.walls(q.map((v) => [v[0], v[2]]), a, b, RIM); f.quad(RIM, ...q, UP); }
    const y = mid ? tip + 0.5 : tip + 0.12, ball = (r, v) => Array.from({ length: 6 }, (_, j) => [pole[0] + Math.cos((j * Math.PI) / 3) * r, v, pole[1] + Math.sin((j * Math.PI) / 3) * r]);
    const rings = [ball(0.04, y - 0.16), ball(0.12, y), ball(0.04, y + 0.12)]; for (let j = 0; j < 2; j++) for (let m = 0; m < 6; m++) { const a = ((m + 0.5) * Math.PI) / 3; f.quad(RIM, rings[j][m], rings[j][(m + 1) % 6], rings[j + 1][(m + 1) % 6], rings[j + 1][m], [Math.cos(a), j ? 0.8 : -0.8, Math.sin(a)]); }
  });
  for (const [x, z, y] of [[-979.5, 845.5, RIDGE - 0.6], [-975.4, 858.3, RIDGE - 0.5], [-969, 862.5, RIDGE], [-961.5, 861, RIDGE], [-956.5, 860, RIDGE], [-960.7, 838.5, RIDGE - 0.5], [-954.6, 847, RIDGE - 0.3]]) f.chimney(...place([x, z]), y - 1, y + 0.9, 0.7, 0.9, SHEET);

  // The yard, with a stack of balconies on its northern side.
  const SLABS = [4.75, 8.2, 11.15], B = edge(COURT[0], COURT[3]); for (const y of SLABS) {
    f.block(...at(B, 5.7), ...B.n, 6.6, y, y + 0.14, 1.3, RIM); f.block(...at(B, 5.7, 1.24), ...B.n, 6.6, y + 1.04, y + 1.1, 0.05, RIM);
    for (let i = 0; i <= 33; i++) f.block(...at(B, 2.42 + i * 0.199, 1.26), ...B.n, 0.03, y + 0.14, y + 1.04, 0.02, RIM);
    for (const t of [2.42, 8.98]) { f.block(...at(B, t), ...B.n, 0.05, y + 1.04, y + 1.1, 1.26, RIM); for (let d = 0.2; d < 1.2; d += 0.2) f.block(...at(B, t, d), ...B.n, 0.03, y + 0.14, y + 1.04, 0.02, RIM); }
  }
  COURT.forEach((q, i) => { const e = edge(COURT[(i + 1) % 4], q), Y = front(f, e); field(f, e, YARD, 0, e.len, -drop, INNER); f.quad(RIM, V(at(e, 0, 0.15), INNER), V(at(e, e.len, 0.15), INNER), V(at(e, e.len, 0.15), INNER - 0.14), V(at(e, 0, 0.15), INNER - 0.14), N(e)); f.quad(RIM, V(at(e, 0, 0.15), INNER), V(at(e, e.len, 0.15), INNER), V(e.b, INNER), V(e.a, INNER), UP); f.quad(RIM, V(at(e, 0, 0.15), INNER - 0.14), V(at(e, e.len, 0.15), INNER - 0.14), V(e.b, INNER - 0.14), V(e.a, INNER - 0.14), DOWN);
    const m = Math.round(e.len / 2.9); for (let j = 0; j < m; j++) [1.3, 5.75, 9.2, 12.1].forEach((y, k) => { const from = i === 3 && j === 1 && k ? SLABS[k - 1] + 0.14 : y; Y.window((e.len * (j + 0.5)) / m, from, 1.05, y + (k > 2 ? 1.4 : 1.75) - from, { frame: WHITE, bar: WHITE, fw: 0.07, out: 0.02, bars: [1, 1], depth: 0 }); }); }); // one door on each balcony
}

/* ---------- no. 9 ---------- */
const YELLOW = paint('#bca988', 'brick'), PALE = paint('#b9b7a6', 'ochre'), BLOCKS = paint('#bdb8a9', 'brick'), HEAD = paint('#c5b190', 'brick'), SHADE = paint('#8a6a4a', 0), DARK = paint('#6d5338', 'brick'), RED = paint('#7e2f2a', 'wood'), SASH = paint('#dad8d2', 0), SILL = paint('#6f655b', 'granite');
const TILE = paint('#9b5b52', 'copper'), LIP = paint('#7d4038', 'copper'), PIPE = paint('#6b4f41', 0), CLOTH = paint('#1f2022', 0), LEAD = paint('#6d6f70', 0), GLASS = paint('#8fa0ab', 0);
const EAVE = 11.4, T = [4.1, 6.95, 9.75, 12.65, 15.35, 18.15, 21.05], ENDS = [1.85, 24.55], PIPES = [3.45, 22.75], PUB = [3.75, 13.3];

function nine(p, f, drop) {
  const E = NINE.map((a, i) => edge(a, NINE[(i + 1) % NINE.length])), [west, street, east, yard] = E, L = street.len, F = front(f, street), [a0, a1] = PIPES;
  const ledge = (y0, y1, d, hex, a = 0, b = L) => F.block((a + b) / 2, b - a, y0, y1, d, hex);
  E.forEach((e, i) => { if (i !== 1) field(f, e, YELLOW, 0, e.len, -drop, i > 2 ? EAVE - 0.18 : EAVE); }); field(f, street, YELLOW, 0, L, 2.85, EAVE); field(f, street, PALE, a0, a1, -drop, 2.85); for (const [a, b] of [[0, a0], [a1, L]]) field(f, street, BLOCKS, a, b, -drop, 2.85);

  // Ground floor: the pub's glass in red frames, then smooth pale plaster with a red door; at the end a tall gateway.
  const o = { frame: RED, bar: RED, fw: 0.09, out: 0.03, lit: 1 }, w = (PUB[1] - PUB[0]) / 5;
  for (let i = 0; i < 5; i++) if (i === 2) F.door(PUB[0] + w * 2.5, 2.62, w - 0.5, { ...o, glass: RED, bars: [1, 1], door: true, panes: true }); else F.window(PUB[0] + w * (i + 0.5), 0.35, w - 0.12, 2.25, { ...o, bars: [1, 0], shop: true });
  for (const t of [15.45, 21]) F.window(t, 0.55, 1.35, 2, { ...o, fw: 0.06, bars: [0, 0], lit: 0.5 });
  F.door(18.2, 2.3, 0.85, { ...o, glass: RED, bars: [0, 1], door: true });
  for (const t of ENDS) { F.door(t, 4.35, 1.3, { frame: BLOCKS, glass: PALE, bar: PALE, fw: 0.08, out: 0.02, bars: [1, 1], door: true, depth: 0.6 }); F.block(t - 1.02, 0.55, 1.35, 1.5, 0.1, BLOCKS); F.block(t + 1.02, 0.55, 1.35, 1.5, 0.1, BLOCKS); }
  ledge(2.85, 2.93, 0.18, LIP, a0, a1); F.lines([-drop], drop + 0.3, SILL, 0, L, 0.03);

  const A = (t, [y, d]) => V(at(street, t, d), y), fold = [[2.84, 0.2], [2.5, 1.35], [2.28, 1.35]], [b0, b1] = [PUB[0] - 0.1, PUB[1] + 0.1]; // the pub's black awning
  for (const i of [0, 1]) { f.quad(CLOTH, A(b0, fold[i]), A(b1, fold[i]), A(b1, fold[i + 1]), A(b0, fold[i + 1]), i ? N(street) : UP); f.quad(CLOTH, A(b0, fold[i]), A(b1, fold[i]), A(b1, fold[i + 1]), A(b0, fold[i + 1]), i ? back(street) : DOWN); }

  // Windows: flat arches of brick, those below with a keystone and a white board under them.
  const sash = { frame: SASH, bar: SASH, fw: 0.09, out: 0.02, depth: 0.2, bars: [1, 1], arch: 0.14 };
  for (const t of [...ENDS, ...T]) {
    const end = ENDS.includes(t); if (!end) { F.window(t, 3.42, 1.1, 1.45, { ...sash, bars: [1, 0] }); arch(f, street, t, 4.75, 1.14, 0.14, 0.3, HEAD, 0.03); F.block(t, 0.24, 4.84, 5.2, 0.08, HEAD); field(f, street, SASH, t - 0.55, t + 0.55, 2.95, 3.36, 0.02); F.block(t, 1.14, 3.34, 3.42, 0.08, LIP); }
    F.window(t, 6.75, 1.05, 2.05, sash); arch(f, street, t, 8.67, 1.1, 0.14, 0.3, HEAD, 0.03); F.block(t, 1.3, 6.54, 6.66, 0.14, SILL); F.block(t, 1.05, 6.66, 6.75, 0.05, LIP);
    F.window(t, 9.68, 0.85, 0.42, { frame: DARK, bar: DARK, fw: 0.04, out: 0.02, bars: [1, 0], depth: 0.16 });
  }
  F.lines([3.85, 4.35], 0.14, paint('#a9a184', 'brick'), 0, L, 0.008);
  // Courses: a toothed one between the floors under a strip of red sheet, two dark lines under the small windows, a tall toothed cornice.
  ledge(5.62, 5.8, 0.16, HEAD); ledge(5.8, 5.86, 0.24, LIP); teeth(f, street, HEAD, 0, L, 5.4, 5.62, 0.14, 0.26); ledge(5.28, 5.4, 0.1, HEAD); field(f, street, SHADE, 0, L, 5.4, 5.62, 0.02);
  for (const y of [9.32, 9.5]) ledge(y, y + 0.09, 0.07, DARK); field(f, street, SHADE, 0, L, 10.36, 10.75, 0.02); teeth(f, street, HEAD, 0, L, 10.36, 10.75, 0.18, 0.52); ledge(10.24, 10.36, 0.08, HEAD); ledge(10.75, 10.95, 0.2, HEAD); ledge(10.95, 11.05, 0.26, DARK); ledge(11.05, 11.26, 0.32, HEAD); ledge(11.26, EAVE, 0.4, LIP);
  for (const t of PIPES) F.drain(t, -drop, 11.1, PIPE, 0.25);
  T.forEach((t, i) => { if (i === 6) return; const m = (t + T[i + 1]) / 2; for (const y of i % 2 ? [4.35] : [8.15, 4.35]) F.block(m, 0.22, y - 0.14, y + 0.14, 0.03, LEAD); });

  // The roof: a saddle along the street, its ridge under the sheet of no. 7, over a deep yard side.
  const k = 6.6, rise = 2.7, s0 = V(at(street, 0, 0.4), EAVE), s1 = V(at(street, L, 0.4), EAVE), r0 = V(at(west, west.len - k), EAVE + rise), r1 = V(at(east, k), EAVE + rise), rear = E.slice(3), y0 = V(NINE[0], EAVE), y1 = V(NINE[3], EAVE);
  f.quad(TILE, s0, s1, r1, r0, UP); f.quad(TILE, r0, r1, y1, V(NINE[4], EAVE), UP); f.tri(TILE, r0, V(NINE[4], EAVE), V(NINE[9], EAVE), UP); f.tri(TILE, r0, V(NINE[9], EAVE), y0, UP);
  for (let i = 5; i < 9; i++) f.tri(TILE, V(NINE[4], EAVE), V(NINE[i], EAVE), V(NINE[i + 1], EAVE), UP);
  f.tri(YELLOW, y0, s0, r0, N(west)); f.tri(YELLOW, s1, y1, r1, N(east));
  for (const e of rear) f.quad(LIP, V(e.a, EAVE - 0.18), V(e.b, EAVE - 0.18), V(e.b, EAVE + 0.02), V(e.a, EAVE + 0.02), N(e));
  const slope = (t, d, up = 0.06) => V(at(street, t, 0.4 - d), EAVE + (d * rise) / (k + 0.4) + up); // roof lights of the aerial photo
  for (const [x, d] of [[2.2, 2.6], [6.2, 2.6], [11, 2.9], [13.3, 3], [15.7, 2.8], [20.6, 3], [22.5, 2.9]]) { const s = x < 7 ? 0.55 : 0.36; f.quad(LEAD, slope(x - s, d - s), slope(x + s, d - s), slope(x + s, d + s), slope(x - s, d + s), UP); f.quad(GLASS, slope(x - s + 0.08, d - s + 0.08, 0.075), slope(x + s - 0.08, d - s + 0.08, 0.075), slope(x + s - 0.08, d + s - 0.08, 0.075), slope(x - s + 0.08, d + s - 0.08, 0.075), UP); }
  for (const [x, z] of [[-996.5, 861.7], [-992, 864.8], [-981.6, 863.8]]) f.chimney(...place([x, z]), EAVE + 1, EAVE + rise + 0.9, 0.8, 0.8, DARK);
  const Y = front(f, yard); for (const t of [2.4, 5.2, 8, 10.9]) for (const y of [3.4, 6.7]) Y.window(t, y, 1.05, 1.6, { frame: SASH, bar: SASH, fw: 0.07, out: 0.02, bars: [1, 1], depth: 0 });
}

const S7 = edge(SW, SE), S9 = edge(NINE[1], NINE[2]);
export default [
  { name: 'Andra Långgatan 7, mansard with seven pointed dormers', at: [-969, 861], gone: [[-969.6, 843.4]], origin: O, heading: 0, door: at(S7, SHOPS[0][1] - 0.6, 0.6), build: seven, shops: SHOPS.map(([a, b]) => counter(S7, [a + (b - a - 1.2) / 4, a + ((b - a - 1.2) * 3) / 4], b - 0.6, 3.78, TOP, true, { y: 4.4, out: 0.08 })) },
  { name: 'Andra Långgatan 9, yellow brick with toothed courses', at: [-986, 863], origin: O, heading: 0, door: at(S9, 18.2, 0.6), build: nine, shops: [counter(S9, [PUB[0] + 0.955, PUB[0] + 2.865, PUB[0] + 6.685, PUB[0] + 8.595], PUB[0] + 4.775, 2.62, EAVE, true, { y: 2.95, out: 0.2 })] },
];
