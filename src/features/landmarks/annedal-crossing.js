// Annedal's church and the shops beside it, in the bend of Brunnsgatan: a closed block of yellow-brown brick under a pyramid of brown tiles with a lantern
// on top, and two floors of glass between dark brown posts under a row of concrete vaults.
// Places, plans and the heights of eaves and ridges: the city's base map and aerials (CC0). The side of the church to the car park and the corner of the
// shops: colour photos in a thesis of 2011 (docs/reference/annedal-crossing.md). The bay at the shops' north end came later, between the aerials of 2015 and 2019.
// Guesses: the other three sides of the church, the front of that later bay, the shops from the sixth vault on and on their south and east sides.
// Church and shops had their names on the walls: left out.
import { paint } from '../../core/landmark-kit.js';
import { hash01 } from '../../core/geo.js';
import { onto } from './corner-turrets.js';
import { LIT, UNLIT, at, threshold } from './facade.js';
import { counter } from './haga-dragonen.js';
import { edge } from './linne-row.js';

const flat = (h) => paint(h, 0);
const CLAY = paint('#a6977d', 'brick'), MARK = flat('#6e5a3c'), TILES = paint('#72605a', 'tile'), EAVES = flat('#2f2926'), SHEET = flat('#38302d'), PALE = paint('#c7d2d6', 'pane'), RIDGE = flat('#8a8580'), OAK = flat('#8a6040'), BLACK = flat('#1d1b1a');
const POST = flat('#524744'), BAND = flat('#6a4e4e'), RED = flat('#9c4a42'), PANEL = paint('#cbb0a4', 'brick'), CASSETTE = flat('#74605a'), FOOT = flat('#8f908d'), STRIP = flat('#c9ccc8'), SHELL = paint('#a8aaa1', 'roofing'), CONCRETE = flat('#aaaba2'), GRAVEL = paint('#8d8c85', 'roofing'), GUTTER = flat('#4b4644');
const UP = [0, 1, 0], DOWN = [0, -1, 0], SEA = 17.6, V = ([x, z], y) => [x, y, z];

/* ---------- the church ---------- */
const C = [-485.7, 1575.5], ringAt = (o, list) => list.map(([x, z]) => [x - o[0], z - o[1]]);
// Corners from the east one, against the clock: the front to the car park is the first side.
const WALLS = ringAt(C, [[-470, 1570.3], [-488.5, 1559.3], [-490.9, 1559.9], [-501.9, 1578.5], [-501.3, 1580.8], [-482.7, 1591.8], [-480.5, 1591.2], [-469.5, 1572.6]]);
const ROOF = ringAt(C, [[-469, 1569.5], [-488.3, 1558], [-491.7, 1558.9], [-503.2, 1578.3], [-502.3, 1581.6], [-482.9, 1593.1], [-479.7, 1592.2], [-468.2, 1572.8]]);
const SIDES = WALLS.map((a, i) => edge(a, WALLS[(i + 1) % 8])), [FRONT] = SIDES, LEFT = SIDES[7];

/* ---------- the shops ---------- */
const A = [-451.1, 1545.3], U = [-0.507, 0.862], Q = (t, s) => [U[0] * t + U[1] * s, U[1] * t - U[0] * s]; // t = southwards along the side to the church, s = away from it; the roof's north-west corner is 0, 0
const NORTH = edge(Q(0.6, 18.7), Q(0.6, 1.2)), WEST = edge(Q(0.6, 1.2), Q(50.4, 1.2)), SOUTH = edge(Q(50.4, 1.2), Q(50.4, 27.4)), EAST = edge(Q(50.4, 27.4), Q(5.2, 27.4)), STEP = edge(Q(5.2, 27.4), Q(5.2, 18.7)), NOOK = edge(Q(5.2, 18.7), Q(0.6, 18.7));
const VAULT = 6.05, FIRST = 8.5, HALF = VAULT / 2, valley = (k) => FIRST + k * VAULT, TOP = 8.9, CROWN = 10.4, DOOR = valley(3) - 0.6 + 0.9, STEPS = 0.6; // DOOR: along WEST

export default [
  { name: 'Saronkyrkan', at: [-485.7, 1575.5], origin: C, heading: 0, door: at(FRONT, 1.1, 0.6), sea: SEA, build: church },
  { name: 'Brunnsgatan, shops under the vaults', at: [-453, 1578], origin: A, heading: 0, door: at(WEST, DOOR, 0.6), sea: SEA, build: vaults, solids: [[at(WEST, DOOR - 1.65), at(WEST, DOOR + 1.65), at(WEST, DOOR + 1.65, STEPS), at(WEST, DOOR - 1.65, STEPS)]], shops: [counter(WEST, [DOOR - 7.6, DOOR - 3.9], DOOR, 3.5, TOP, true, { y: 4.62, out: 0.16, t: DOOR - 5.75 })] },
];

function church(p, f, drop) {
  const N = (e) => [e.n[0], 0, e.n[1]], put = (e, t, w, y0, y1, d, hex) => f.block(...at(e, t), ...e.n, w, y0, y1, d, hex);
  const scaled = (r, k) => r.map(([x, z]) => [x * k, z * k]);
  f.walls(WALLS, -drop, 13.45, CLAY);

  // Under the eaves a band of glass on all four sides; small windows with a flat arch half way up.
  const small = (e, t) => { f.window(...at(e, t), ...e.n, 6.3, 1.2, 1.5, { frame: SHEET, fw: 0.07, out: 0.02, bars: [0, 0], arch: 0.28, lit: 0.4, depth: 0.2 }); put(e, t, 1.35, 6.16, 6.24, 0.05, MARK); };
  const slit = (e, t, y, h) => { f.window(...at(e, t), ...e.n, y, 0.47, h, { frame: SHEET, fw: 0.04, out: 0.01, bars: [0, 0], lit: 0.5, depth: 0.16 }); for (const u of [-0.15, 0, 0.15]) put(e, t + u, 0.1, y + h + 0.26, y + h + 0.36, 0.05, MARK); };
  for (const i of [0, 2, 4, 6]) {
    const e = SIDES[i]; f.window(...at(e, e.len / 2), ...e.n, 12.5, 18.6, 0.85, { frame: SHEET, fw: 0.08, out: 0.05, bars: [5, 0], bar: SHEET, thick: 0.05, lit: 0.6, depth: 0.12 });
    if (i) for (const t of [5.4, 9, 12.6, 16.2]) small(e, t);
  }
  for (const t of [1.9, 11.2, 15.6, 17.4, 19.3]) small(FRONT, t);
  const DOORS = threshold(p, ...at(FRONT, 4.4), ...FRONT.n, 3.4), SILL = DOORS + 0.15; // the terrace before the church is higher than y = 0
  for (let i = 0; i < 11; i++) slit(FRONT, 10.8 + i * 0.89, SILL, 4 - SILL);

  // The entrance: a lattice of warm brown wood and glass doors under a lean-to roof of the same tiles, which runs on round the corner.
  f.window(...at(FRONT, 4.4), ...FRONT.n, DOORS, 3.4, 4.1 - DOORS, { frame: SHEET, fw: 0.08, out: 0.04, bars: [3, 1], glass: OAK, bar: SHEET, door: true, panes: true, depth: 0.14 });
  p.steps(...at(FRONT, 4.4), ...FRONT.n, 3.6, DOORS); // down the bank before it
  put(FRONT, 1.45, 2.1, -drop, 4.1, 0.08, OAK); { const P = onto(...at(FRONT, 0), FRONT.n); for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) { const t = 0.65 + i * 0.32, y = 3.8 - j * 0.34; f.quad(BLACK, P(t - 0.08, y - 0.08, 0.1), P(t + 0.08, y - 0.08, 0.1), P(t + 0.08, y + 0.08, 0.1), P(t - 0.08, y + 0.08, 0.1), N(FRONT)); } }
  {
    const k = 1.3 / (1 + LEFT.n[0] * FRONT.n[0] + LEFT.n[1] * FRONT.n[1]), O = FRONT.a, M = [O[0] + (LEFT.n[0] + FRONT.n[0]) * k, O[1] + (LEFT.n[1] + FRONT.n[1]) * k];
    const inn = [at(LEFT, 0.9), O, at(FRONT, 8.3)], out = [at(LEFT, 0, 1.3), M, at(FRONT, 9.3, 1.3)], ends = [at(LEFT, 0), at(FRONT, 9.3)], y0 = 4.3, y1 = 5.7;
    for (const [i, e] of [[0, LEFT], [1, FRONT]]) {
      f.quad(TILES, V(out[i], y0), V(out[i + 1], y0), V(inn[i + 1], y1), V(inn[i], y1), [e.n[0], 1, e.n[1]]); f.quad(EAVES, V(out[i], y0 - 0.16), V(out[i + 1], y0 - 0.16), V(out[i + 1], y0), V(out[i], y0), N(e));
      f.quad(EAVES, V(i ? O : ends[0], y0 - 0.16), V(out[i], y0 - 0.16), V(out[i + 1], y0 - 0.16), V(i ? ends[1] : O, y0 - 0.16), DOWN);
    }
    for (const [o, w, q, e, s] of [[out[0], ends[0], inn[0], LEFT, 1], [out[2], ends[1], inn[2], FRONT, -1]]) { const n = [e.n[1] * -s, 0, e.n[0] * s]; f.tri(TILES, V(o, y0), V(w, y0), V(q, y1), [n[0], 0.6, n[2]]); f.quad(EAVES, V(o, y0 - 0.16), V(w, y0 - 0.16), V(w, y0), V(o, y0), n); }
  }

  // Roof, lantern and the sign on its tip.
  const crown = (r, y0, top, y1) => { // tiles from the ring at y0 up to `top` at y1, or to a point, pale strips along the hips
    r.forEach((a, i) => { const j = (i + 1) % 8; if (top) f.quad(TILES, V(a, y0), V(r[j], y0), V(top[j], y1), V(top[i], y1), UP); else f.tri(TILES, V(a, y0), V(r[j], y0), [0, y1, 0], UP); p.limb([a[0], y0 + 0.02, a[1]], top ? [top[i][0], y1 + 0.02, top[i][1]] : [0, y1 + 0.02, 0], 0.07, 0.07, RIDGE, 4); });
  };
  const eaves = (r, w, y, h) => { f.walls(r, y - h, y, EAVES); r.forEach((a, i) => { const j = (i + 1) % 8; f.quad(EAVES, V(a, y - h), V(r[j], y - h), V(w[j], y - h), V(w[i], y - h), DOWN); }); };
  const foot = scaled(ROOF, 0.455), cap = scaled(ROOF, 0.485);
  eaves(ROOF, WALLS, 13.7, 0.3); crown(ROOF, 13.7, foot, 17.4);
  f.walls(foot, 17.4, 19.6, SHEET); eaves(cap, foot, 19.75, 0.2); crown(cap, 19.75, null, 23.3);
  foot.forEach((a, i) => { if (i % 2) return; const e = edge(a, foot[i + 1]); for (let k = -2; k <= 2; k++) f.window(...at(e, e.len / 2 + k * 1.75), ...e.n, 17.72, 1.62, 1.65, { frame: SHEET, fw: 0.05, out: 0.03, bars: [0, 0], glass: PALE, depth: 0.1 }); });
  p.limb([0, 23.2, 0], [0, 25.3, 0], 0.05, 0.03, EAVES, 6); { const H = SIDES[0], P = (u, y) => { const [x, z] = [-H.n[1] * u, H.n[0] * u]; return [x, y, z]; }; p.limb(P(-0.65, 24.7), P(0.65, 24.7), 0.03, 0.03, EAVES, 5); for (let i = 0; i < 12; i++) { const c = (k) => P(Math.cos(k * Math.PI / 6) * 0.42, 24.7 + Math.sin(k * Math.PI / 6) * 0.42); p.limb(c(i), c(i + 1), 0.025, 0.025, EAVES, 4); } }
}

function vaults(p, f, drop) {
  const on = (e) => onto(...at(e, 0), e.n), N = (e) => [e.n[0], 0, e.n[1]], put = (e, t, w, y0, y1, d, hex) => f.block(...at(e, t), ...e.n, w, y0, y1, d, hex), P = (t, s, y) => V(Q(t, s), y);
  const ring = [NORTH, WEST, SOUTH, EAST, STEP, NOOK].map((e) => e.a), along = [U[0], 0, U[1]], back = N(NORTH);
  f.walls(ring, -drop, 1.55, FOOT); f.walls(ring, 1.55, 8.6, POST); f.band(ring, 4.25, 5.7, 0.12, BAND);
  const line = (e, t0, t1) => put(e, (t0 + t1) / 2, t1 - t0, 5.02, 5.14, 0.19, RED);
  line(NORTH, 3, NORTH.len + 0.19); line(WEST, 0, DOOR - 2);

  const pane = (e, t, w, y, h, bars = 1, shop = false) => f.window(...at(e, t), ...e.n, y, w, h, { frame: POST, fw: 0.05, out: 0.03, bars: [bars, 0], bar: POST, thick: 0.06, lit: 0.6, depth: 0.12, shop });
  const panel = (e, t, w, y0, y1, hex) => { put(e, t - w / 4 - 0.015, w / 2 - 0.05, y0, y1, 0.05, hex); put(e, t + w / 4 + 0.015, w / 2 - 0.05, y0, y1, 0.05, hex); };
  /** Ground floor from t - w / 2 to t + w / 2: a pale strip, below it shop windows ('w'), brick ('b') or doors ('d'), one letter for each part of the width. */
  const low = (e, t, w, parts) => {
    put(e, t, w - 0.1, 3.6, 4.15, 0.04, STRIP); for (let k = 1; k < parts.length * 2; k++) put(e, t - w / 2 + (k * w) / parts.length / 2, 0.06, 3.6, 4.15, 0.06, POST);
    [...parts].forEach((c, k) => { const u = w / parts.length, m = t - w / 2 + (k + 0.5) * u; if (c === 'b') put(e, m, u - 0.12, 1.55, 3.5, 0.05, PANEL); else if (c === 'w') pane(e, m, u - 0.2, 1.7, 1.75, 1, true); });
  };
  const high = (e, t, w, kind) => { if (kind === 'glass') pane(e, t, w - 0.15, 5.85, 2.1); else panel(e, t, w, 5.8, 7.95, CASSETTE); };

  // The long sides: a wide bay under each vault, a narrow light under each valley, glass in the arches.
  const arc = (k, i, r = 0, n = 12) => { const u = (i / n) * 2 - 1, rise = CROWN - TOP, R = (HALF * HALF + rise * rise) / (2 * rise), h = u * HALF; return [valley(k) + HALF + h * (1 - r / R), TOP + Math.sqrt(Math.max(0, R * R - h * h)) - (R - rise) - r]; };
  const SHELLS = 7, THICK = 0.16, S0 = 0, S1 = 28.3;
  for (const [e, s, dir, t, kinds, grounds] of [
    [WEST, 1.2, -1, (v) => v - 0.6, ['glass', 'glass', 'glass', 'sheet', 'sheet', 'sheet', 'glass'], ['bb', 'ww', 'bw', '', 'bb', 'ww', 'bw']],
    [EAST, 27.4, 1, (v) => 50.4 - v, ['sheet', 'sheet', 'glass', 'sheet', 'glass', 'sheet', 'sheet'], ['bb', 'bb', 'bb', 'bb', 'bb', 'bb', 'bb']]]) {
    const s0 = s + dir * 0.02;
    for (let k = 0; k < SHELLS; k++) {
      const last = k === 6 && e === WEST, m = t(valley(k) + HALF) - (last ? 0.2 : 0), w = VAULT - (last ? 1.3 : 1.15); high(e, m, w, kinds[k]); if (grounds[k]) low(e, m, w, grounds[k]);
      if (k) { pane(e, t(valley(k)), 0.7, 5.85, 2.1, 0); if (grounds[k] && grounds[k - 1]) put(e, t(valley(k)), 0.75, 1.55, 3.5, 0.05, PANEL); }
      const lit = [0, 1, 2].map((q) => (hash01(k * 7 + q * 3 + s) < 0.5 ? LIT : UNLIT));
      for (let i = 0; i < 12; i++) { const [a, ya] = arc(k, i, THICK), [b, yb] = arc(k, i + 1, THICK); const y0 = k === 6 && i === 11 ? 8.6 : 8.15; f.quad(lit[Math.floor(i / 4)], P(a, s0, y0), P(b, s0, y0), P(b, s0, yb), P(a, s0, ya), N(e)); }
      for (const i of [4, 8]) { const [a, y] = arc(k, i, THICK); put(e, t(a), 0.09, 8.15, y, 0.07, POST); }
      put(e, t(valley(k)), 0.34, 8.15, TOP - 0.02, e === WEST ? 1.18 : 0.88, GUTTER);
    }
    put(e, e.len / 2, e.len, 8, 8.15, 0.06, POST);
  }

  // The flat strip and the later bay north of the vaults; the two short sides.
  high(EAST, EAST.len - 1.5, 2.6, 'sheet'); low(EAST, EAST.len - 1.5, 2.6, 'b');
  high(WEST, 5.95, 3.3, 'glass'); low(WEST, 5.95, 3.3, 'b'); high(WEST, 2, 3.4, 'glass'); low(WEST, 2, 3.4, 'w');
  for (let k = 0; k < 4; k++) { const w = NORTH.len / 4; high(NORTH, (k + 0.5) * w, w - 0.4, k ? 'glass' : 'sheet'); low(NORTH, (k + 0.5) * w, w - 0.4, ['bb', 'ww', 'wb', 'wb'][k]); }
  for (let k = 0; k < 6; k++) { const w = SOUTH.len / 6; high(SOUTH, (k + 0.5) * w, w - 0.4, k < 2 ? 'glass' : 'sheet'); low(SOUTH, (k + 0.5) * w, w - 0.4, k < 2 ? 'ww' : 'bb'); }
  for (let k = 0; k < 2; k++) { const w = STEP.len / 2; high(STEP, (k + 0.5) * w, w - 0.4, 'sheet'); low(STEP, (k + 0.5) * w, w - 0.4, 'bb'); }
  high(NOOK, NOOK.len / 2, NOOK.len - 0.5, 'sheet'); low(NOOK, NOOK.len / 2, NOOK.len - 0.5, 'bb');

  // Entrance: glass doors on the highest ground across them, under a round hood.
  const y = Math.max(...[-1.3, 0, 1.3].map((u) => p.ground(...at(WEST, DOOR + u, 0.3)))) + 0.05;
  f.window(...at(WEST, DOOR), ...WEST.n, y, 2.6, 2.5, { frame: POST, fw: 0.1, out: 0.04, bars: [3, 0], glass: POST, bar: POST, door: true, panes: true, depth: 0.16 });
  put(WEST, DOOR, 2.9, -drop, y - 0.02, 0.3, CONCRETE); put(WEST, DOOR, 3.3, -drop, y - 0.19, STEPS, CONCRETE); // two steps; the ramp rises to them from the north
  { const W = on(WEST), r = 1.5, c = (i) => [Math.cos((i / 10) * Math.PI) * r, Math.sin((i / 10) * Math.PI) * r], Y = 4.1, D = 1.9;
    for (let i = 0; i < 10; i++) { const [a, ya] = c(i), [b, yb] = c(i + 1), n = [WEST.n[1] * (a + b), ya + yb, -WEST.n[0] * (a + b)]; f.quad(BAND, W(DOOR + a, Y + ya, 0), W(DOOR + b, Y + yb, 0), W(DOOR + b, Y + yb, D), W(DOOR + a, Y + ya, D), n); f.tri(STRIP, W(DOOR, Y, D), W(DOOR + a, Y + ya, D), W(DOOR + b, Y + yb, D), N(WEST)); }
    put(WEST, DOOR, 3, 3.75, Y, D + 0.02, STRIP); }

  // Roof: seven thin shells which stand out over the walls, a gravel strip, and the low vault of the later bay.
  for (let k = 0; k < SHELLS; k++) for (let i = 0; i < 12; i++) {
    const [a, ya] = arc(k, i), [b, yb] = arc(k, i + 1), [c, yc] = arc(k, i, THICK), [d, yd] = arc(k, i + 1, THICK), sl = (yb - ya) / (b - a), n = [-along[0] * sl, 1, -along[2] * sl];
    f.quad(SHELL, P(a, S0, ya), P(b, S0, yb), P(b, S1, yb), P(a, S1, ya), n);
    for (const [s, w, e] of [[S0, 1.2, WEST], [S1, 27.4, EAST]]) { f.quad(CONCRETE, P(c, s, yc), P(d, s, yd), P(b, s, yb), P(a, s, ya), N(e)); f.quad(CONCRETE, P(c, s, yc), P(d, s, yd), P(d, w, yd), P(c, w, yc), n.map((v) => -v)); }
  }
  const slab = (t0, t1, s0, s1, sides) => { // flat roof with a dark edge on the named sides
    f.quad(GRAVEL, P(t0, s0, TOP), P(t1, s0, TOP), P(t1, s1, TOP), P(t0, s1, TOP), UP); f.quad(GUTTER, P(t0, s0, 8.6), P(t1, s0, 8.6), P(t1, s1, 8.6), P(t0, s1, 8.6), DOWN);
    const q = { n: [P(t0, s0, 0), P(t0, s1, 0), back], s: [P(t1, s0, 0), P(t1, s1, 0), along], w: [P(t0, s0, 0), P(t1, s0, 0), N(WEST)], e: [P(t0, s1, 0), P(t1, s1, 0), N(EAST)] };
    for (const c of sides) { const [a, b, n] = q[c]; f.quad(GUTTER, [a[0], 8.6, a[2]], [b[0], 8.6, b[2]], [b[0], TOP, b[2]], [a[0], TOP, a[2]], n); }
  };
  slab(4.6, FIRST, 0, S1, 'wens'); slab(50.4, 51.1, 0.01, S1 - 0.01, 'wesn'); slab(0, 4.6, 0, 19.05, 'wen');
  const bow = (i) => [(i / 6) * 4.6, TOP + Math.sin((i / 6) * Math.PI) * 0.7];
  for (let i = 0; i < 6; i++) { const [a, ya] = bow(i), [b, yb] = bow(i + 1), sl = (yb - ya) / (b - a); f.quad(SHELL, P(a, 0, ya), P(b, 0, yb), P(b, 19.05, yb), P(a, 19.05, ya), [-along[0] * sl, 1, -along[2] * sl]); for (const [s, e] of [[0, WEST], [19.05, EAST]]) f.quad(CONCRETE, P(a, s, TOP), P(b, s, TOP), P(b, s, yb), P(a, s, ya), N(e)); }
  for (const s of [12.3, 15.7]) { const r = [Q(22, s), Q(29.5, s), Q(29.5, s + 2), Q(22, s + 2)]; f.walls(r, 8.8, 11.7, STRIP); f.quad(SHELL, ...r.map((v) => V(v, 11.7)), UP); } // two long hoods over the middle
}
