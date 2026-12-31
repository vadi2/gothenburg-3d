// Two houses of the Dickson foundation in Haga, both by Hans Hedlund: Löjtnanten of 1892, four wings round a closed yard, and Majoren's south house of 1898.
// Known from the city museum's programme: year, architect, three floors, red brick with patterns, rough plaster and raised corner parts on Löjtnanten, yellow
// brick patterns and a lower part with a terrace on Majoren, the fore-gardens with iron fences on Haga Nygata and Västra Skansgatan.
// Read off photos: Löjtnanten's north-east and south-west corners with all four fronts, Majoren's round corner on Haga Nygata and one of its yard walls.
// Read off the city's aerial photo: the roofs, chimneys and skylights, the bay on Västra Skansgatan, Majoren's gables and terrace.
// Guesses: heights to about half a metre, the far half of each long front of Löjtnanten (laid out as the near half), and Majoren's windows and door
// away from that corner. Names and signs are left out.
import { paint } from '../../core/landmark-kit.js';
import { front, spread } from './haga-corners.js';
import { back, door, inner } from './linne-east.js';
import { edge, ledge, off } from './linne-row.js';
import { at } from './school-jarntorget.js';
import { row } from '../../yards/linnegatan-west-gardens.js';

const plaster = (h) => paint(h, 'ochre'), brick = (h) => paint(h, 'brick'), sheet = (h) => paint(h, 'copper'), granite = (h) => paint(h, 'granite'), flat = (h) => paint(h, 0);
const RED = brick('#ad7765'), OCHRE = plaster('#dbb88a'), STONE = granite('#b5ada0'), SHEET = sheet('#965d4c'), RIM = sheet('#82503f'), TILE = paint('#94594a', 'tile'), YELLOW = brick('#d3b38c'), CHIM = brick('#c9a878');
const SASH = flat('#5d4b40'), GREEN = flat('#5f6a5c'), IRON = flat('#25282a'), PIPE = flat('#2e3033'), DARK = flat('#2c3137'), SKY = flat('#39424b'), FRAME = flat('#c9b7a8'), OAK = paint('#4f4a36', 'wood');
const UP = [0, 1, 0], N3 = (n, s = 1) => [n[0] * s, 0, n[1] * s];
const round = (ring) => ring.map((a, i) => edge(a, ring[(i + 1) % ring.length]));
const from = ([x0, z0], ring) => ring.map(([x, z]) => [x - x0, z - z0]);
/** Flat piece of roof seen from above, any convex outline. */
const face = (f, hex, ...q) => { for (let i = 1; i + 1 < q.length; i++) f.tri(hex, q[0], q[i], q[i + 1], UP); };
const V = ([x, z], y) => [x, y, z];
/** A stretch of wall from y0 to y1. */
const wall = (f, e, y0, y1, hex) => f.quad(hex, V(e.a, y0), V(e.b, y0), V(e.b, y1), V(e.a, y1), N3(e.n));
/** Point on a front: `t` along it, `y` up, `d` out. */
const on = (e) => (t, y, d = 0) => V(off(at(e, t), e.n, d), y);

// Löjtnanten. The outline runs with the house on its left, from the cut corner in the north-west.
const LO = [-646.5, 927.7];
const L = from(LO, [[-662.6, 894.5], [-665.5, 896.4], [-667.8, 905.6], [-663.4, 906.7], [-670.2, 934.2], [-674.5, 933.1], [-677.8, 947], [-676, 949.7], [-666.6, 952.2], [-665.5, 947.7], [-638.5, 954.2], [-639.6, 958.6], [-630.3, 960.9], [-626.8, 958.9], [-615.2, 908.4], [-617.1, 905.3]]);
const LY = from(LO, [[-656, 937.8], [-657.4, 935.7], [-650.9, 910.4], [-648.9, 909.2], [-629.3, 914.4], [-628.2, 916.5], [-634, 940.9], [-636, 942.3]]);
const FOOT = 1.3, ZIG = 4.25, HALF = 6.15, FRIEZE = 10.2, EAVE = 11.7, SILLS = [2.05, 5.2, 8.25], RIDGE = 3.9;
// What stands on each front, at distances from its left end. wide, pair, one: windows on all floors; slit: small ones; door, gate: an entrance under one window;
// arch: a big arched window under a pair. A second number: half the width of the small gable over it, or a strip hanging down from the frieze ('drop').
const FRONTS = {
  1: [[2.6, 'wide'], [6.9, 'one', 1.35]],
  3: [[3, 'pair'], [6.8, 'pair'], [10.4, 'gate'], [18.6, 'pair'], [22.2, 'pair'], [25.7, 'one']],
  5: [[3.4, 'door', 1.3], [6, 'slit'], [8.7, 'wide'], [11.7, 'wide']],
  7: [[1.9, 'one'], [6, 'arch', 2.3]],
  9: [[2.6, 'pair'], [6.4, 'one', 'drop'], [9.8, 'pair'], [13.9, 'door', 1.6], [18, 'pair'], [21.4, 'one', 'drop'], [25.2, 'pair']],
  11: [[3.6, 'arch', 2.3], [7.7, 'one']],
  13: [[3, 'slit'], [6.2, 'door', 1.3], [9.3, 'pair'], [13.8, 'pair'], [17.2, 'pair'], [20.7, 'gate', 'drop'], [24.2, 'pair'], [27.6, 'pair'], [31.1, 'one', 'drop'], [34.6, 'pair'], [38, 'pair'], [42.5, 'pair'], [45.6, 'door', 1.3], [48.8, 'slit']],
  15: [[2.8, 'wide'], [6.6, 'pair', 1.7], [9.6, 'pair'], [14.2, 'pair'], [18.6, 'pair', 'drop'], [23.4, 'pair'], [28.2, 'pair', 'drop'], [32.6, 'pair'], [37.2, 'pair'], [40.2, 'pair', 1.7], [44, 'wide']],
};
const PIERS = { 13: [11.2, 40.6], 15: [11.2, 35.6] }; // brick piers where the raised corner parts end

// Majoren's south house, a U open to the north. The corners towards Haga Nygata are round from the first floor up.
const MA = [-579, 887.6];
const M = from(MA, [[-591.4, 873.7], [-597, 896.8], [-594.8, 899.2], [-564.8, 901.5], [-562.3, 899], [-561, 878.7], [-572, 877.6], [-572.8, 888], [-574.6, 889.5], [-583.7, 888.9], [-581.4, 878.5], [-583.1, 875.8]]);

// The fences of the fore-gardens on Västra Skansgatan and Haga Nygata, each with the place of its gap in front of an entrance.
const GARDENS = [[2, 5, 10.4], [8, 11, 13.9]].map(([a, b, gap]) => { const n = edge(L[a + 1], L[b - 1]).n; return [edge(off(L[a], n, -0.2), off(L[b], n, -0.2)), gap]; }), GAP = 1.7;
const PIECES = GARDENS.flatMap(([e, gap]) => [[0, gap - GAP], [gap + GAP, e.len]].map(([a, b]) => [e, a, b]));
const beds = PIECES.map(([e, a, b]) => [at(e, a), at(e, b), off(at(e, b), e.n, -1.15), off(at(e, a), e.n, -1.15)]);
const hedges = PIECES.map(([e, a, b], i) => row(off(at(e, a), e.n, -0.75), off(at(e, b), e.n, -0.75), { h: 1.2, wide: 0.75, luck: (i * 0.37) % 1 }));

export default [
  { name: 'Haga, Dickson house of 1892', at: [-625, 930], origin: LO, heading: 0, door: [-615.6 - LO[0], 910 - LO[1]], build: lojtnanten, fine: true, solids: beds, hedges },
  { name: 'Haga, Dickson house of 1898', at: [-590, 890], origin: MA, heading: 0, door: [-595.5 - MA[0], 886 - MA[1]], build: majoren },
];

/** The small panes in the top third of a window whose glass stands 0.18 m back. */
function panes(f, e, t, y, w, h) {
  const P = on(e), v0 = y + h * 0.64, v1 = y + h - 0.12, r = 0.012, bar = (a, b, c, d) => f.fine.quad(SASH, P(a, c, -0.13), P(b, c, -0.13), P(b, d, -0.13), P(a, d, -0.13), N3(e.n)), k = Math.round(w / 0.21);
  bar(t - w / 2, t + w / 2, v0 - 0.03, v0 + 0.03); bar(t - w / 2, t + w / 2, (v0 + v1) / 2 - r, (v0 + v1) / 2 + r);
  for (let i = 1; i < k; i++) { const u = t - w / 2 + (w * i) / k; bar(u - r, u + r, v0, v1); }
}
/** Plaster fields between brick strips, from t0 to t1; every `eye`-th one a small window. */
function fields(f, e, t0, t1, y0, y1, pitch = 0.62, eye = 0) {
  const P = on(e), n = Math.max(1, Math.round((t1 - t0) / pitch)), w = (t1 - t0) / n;
  for (let i = 0; i < n; i++) { const a = t0 + w * i + 0.1, b = a + w - 0.2, hole = eye && i % eye === eye >> 1; f.quad(hole ? DARK : OCHRE, P(a, y0, 0.02), P(b, y0, 0.02), P(b, y1, 0.02), P(a, y1, 0.02), N3(e.n)); }
}
/** Pale band with a brick zigzag, left open where `gaps` = [from, to] say so. */
function zigzag(f, e, gaps) {
  const P = on(e), n = Math.round(e.len / 0.42), w = e.len / n, y0 = ZIG + 0.04, y1 = ZIG + 0.36, k = 0.055;
  for (let i = 0; i < n; i++) {
    const a = w * i, m = a + w / 2, b = a + w; if (gaps.some(([u, v]) => b > u && a < v)) continue;
    f.quad(OCHRE, P(a, ZIG, 0.015), P(b, ZIG, 0.015), P(b, ZIG + 0.4, 0.015), P(a, ZIG + 0.4, 0.015), N3(e.n));
    f.quad(RED, P(a, y1, 0.025), P(a + 2 * k, y1, 0.025), P(m + k, y0, 0.025), P(m - k, y0, 0.025), N3(e.n)); f.quad(RED, P(b - 2 * k, y1, 0.025), P(b, y1, 0.025), P(m + k, y0, 0.025), P(m - k, y0, 0.025), N3(e.n));
  }
}
/** Toothed brick course where the plaster begins, broken by the windows in `holes`. */
function toothed(f, e, holes) {
  let s = 0; for (const [a, b] of [...holes.sort((q, r) => q[0] - r[0]), [e.len, e.len]]) {
    const l = a - s, n = Math.round(l / 0.3); if (l > 0.1) f.block(...at(e, (s + a) / 2), ...e.n, l, HALF + 0.02, HALF + 0.12, 0.05, RED);
    for (let i = 0; i < n; i++) f.block(...at(e, s + (l * (i + 0.5)) / n), ...e.n, 0.15, HALF - 0.1, HALF + 0.02, 0.04, RED); s = b;
  }
}
/** Gable over the eaves at `t`: plaster fields in brick, a sheet roof `deep` metres back into the main one. `clip` = half-hipped. */
function gable(f, e, t, hw, rise, deep, clip = false) {
  const P = on(e), g = (u, v, d) => P(t + u, EAVE + v, d), D = 0.1, F = 0.36, W = hw + 0.28, c = clip ? 0.42 : 0, vc = rise * (1 - c), R = clip ? -0.7 : F, line = (u) => rise * (1 - Math.abs(u) / hw); // height of the wall at u
  const top = c ? [[c * hw, vc - 0.02], [-c * hw, vc - 0.02]] : [[0, rise - 0.12]];
  { const q = [[-hw, -0.02], [hw, -0.02], ...top].map(([u, v]) => g(u, v, D)); for (let i = 1; i + 1 < q.length; i++) f.tri(RED, q[0], q[i], q[i + 1], N3(e.n)); }
  const n = Math.max(3, Math.round((2 * hw) / 0.55)), w = (2 * hw) / n; // fields that follow the slope
  for (let i = 0; i < n; i++) { const a = -hw + w * i + 0.09, b = a + w - 0.18, lid = (u) => Math.min(line(u) - 0.3, vc - 0.32, 1.45), ha = lid(a), hb = lid(b); if (Math.max(ha, hb) > 0.12) f.quad(OCHRE, g(a, 0.02, D + 0.015), g(b, 0.02, D + 0.015), g(b, Math.max(0.03, hb), D + 0.015), g(a, Math.max(0.03, ha), D + 0.015), N3(e.n)); }
  for (const s of [-1, 1]) {
    const lip = [s * W, -0.28 * (rise / hw)], q = [g(...lip, F), g(s * c * hw, vc, F), g(0, rise, R), g(0, rise, -deep), g(...lip, -deep)]; face(f, SHEET, ...q);
    f.quad(RIM, g(...lip, F), g(s * c * hw, vc, F), g(s * c * hw, vc - 0.24, F), g(lip[0], lip[1] - 0.24, F), N3(e.n)); f.quad(RIM, g(lip[0], lip[1] - 0.02, F), g(s * c * hw, vc - 0.02, F), g(s * c * hw, vc - 0.02, 0), g(lip[0], lip[1] - 0.02, 0), [0, -1, 0]);
  }
  if (c) { face(f, SHEET, g(-c * hw, vc, F), g(c * hw, vc, F), g(0, rise, R)); f.quad(RIM, g(-c * hw, vc, F), g(c * hw, vc, F), g(c * hw, vc - 0.24, F), g(-c * hw, vc - 0.24, F), N3(e.n)); f.quad(RIM, g(-c * hw, vc - 0.02, F), g(c * hw, vc - 0.02, F), g(c * hw, vc - 0.02, 0), g(-c * hw, vc - 0.02, 0), [0, -1, 0]); }
}
/** Skylights at `ts` along the eave line `e`, in a slope that rises `rise` over `run` metres; `wide` = larger ones in pale frames. */
function skylights(f, e, ts, run, rise, y, wide = false, u = 0.42) {
  const l = Math.hypot(run, rise), s = [rise / l, run / l], P = (t, k, up) => { const [x, z] = off(at(e, t), e.n, -run * k + s[0] * up); return [x, y + rise * k + s[1] * up, z]; };
  for (const t of ts) for (const [w, h, up, hex] of wide ? [[0.62, 0.15, 0.06, FRAME], [0.46, 0.105, 0.075, SKY]] : [[0.45, 0.095, 0.06, PIPE], [0.37, 0.075, 0.075, SKY]]) f.quad(hex, P(t - w, u - h, up), P(t + w, u - h, up), P(t + w, u + h, up), P(t - w, u + h, up), UP);
}
const pairs = (ts, d) => ts.flatMap((t) => [t - d, t + d]);
const chimney = (f, [x, z], y0, y1, w, d, capped) => { f.chimney(x, z, y0, y1, w, d, CHIM); if (capped) f.walls([[x - w / 2 - 0.1, z - d / 2 - 0.1], [x - w / 2 - 0.1, z + d / 2 + 0.1], [x + w / 2 + 0.1, z + d / 2 + 0.1], [x + w / 2 + 0.1, z - d / 2 - 0.1]], y1 - 0.5, y1 - 0.3, CHIM); };

/** One of Löjtnanten's fronts. */
function dress(p, f, drop, i, e) {
  const F = front(f, e), P = on(e), corner = e.len < 4.1 && !(i in FRONTS), side = !corner && !(i in FRONTS), list = corner ? [[e.len / 2, 'wide']] : side ? [[e.len / 2, 'slit']] : FRONTS[i], gaps = [], holes = [], gabled = corner ? [[0, e.len]] : [];
  const o = { frame: RED, bar: SASH, fw: 0.17, out: 0.045, depth: 0.18, lit: 0.4, arch: 0.12 };
  const win = (t, y, w, h, n) => { if (y < HALF && y + h > HALF) holes.push([t - w / 2 - 0.17, t + w / 2 + 0.17]); F.window(t, y, w, h, { ...o, bars: [n, 0] }); panes(f, e, t, y, w, h); F.block(t, w + 0.36, y - 0.19, y - 0.02, 0.1, STONE); };
  const cellar = (t) => { const y = Math.max(0.45, p.ground(...at(e, t)) + 0.3); if (y < 0.72) F.window(t, y, 0.5, 1.12 - y, { frame: STONE, fw: 0.05, out: 0.09, bar: SASH, bars: [1, 0], thick: 0.02, lit: 0.1, depth: 0.05 }); };
  wall(f, e, -drop, FOOT, STONE); wall(f, e, FOOT, HALF, RED); wall(f, e, HALF, FRIEZE, OCHRE); wall(f, e, FRIEZE, EAVE, RED);
  ledge(f, e, FOOT - 0.14, FOOT, 0.09, STONE);
  const w0 = corner ? 0.3 : 0.42; for (const t of [w0 / 2, e.len - w0 / 2]) F.block(t, w0, HALF, FRIEZE, 0.035, RED);
  for (const [t, kind, over] of list) {
    const G = typeof over === 'number' ? over : 0, trio = kind === 'pair' || kind === 'arch' ? [-0.6, 0.6] : [0], wide = kind === 'wide', w = wide ? (corner ? 1.75 : 1.85) : kind === 'one' || kind === 'door' || kind === 'gate' ? 0.98 : 0.84;
    if (kind === 'slit') { holes.push([t - 0.3, t + 0.3]); SILLS.forEach((y, k) => { F.window(t, y + 0.3, 0.38, k ? 0.85 : 1.05, { ...o, arch: false, bars: [0, 0], fw: 0.11 }); F.block(t, 0.7, y + 0.03, y + 0.17, 0.08, STONE); }); cellar(t); continue; }
    SILLS.forEach((y, k) => {
      if (k === 0 && kind === 'arch') { F.window(t, 2.1, 2.7, 1.85, { ...o, fw: 0.24, bars: [3, 0], arch: 0.7 }); F.block(t, 3.3, 1.92, 2.07, 0.1, STONE); return; }
      if (k === 0 && (kind === 'door' || kind === 'gate')) {
        const gate = kind === 'gate', q = gate ? 2.1 : 1.15, tall = gate ? 4.05 : 3.45;
        door(p, F, t, q, tall, { ...o, fw: 0.24, glass: OAK, bar: OAK, arch: gate ? true : 0.45 }); if (gate) gaps.push([t - 1.45, t + 1.45]);
        else { const a = tall + 0.62, b = tall + 0.2; face(f, SHEET, P(t - 0.95, a, 0.04), P(t + 0.95, a, 0.04), P(t + 0.95, b, 0.85), P(t - 0.95, b, 0.85)); f.quad(RIM, P(t - 0.95, b, 0.85), P(t + 0.95, b, 0.85), P(t + 0.95, b - 0.12, 0.85), P(t - 0.95, b - 0.12, 0.85), N3(e.n)); face(f, RIM, P(t - 0.95, b - 0.12, 0.85), P(t + 0.95, b - 0.12, 0.85), P(t + 0.95, a - 0.05, 0.04), P(t - 0.95, a - 0.05, 0.04)); gaps.push([t - 1, t + 1]); }
        return;
      }
      for (const u of trio) win(t + u, y, w, k === 1 ? 1.75 : 1.62, wide ? 2 : 1);
    });
    if (kind !== 'door' && kind !== 'gate') for (const u of trio) cellar(t + u * 0.9);
    if (kind === 'arch') { const a = 4.55, W = 2.35; f.quad(SHEET, P(t - W, a, 0.02), P(t + W, a, 0.02), P(t + W, a - 0.22, 0.36), P(t - W, a - 0.22, 0.36), [e.n[0], 1, e.n[1]]); F.block(t, 2 * W, a - 0.42, a - 0.21, 0.34, RIM); gaps.push([t - W, t + W]); }
    if (G) { F.block(t - G + 0.16, 0.3, HALF, EAVE, 0.1, RED); F.block(t + G - 0.16, 0.3, HALF, EAVE, 0.1, RED); F.block(t, 2 * G, FRIEZE - 0.05, FRIEZE + 0.12, 0.1, RED); gable(f, e, t, G, G * 1.05 + 0.15, 4.2, true); gabled.push([t - G, t + G]); }
    if (over === 'drop') { F.block(t, 1.9, FRIEZE - 0.12, FRIEZE + 0.05, 0.07, RED); for (const s of [-1, 1]) F.block(t + s * 0.88, 0.14, FRIEZE - 0.12, EAVE - 0.25, 0.07, RED); }
  }
  zigzag(f, e, gaps); toothed(f, e, holes);
  if (corner) { // its gable, with a brick rail, two small windows and a half-round light
    const m = e.len / 2, y = EAVE + 0.62, N = N3(e.n), arc = (k) => P(m + 0.55 * Math.cos((k * Math.PI) / 6), EAVE + 1.62 + 0.24 * Math.sin((k * Math.PI) / 6), 0.14); gable(f, e, m, m, 2.7, 5);
    F.block(m, 2.2, y - 0.14, y, 0.13, RED); for (const u of [-0.24, 0.24]) f.quad(DARK, P(m + u - 0.17, y + 0.06, 0.135), P(m + u + 0.17, y + 0.06, 0.135), P(m + u + 0.17, y + 0.6, 0.135), P(m + u - 0.17, y + 0.6, 0.135), N);
    F.block(m, 1.35, y + 0.68, y + 0.96, 0.13, RED); for (let k = 0; k < 6; k++) f.tri(DARK, P(m, EAVE + 1.62, 0.14), arc(k), arc(k + 1), N);
  }
  // The frieze: free stretches between the gables, with small windows in the wings.
  let s = 0.3; for (const [a, b] of [...gabled.sort((q, r) => q[0] - r[0]), [e.len - 0.3, 0]]) { if (a - s > 0.8) { fields(f, e, s, a - 0.05, FRIEZE + 0.32, EAVE - 0.4, 0.62, !corner && a - s > 9 ? 5 : 0); } s = b + 0.05; }
  for (const [a, b] of gabled) fields(f, e, a + 0.3, b - 0.3, FRIEZE + 0.25, EAVE - 0.1, 0.55);
  F.brackets(FRIEZE - 0.14, FRIEZE + 0.02, 0.36, 0.17, 0.06, RED); ledge(f, e, FRIEZE + 0.02, FRIEZE + 0.18, 0.07, RED); ledge(f, e, EAVE - 0.28, EAVE - 0.12, 0.08, RED);
  for (const t of PIERS[i] ?? []) { F.block(t, 0.75, FOOT, EAVE - 0.12, 0.2, RED); F.drain(t < e.len / 2 ? t + 0.55 : t - 0.55, -drop, EAVE - 0.15, PIPE); }
  if (e.len > 9) F.drain(i === 5 ? 10.2 : 0.3, -drop, EAVE - 0.15, PIPE);
}

function lojtnanten(p, f, drop) {
  const E = round(L), Y = round(LY); E.forEach((e, i) => dress(p, f, drop, i, e)); f.band(L, EAVE - 0.12, EAVE, 0.45, RIM);
  // Plastered yard walls with brick round the windows.
  for (const e of Y) { wall(f, e, -drop, 1.1, RED); wall(f, e, 1.1, EAVE, OCHRE); ledge(f, e, EAVE - 0.35, EAVE - 0.05, 0.14, RED); ledge(f, e, HALF - 1.4, HALF - 1.2, 0.03, RED); }
  back(f, Y, [1, 3, 5, 7], SILLS, { frame: RED, bar: SASH, fw: 0.12, arch: 0.12 });
  // Tiled saddles over the four wings: planes of the street fronts (west, south, east, north) and of the yard, the ridge half way.
  const R = [E[3], E[9], E[13], E[15]], lie = [Y[1], Y[7], Y[5], Y[3]], deep = R.map((e, i) => (e.a[0] - (lie[i].a[0] + lie[i].b[0]) / 2) * e.n[0] + (e.a[1] - (lie[i].a[1] + lie[i].b[1]) / 2) * e.n[1]);
  const out = inner(R, [-0.45, -0.45, -0.45, -0.45]), top = inner(R, deep.map((d) => d / 2)), low = inner(R, deep.map((d) => d + 0.35)), yard = inner(R, deep), Q = R.map((_, i) => edge(low[(i + 1) % 4], low[i]));
  R.forEach((e, i) => {
    const j = (i + 1) % 4, y = EAVE, r = EAVE + RIDGE, m = edge(out[i], out[j]), tip = (k) => V(out[k].map((v, q) => v + (top[k][q] - v) * 0.45), y + RIDGE * 0.45);
    face(f, TILE, V(at(m, 3.5), y), V(at(m, m.len - 3.5), y), tip(j), V(top[j], r), V(top[i], r), tip(i)); // without its outer tips, which would stick out at the cut corners
    face(f, TILE, V(low[i], y), V(low[j], y), V(top[j], r), V(top[i], r));
    f.quad(RIM, V(low[i], y), V(low[j], y), V(low[j], y - 0.14), V(low[i], y - 0.14), N3(e.n, -1)); f.quad(RIM, V(low[i], y - 0.14), V(low[j], y - 0.14), V(yard[j], y - 0.14), V(yard[i], y - 0.14), [0, -1, 0]);
    const south = [i === 1, i === 3], gap = (w) => (w ? 0.75 : 0.56); // the slopes to the sun have the larger windows: to the street in the south wing, to the yard in the north wing
    skylights(f, m, pairs(spread(m.len * 0.25, m.len * 0.75, m.len > 40 ? 5 : 4), gap(south[0])), deep[i] / 2 + 0.45, RIDGE, EAVE, south[0]); skylights(f, Q[i], pairs(spread(Q[i].len * 0.08, Q[i].len * 0.92, i % 2 ? 4 : 3), gap(south[1])), deep[i] / 2 + 0.35, RIDGE, EAVE, south[1]);
    for (const t of [0.36, 0.64]) chimney(f, off(at(m, m.len * t), m.n, -deep[i] / 2 - 1.4), EAVE + 2, EAVE + RIDGE + 1.2, 0.8, 1.2);
  });
  for (const e of [Y[0], Y[2], Y[4], Y[6]]) { const m = at(e, e.len / 2), far = (q) => Math.hypot(q[0] - m[0], q[1] - m[1]); face(f, TILE, V(e.a, EAVE), V(e.b, EAVE), V(yard.reduce((a, b) => (far(b) < far(a) ? b : a)), EAVE)); } // behind the yard's cut corners
  // Steep sheet roofs over the corner parts, each up to a point beside a tall yellow chimney.
  const go = ([x, z], { n }, d) => [x + n[1] * d, z - n[0] * d]; // `d` metres on along a front
  const parts = [
    [L[1], L[2], go(L[3], E[2], 7), go(L[0], E[15], -10.4), L[0]],
    [L[5], L[6], L[7], L[8], go(L[9], E[8], 7), go(L[4], E[4], -7)],
    [L[11], L[12], L[13], go(L[13], E[13], 11.2), go(L[10], E[10], -7)],
    [L[14], L[15], go(L[15], E[15], 11.2), go(go(L[15], E[15], 11.2), E[13], -12.4), go(L[14], E[13], -11.2)],
  ];
  parts.forEach((ring, i) => {
    const g = p.grow(ring, 0.45), c = ring.reduce((q, v) => [q[0] + v[0] / ring.length, q[1] + v[1] / ring.length], [0, 0]), tip = EAVE + 5.3;
    g.forEach((a, k) => face(f, SHEET, V(a, EAVE + 0.01), V(g[(k + 1) % g.length], EAVE + 0.01), V(c, tip)));
    const s = [[1, 1], [1, -1], [-1, -1], [-1, 1]][i]; chimney(f, [c[0] + s[0] * 1.3, c[1] + s[1] * 1.3], EAVE + 3, tip + 1.5, 0.95, 1.3, true);
  });
  for (const [i, t, low = 0] of [[1, 2.6], [5, 10.2, 0.1], [7, 1.9, 0.27], [11, 7.7], [13, 3], [13, 48.8, 0.05], [15, 2.8], [15, 44]]) { const [x, z] = off(at(E[i], t), E[i].n, -0.75); f.dormer(x, z, ...E[i].n, EAVE + 1 - low, 1.7, 0.55, 1.2, RIM, RIM, { rise: 0.16, sill: 0.12, trim: 0.3, frame: RIM, bar: SASH, fw: 0.04, bars: [4, 0] }); }
  bay(p, f, drop, E[3], 14.4);
  // Fore-gardens: a hedge behind an iron fence, open in front of the door.
  for (const [e, gap] of GARDENS) garden(p, f, e, gap);
}
/** Three-sided brick bay for the stairs, with a small sheet roof under the second floor's window. */
function bay(p, f, drop, e, t) {
  const S = [[-1.5, 0], [-0.8, 1.1], [0.8, 1.1], [1.5, 0]].map(([u, d]) => off(at(e, t + u), e.n, d)), top = 7.4;
  for (let i = 0; i < 3; i++) { const s = edge(S[i], S[i + 1]), F = front(f, s); wall(f, s, -drop, FOOT, STONE); wall(f, s, FOOT, top, RED); zigzag(f, s, []); if (i === 1) for (const y of [2.6, 5.4]) { F.window(0.8, y, 0.9, 1.4, { frame: RED, bar: SASH, fw: 0.12, out: 0.03, bars: [1, 1], arch: 0.12 }); F.block(0.8, 1.2, y - 0.16, y - 0.02, 0.09, STONE); } face(f, SHEET, V(off(s.a, e.n, 0.18), top), V(off(s.b, e.n, 0.18), top), V(at(e, t), top + 0.95)); f.quad(RIM, V(off(s.a, e.n, 0.18), top), V(off(s.b, e.n, 0.18), top), V(off(s.b, e.n, 0.18), top - 0.16), V(off(s.a, e.n, 0.18), top - 0.16), N3(s.n)); }
  const F = front(f, e); F.window(t, SILLS[2] + 0.25, 0.98, 1.4, { frame: RED, bar: SASH, fw: 0.17, out: 0.045, bars: [1, 1], arch: 0.12, depth: 0.18 });
}
/** Iron fence along `e`, open round `gap`. */
function garden(p, f, e, gap) {
  const k = Math.round((gap - GAP) / 2.2), n = k + Math.round((e.len - gap - GAP) / 2.2), P = on(e);
  for (let i = 0; i < n; i++) {
    const [a, b] = i < k ? [((gap - GAP) * i) / k, ((gap - GAP) * (i + 1)) / k] : [e.len - ((e.len - gap - GAP) * (i - k + 1)) / (n - k), e.len - ((e.len - gap - GAP) * (i - k)) / (n - k)], m = (a + b) / 2;
    const g = p.ground(...at(e, m));
    f.block(...off(at(e, a), e.n, -0.03), ...e.n, 0.06, g - 0.4, g + 1.15, 0.06, IRON);
    for (const s of [1, -1]) { const bar = (u0, u1, y0, y1) => f.fine.quad(IRON, P(u0, y0, 0.01 * s), P(u1, y0, 0.01 * s), P(u1, y1, 0.01 * s), P(u0, y1, 0.01 * s), N3(e.n, s)); for (const y of [0.15, 0.9]) bar(a, b, g + y, g + y + 0.03); for (let u = a + 0.12; u < b; u += 0.16) bar(u - 0.009, u + 0.009, g + 0.05, g + 1.02); }
  }
}

function majoren(p, f, drop) {
  const E = round(M), BASE = 2, TOP = 11.9, SILL = [2.35, 5.65, 8.9], TALL = 1.85, RISE = 4.4, BAY = 4.75, FLOOR = 9.9, END = 5.8; // FLOOR, END: the terrace at the north end of the west wing, and how far it reaches
  const o = { frame: RED, bar: GREEN, bars: [1, 1], fw: 0.09, out: 0.02, depth: 0.2, lit: 0.4, arch: 0.22 };
  const window = (F, t, y, w) => {
    F.window(t, y, w, TALL, o); F.block(t, w + 0.3, y - 0.24, y - 0.05, 0.12, STONE);
    const P = on(F.e), r = 0.32, q = (k, d) => { const a = (k / 9) * Math.PI, c = Math.cos(a), s = Math.sin(a); return P(t + c * (w / 2 + 0.12 + d), y + TALL - 0.16 + s * (0.3 + d), 0.03); }; // every other brick of the arch yellow
    for (let k = 1; k < 8; k += 2) f.quad(YELLOW, q(k, 0.02), q(k + 1, 0.02), q(k + 1, r), q(k, r), N3(F.e.n));
  };
  const stripes = (F, ys) => F.lines(ys, 0.08, YELLOW, 0, F.e.len, 0.015);
  const levels = SILL.flatMap((y) => [y - 0.12, y + 0.14, y + 1.08, y + 1.24]);
  const diamond = (e, t, y) => { const P = on(e); [[0.8, YELLOW], [0.58, RED], [0.36, YELLOW], [0.15, RED]].forEach(([r, hex], i) => f.quad(hex, P(t - r, y, 0.012 + i * 0.006), P(t, y - r * 1.25, 0.012 + i * 0.006), P(t + r, y, 0.012 + i * 0.006), P(t, y + r * 1.25, 0.012 + i * 0.006), N3(e.n))); };
  const cols = { 0: [2.2, 5, 8.6, 11.4, 15, 17.8, 21.3], 2: [2.6, 5.4, 9.4, 12.2, 15, 17.8, 20.6, 24.6, 27.4], 4: [2.4, 5.6, 8.6, 11.6, 14.8, 17.8], 5: [2.8, 8.2], 11: [2.6, 5.9] };
  E.forEach((e, i) => {
    const F = front(f, e), street = i in cols, corner = i === 1 || i === 3;
    wall(f, e, -drop, BASE, STONE); wall(f, e, BASE, corner ? BAY : TOP, RED); ledge(f, e, -drop, 0.55, 0.05, STONE); ledge(f, e, BASE, BASE + 0.14, 0.09, RED);
    if (corner) { rounded(e); return; }
    if (street) for (const t of [0.4, e.len - 0.4]) { F.block(t, 0.8, 0.55, BASE, 0.03, YELLOW); F.corners([t], BASE + 0.14, 4.4, 0.75, YELLOW); }
    for (const t of cols[i] ?? (e.len > 5 ? spread(0.4, e.len - 0.4, Math.round(e.len / 2.9)) : [e.len / 2])) {
      const way = i === 0 && t === 11.4;
      if (way) { door(p, F, t, 1.3, 3.9, { frame: YELLOW, fw: 0.24, glass: OAK, bar: OAK, arch: 0.5 }); }
      for (const y of way ? SILL.slice(1) : SILL) window(F, t, y, street ? 1.2 : 1.1);
      const g = p.ground(...at(e, t)); if (!way && g < 0.4) F.window(t, Math.max(0.7, g + 0.45), 0.55, 0.75, { frame: STONE, fw: 0.08, out: 0.05, bar: SASH, bars: [1, 0], thick: 0.02, lit: 0.1, depth: 0.05 });
    }
    stripes(F, levels); if (street && e.len > 15) { const [a, b] = i === 2 ? [7.4, 22.6] : i === 0 ? [6.8, 13.2] : [4, 13.2]; for (const t of [a, b]) diamond(e, t, 9.7); }
    F.brackets(TOP - 0.55, TOP - 0.38, 0.4, 0.18, 0.1, YELLOW); ledge(f, e, TOP - 0.38, TOP - 0.2, 0.12, RED); if (e.len > 9) F.drain(e.len - 0.25, -drop, TOP - 0.2, PIPE);
  });
  /** Round corner from the first floor to the eaves, on a console of stepped brick over a small niche. */
  function rounded(e) {
    const U = [[0, 0], [0.09, 0.42], [0.24, 0.68], [0.76, 0.68], [0.91, 0.42], [1, 0]], ring = (k) => U.map(([u, d]) => off(at(e, e.len * (0.5 + (u - 0.5) * (0.55 + 0.45 * k))), e.n, d * k)), F = front(f, e), hull = ring(1);
    for (const t of [0.35, e.len - 0.35]) F.block(t, 0.7, 0.55, BASE, 0.03, YELLOW);
    for (let j = 0; j < 5; j++) { const a = ring(0.2 + j * 0.2), y = BAY - 0.7 + j * 0.14; for (let k = 0; k < 5; k++) { const s = edge(a[k], a[k + 1]); wall(f, s, y, y + 0.14, RED); } f.tri(RED, V(a[0], y), V(a[2], y), V(a[3], y), [0, -1, 0]); f.tri(RED, V(a[0], y), V(a[3], y), V(a[5], y), [0, -1, 0]); f.tri(RED, V(a[0], y), V(a[1], y), V(a[2], y), [0, -1, 0]); f.tri(RED, V(a[3], y), V(a[4], y), V(a[5], y), [0, -1, 0]); }
    for (let k = 0; k < 5; k++) { const s = edge(hull[k], hull[k + 1]), S = front(f, s); wall(f, s, BAY, TOP, RED); ledge(f, s, BAY, BAY + 0.14, 0.03, YELLOW); if (k === 2) for (const y of SILL.slice(1)) window(S, s.len / 2, y, 1.1); stripes(S, levels.slice(4)); S.brackets(TOP - 0.55, TOP - 0.38, 0.4, 0.18, 0.1, YELLOW); ledge(f, s, TOP - 0.38, TOP - 0.2, 0.12, RED); }
    F.block(e.len / 2, 1.25, 3.05, 3.95, 0.2, RED); F.block(e.len / 2, 1.4, 2.98, 3.08, 0.27, RED); for (const s of [-0.42, 0.42]) F.block(e.len / 2 + s, 0.4, 2.7, 2.98, 0.2, RED); f.quad(DARK, ...[[-0.2, 3.2], [0.2, 3.2], [0.2, 3.75], [-0.2, 3.75]].map(([u, y]) => on(e)(e.len / 2 + u, y, 0.21)), N3(e.n));
  }
  // Roof: tiled saddles over the three wings, a gable at the end of each of the outer two, the round corners as fans.
  const arc = (e, d) => [[0, 0], [0.09, 0.42], [0.24, 0.68], [0.76, 0.68], [0.91, 0.42], [1, 0]].map(([u, q]) => off(at(e, e.len * u), e.n, q + d));
  const [W, , S, , O] = E, half = [[W, E[9]], [S, E[8]], [O, E[6]]].map(([e, y]) => Math.max(...[y.a, y.b].map((q) => (e.a[0] - q[0]) * e.n[0] + (e.a[1] - q[1]) * e.n[1])) / 2), cut = at(W, END), endE = O.b, H = TOP + RISE;
  const line = (e, d, q, k) => { const a = off(e.a, e.n, d), u = [(e.b[0] - e.a[0]) / e.len, (e.b[1] - e.a[1]) / e.len], w = (q[0] - a[0]) * k[0] + (q[1] - a[1]) * k[1], c = u[0] * k[0] + u[1] * k[1]; return [a[0] + (u[0] * w) / c, a[1] + (u[1] * w) / c]; }; // where the line `d` out of a front meets the gable's plane (point q, normal k)
  const cross = (d) => inner([W, S, O, edge(O.b, W.a)], [...d, 0]), rid = cross(half), yard = cross(half.map((h) => h * 2 + 0.3)), dirW = [(W.b[0] - W.a[0]) / W.len, (W.b[1] - W.a[1]) / W.len], nE = E[5].n;
  const wO = line(W, 0.45, cut, dirW), wR = line(W, -half[0], cut, dirW), wI = line(W, -half[0] * 2 - 0.3, cut, dirW), eO = line(O, 0.45, endE, nE), eR = line(O, -half[2], endE, nE), eI = line(O, -half[2] * 2 - 0.3, endE, nE);
  const w1 = off(W.b, W.n, 0.45), s0 = off(S.a, S.n, 0.45), s1 = off(S.b, S.n, 0.45), e0 = off(O.a, O.n, 0.45);
  face(f, TILE, V(wO, TOP), V(w1, TOP), V(rid[1], H), V(wR, H)); face(f, TILE, V(s0, TOP), V(s1, TOP), V(rid[2], H), V(rid[1], H)); face(f, TILE, V(e0, TOP), V(eO, TOP), V(eR, H), V(rid[2], H));
  face(f, TILE, V(wI, TOP), V(yard[1], TOP), V(rid[1], H), V(wR, H)); face(f, TILE, V(yard[1], TOP), V(yard[2], TOP), V(rid[2], H), V(rid[1], H)); face(f, TILE, V(yard[2], TOP), V(eI, TOP), V(eR, H), V(rid[2], H));
  for (const [e, r, a, b] of [[E[1], rid[1], w1, s0], [E[3], rid[2], s1, e0]]) { const q = [a, ...arc(e, 0.35).slice(1, 5), b]; for (let i = 0; i < 5; i++) { face(f, TILE, V(q[i], TOP), V(q[i + 1], TOP), V(r, H)); f.quad(RIM, V(q[i], TOP), V(q[i + 1], TOP), V(q[i + 1], TOP - 0.14), V(q[i], TOP - 0.14), N3(e.n)); } }
  face(f, TILE, V(E[7].a, TOP), V(E[7].b, TOP), V(cross(half.map((h) => h * 2))[2], TOP)); // behind the yard's cut corner
  for (const [a, b] of [[wO, w1], [s0, s1], [e0, eO], [yard[1], wI], [yard[2], yard[1]], [eI, yard[2]]]) { const s = edge(a, b); f.quad(RIM, V(a, TOP), V(b, TOP), V(b, TOP - 0.14), V(a, TOP - 0.14), N3(s.n)); f.quad(RIM, V(a, TOP - 0.14), V(b, TOP - 0.14), V(off(b, s.n, -0.45), TOP - 0.14), V(off(a, s.n, -0.45), TOP - 0.14), [0, -1, 0]); }
  const inside = line(E[9], 0, cut, dirW); // where the gable behind the terrace meets the yard
  // Gable walls with a raised rim; the western one stands behind the terrace.
  for (const [a, r, b, k] of [[wI, wR, wO, dirW.map((v) => -v)], [eO, eR, eI, nE]]) {
    const lift = (q, y) => V(off(q, k, 0.02), y); f.tri(RED, lift(a, TOP - 0.1), lift(b, TOP - 0.1), lift(r, H), N3(k)); if (k !== nE) f.quad(RED, V(inside, FLOOR), V(cut, FLOOR), V(cut, TOP), V(inside, TOP), N3(k));
    for (const s of [a, b]) { const X = (q, y, d) => V(off(q, k, d), y); f.quad(RIM, X(s, TOP + 0.25, 0.15), X(r, H + 0.25, 0.15), X(r, H + 0.25, -0.25), X(s, TOP + 0.25, -0.25), UP); for (const [d, m] of [[0.15, 1], [-0.25, -1]]) f.quad(RIM, X(s, TOP - 0.1, d), X(r, H - 0.1, d), X(r, H + 0.25, d), X(s, TOP + 0.25, d), N3(k, m)); f.quad(RIM, X(s, TOP - 0.1, 0.15), X(r, H - 0.1, 0.15), X(r, H - 0.1, -0.25), X(s, TOP - 0.1, -0.25), [0, -1, 0]); f.quad(RIM, X(s, TOP - 0.1, 0.15), X(s, TOP - 0.1, -0.25), X(s, TOP + 0.25, -0.25), X(s, TOP + 0.25, 0.15), N3([s[0] - r[0], s[1] - r[1]])); }
  }
  const T = [W.a, cut, inside, E[10].a, E[11].a]; face(f, SKY, ...T.map((q) => V(q, FLOOR))); // the terrace's floor, its parapet is the wall itself
  for (const e of [edge(W.a, cut), E[11], E[10], edge(inside, E[9].b)]) { f.quad(OCHRE, V(off(e.a, e.n, -0.3), FLOOR), V(off(e.b, e.n, -0.3), FLOOR), V(off(e.b, e.n, -0.3), TOP), V(off(e.a, e.n, -0.3), TOP), N3(e.n, -1)); f.quad(RIM, V(off(e.a, e.n, 0.1), TOP), V(off(e.b, e.n, 0.1), TOP), V(off(e.b, e.n, -0.32), TOP), V(off(e.a, e.n, -0.32), TOP), UP); }
  for (const [e, h, ts] of [[W, half[0], [10.5, 17]], [O, half[2], [4.5, 11, 17]], [S, half[1], [14, 25]]]) for (const t of ts) chimney(f, off(at(e, t), e.n, -h + 1), TOP + 2.4, H + 1.1, 0.8, 1.1);
}
