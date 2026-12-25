// The last houses of Skolgatan before Skanstorget: boards over painted brick and a fence on the left, red brick with pink bays and a white boarded corner house on the right.
// Read off a photo of the street in the city's report on Skanstorget, 2022 (skanstorget-report in docs/reference/photos.md): walls, colours, windows, hoods, cellar windows, bay, gate and fence of the ends towards the square, scaled along them in
// perspective by the width of the street on the map. Heights of the eaves: the city's survey. Roofs, chimneys: the city's aerial photo of 2025.
// Guesses: the northern half of the brick house (taken as a mirror of the southern), the corner house's fronts on the square and on the hill, all doors but the gates, all yards.
import { paint } from '../../core/landmark-kit.js';
import { front, spread } from './haga-corners.js';
import { skin } from './haga-dragonen.js';
import { back, door, low, shell } from './linne-east.js';
import { bay, edge, ledge, off } from './linne-row.js';
import { at } from './school-jarntorget.js';

const flat = (h) => paint(h, 0), brick = (h) => paint(h, 'brick'), tiles = (h) => paint(h, 'tile');
const STONE = paint('#a39c91', 'granite'), PIPE = flat('#c3b9ab'), CHIM = brick('#a57a68'), DARK = flat('#2e2f2f'), YARD = paint('#d9d2c1', 'ochre');
const O = [-555, 1205], V = ([x, z], y) => [x, y, z], place = ([x, z]) => [x - O[0], z - O[1]], ringOf = (list) => list.map(place), round = (ring) => ring.map((a, i) => edge(a, ring[(i + 1) % ring.length]));

// Every plan runs with the house on its left, and begins with its front on Skolgatan.
const BOARDS = ringOf([[-543.1, 1191.9], [-546.9, 1206.8], [-536, 1208.9], [-532.6, 1193.7]]), BRICK = ringOf([[-553.7, 1204.6], [-549.6, 1187.3], [-560.6, 1184.7], [-564.7, 1202]]);
const WHITE = ringOf([[-556.9, 1217.8], [-553.7, 1204.6], [-564.7, 1202], [-566.4, 1208.3], [-572.7, 1207], [-576.6, 1199.8], [-586.5, 1204.3], [-581.3, 1216.2], [-560.3, 1220.1]]);
/** The stairs of the white house, in the yard. */
const STAIR = ringOf([[-565.6, 1209], [-567.9, 1206.3], [-570.2, 1205.8], [-572.4, 1207.6]]);
/** The fence, and where its door is: a footpath into the yard meets it there. */
const DOOR = 3.1, FENCE = edge(place([-546.75, 1206.5]), place([-548, 1212.5]));

export default [
  { name: 'Skolgatan, boards over painted brick', at: [-540, 1200], origin: O, heading: 0, door: place([-546, 1200]), build: boards, fine: true, solids: [[FENCE.a, FENCE.b, off(FENCE.b, FENCE.n, -0.15), off(FENCE.a, FENCE.n, -0.15)]] },
  { name: 'Skolgatan, red brick with pink bays', at: [-557, 1194], origin: O, heading: 0, door: place([-550.5, 1195]), build: bays, fine: true },
  { name: 'Skolgatan, corner of Skanstorget', at: [-562, 1212], origin: O, heading: 0, door: place([-554.5, 1211]), build: white, fine: true },
];

/** Pale gutter board along the eaves, `a` and `b` metres longer at its ends. */
const soffit = (f, e, y, hex, a = 0, b = 0) => f.block(...at(e, (e.len + b - a) / 2), ...e.n, e.len + a + b, y - 0.18, y - 0.02, 0.63, hex);

/* ---------- boards over painted brick ---------- */
function boards(p, f, drop) {
  const L = { band: 3.6, eave: 9.7, shade: flat('#b5a58f'), trim: flat('#ddceb7') }, SASH = flat('#75564a'), WALL = flat('#e3d5c0'), E = shell(p, f, BOARDS, -drop, L.eave, [[5.2, 3.4]], { wall: WALL, side: WALL, foot: brick('#cfbfae'), footTop: L.band, roof: tiles('#8d6f60'), party: [1, 3], yard: [2], over: 0.6 });
  const e = E[0], F = front(f, e), o = { frame: L.trim, bar: SASH, fw: 0.13, out: 0.05, depth: 0.14, lit: 0.4 };
  for (const t of spread(0.9, e.len - 0.9, 8)) {
    const g = p.ground(...at(e, t)), y = low(p, e, t, 1.25); F.window(t, y, 0.95, 3.05 - y, { ...o, frame: SASH, fw: 0.05, out: 0.01, arch: 0.16, bars: [1, 2] }); F.block(t, 1.25, y - 0.14, y - 0.01, 0.12, L.trim);
    if (y - g > 1.15) F.window(t, g + 0.2, 0.55, 0.42, { frame: STONE, bar: L.trim, bars: [1, 1], fw: 0.05, out: 0.09, depth: 0.05, lit: 0 });
    for (const [s, h] of [[4.45, 1.75], [7.25, 1.65]]) { F.window(t, s, 0.95, h, { ...o, bars: [1, 2] }); F.block(t, 1.45, s - 0.26, s - 0.13, 0.15, L.trim); F.hood(t, s + h + 0.13, 1.4, L.trim, s < 5 ? 'tri' : null, 0.16); }
  }
  ledge(f, e, L.band - 0.05, L.band + 0.2, 0.14, L.trim); ledge(f, e, L.band - 0.3, L.band - 0.2, 0.06, L.trim); soffit(f, e, L.eave, L.trim); F.brackets(L.eave - 0.55, L.eave - 0.16, 1.7, 0.12, 0.5, L.trim); skin(p, f, F, { ...L, joint: null }); front(f, E[1]).lines(Array.from({ length: 27 }, (_, i) => L.band + 0.2 + i * 0.21), 0.025, L.shade);
  F.drain(e.len - 0.12, -drop, L.eave - 0.3, L.trim, 0.12); back(f, E, [2], [1.2, 4.5, 7.3], { frame: L.trim, bar: SASH });
  for (const q of [[-540.6, 1195], [-541.8, 1200.5], [-542.6, 1204]]) f.chimney(...place(q), L.eave + 1.6, L.eave + 4.3, 0.9, 0.7, CHIM);
  fence(p, f, drop);
}
/** Upright boards between two houses, falling in a curve from the taller to the lower one, with a door. */
function fence(p, f, drop) {
  const e = FENCE, wood = flat('#cfd1c8'), dark = flat('#a9aba3'), n = 26, top = (u) => 2.35 + 1.05 * (1 - Math.min(1, u * 1.6)) ** 2, N = [e.n[0], 0, e.n[1]], [x, z] = at(e, DOOR), g = p.ground(x, z), P = (t, y, d = 0) => V(off(at(e, t), e.n, d), y);
  for (let i = 0; i < n; i++) {
    const a = (e.len * i) / n, b = (e.len * (i + 1)) / n, [ya, yb] = [top(i / n) + g, top((i + 1) / n) + g];
    f.quad(wood, P(a, -drop), P(b, -drop), P(b, yb), P(a, ya), N); f.quad(wood, P(a, -drop, -0.15), P(b, -drop, -0.15), P(b, yb, -0.15), P(a, ya, -0.15), [-N[0], 0, -N[2]]); f.quad(dark, P(a, ya, 0.03), P(b, yb, 0.03), P(b, yb, -0.18), P(a, ya, -0.18), [0, 1, 0]);
    if (Math.abs(b - DOOR) > 0.6) f.fine.quad(dark, P(b - 0.025, -drop, 0.02), P(b + 0.025, -drop, 0.02), P(b + 0.025, yb, 0.02), P(b - 0.025, yb, 0.02), N);
  }
  f.block(x, z, ...e.n, 1.1, g - 0.5, g + 2.1, 0.05, dark); f.block(x, z, ...e.n, 0.9, g - 0.5, g + 2, 0.08, flat('#8f938d'));
}

/* ---------- red brick with pink bays ---------- */
function bays(p, f, drop) {
  const eave = 9.5, WALL = brick('#b08a6e'), RED = flat('#a0564c'), PINK = flat('#b9929a'), GROOVE = flat('#8f6a50'), E = shell(p, f, BRICK, -drop, eave, [[5.2, 3.4]], { wall: WALL, side: WALL, roof: tiles('#b8754d'), party: [1, 3], over: 0.4 });
  const e = E[0], F = front(f, e), o = { frame: RED, bar: RED, fw: 0.06, out: 0.01, depth: 0.16, lit: 0.45 }, both = (t) => [t, e.len - t], M = e.len / 2;
  for (const t of both(4.5)) {
    const B = bay(f, e, t - 0.95, t + 0.95, 0.7), y0 = 3.55, y1 = eave - 0.35;
    for (const [w, width] of [[B.face, 1.25], [B.left, 0.44], [B.right, 0.44]]) {
      const G = front(f, w); f.quad(PINK, V(w.a, y0), V(w.b, y0), V(w.b, y1), V(w.a, y1), [w.n[0], 0, w.n[1]]);
      for (const s of [4.35, 7.1]) G.window(w.len / 2, s, width, 1.45, { ...o, bars: [width > 1 ? 1 : 0, 1], depth: 0.05 }); front(f.fine, w).strips(0.16, 0.03, y0, y0 + 0.6, flat('#a07b84'), 0.02);
      front(f.fine, w).strips(0.16, 0.03, 5.95, 6.95, flat('#a07b84'), 0.02);
    }
    F.keep(t - 0.95, t + 0.95, y0, y1); p.prism(B.ring, y0 - 0.06, y0, PINK, PINK); p.prism(p.grow(B.ring, 0.06), y1, y1 + 0.08, tiles('#b8754d'), tiles('#b8754d'));
  }
  for (const s of [4.35, 7.1]) { for (const t of both(1.4)) win(t, s, 0.62); for (const t of both(6.9)) win(t, s, 1.05); }
  function win(t, s, w) { F.window(t, s, w, 1.45, { ...o, bars: [w > 0.8 ? 1 : 0, 1] }); F.block(t, w + 0.2, s - 0.08, s, 0.07, GROOVE); }
  for (const t of both(2.1)) F.window(t, 2, 0.55, 0.6, { ...o, bars: [0, 0] }); for (const t of both(6.9)) { const y = low(p, e, t, 1.35); F.window(t, y, 1.2, 2.85 - y, { ...o, bars: [1, 1] }); }
  (F.gaps ??= []).push([M, 1.5]); F.keep(M - 0.7, M + 0.7, -9, 2.6); door(p, F, M, 1.15, 2.5, { frame: RED, fw: 0.08, out: 0.02, glass: paint('#6a3a2c', 'wood'), bar: RED });
  F.lines([0.75, 1.15, 1.55, 1.95, 2.35, 2.75, 3.1], 0.05, GROOVE); ledge(f, e, 3.35, 3.5, 0.05, WALL); skin(p, f, F, { band: 0, eave: 0, joint: null }); F.drain(0.15, -drop, eave - 0.3, PIPE, 0.12);
  back(f, E, [2], [1.1, 4.3, 7], { frame: YARD, bar: RED }); for (const q of [[-556.4, 1197.2], [-557.8, 1191]]) f.chimney(...place(q), eave + 2.2, eave + 4.1, 0.9, 0.7, CHIM);
}

/* ---------- the white corner house ---------- */
function white(p, f, drop) {
  const eave = 7.95, band = 2.75, WALL = flat('#e4e6df'), SHADE = flat('#b9bdb6'), GREEN = flat('#4f7a62'), RED = flat('#a8453b'), GATE = paint('#b5432e', 'wood'), TRIM = flat('#eceee8');
  const E = shell(p, f, WHITE, -drop, eave, [[4, 2.8]], { wall: WALL, side: WALL, foot: YARD, footTop: band, roof: tiles('#c0774c'), party: [1, 5], yard: [2, 3, 4], over: 0.6 });
  const street = (e, ts, logs, lows, gate) => {
    const F = front(f, e), o = { frame: TRIM, bar: GREEN, fw: 0.1, out: 0.04, depth: 0.1, lit: 0.45, bars: [1, 1] };
    for (const s of [3.55, 6.05]) {
      for (const t of ts) F.window(t, s, 0.95, 1.35, o);
      for (const t of logs) { F.window(t, s - 0.55, 1.8, 2.1, { ...o, bars: [2, 0], glass: DARK, depth: 0.3, lit: 0.2 }); F.block(t, 1.95, s - 0.62, s + 0.35, 0.3, WALL); F.block(t, 2, s + 0.35, s + 0.42, 0.34, TRIM); }
    }
    for (const t of lows) { const y = low(p, e, t, 0.95); if (y < 1.8) F.window(t, y, 1.05, 2.3 - y, { ...o, frame: RED, bar: RED }); }
    if (gate) { (F.gaps ??= []).push([gate, 2.3]); const y = p.ground(...at(e, gate)); F.keep(gate - 1.1, gate + 1.1, -9, band); F.block(gate, 2, y - 0.5, Math.min(band - 0.15, y + 2.5), 0.05, GATE); front(f, e).block(gate, 0.05, y - 0.5, Math.min(band - 0.15, y + 2.5), 0.07, DARK); }
    ledge(f, e, band - 0.08, band + 0.1, 0.07, TRIM); skin(p, f, F, { band, eave, shade: SHADE, joint: null }); return F;
  };
  const F = street(E[0], [5.4, 9.3], [2.7, 11.9], [4, 6.9, 9.9], 12.4); F.drain(0.15, -drop, eave - 0.3, TRIM, 0.12);
  street(E[7], [1.4, 3.6, 8.4, 10.7, 13, 17.8, 20], [6, 15.4], [1.4, 3.6, 6, 8.4, 13, 15.4, 17.8, 20], 0); street(E[6], [2, 4.4, 8.8, 11.2], [6.6], [2, 4.4, 6.6, 8.8, 11.2], 0); street(E[8], [E[8].len / 2], [], [E[8].len / 2], 0);
  soffit(f, E[6], eave, TRIM, 0, 0.36); soffit(f, E[7], eave, TRIM, 0.36, 0.28); soffit(f, E[8], eave, TRIM, 0.28, 0.35); soffit(f, E[0], eave, TRIM, 0.35); const plain = { frame: YARD, bar: GREEN };
  back(f, E, [2], [1, 3.6, 6.1], plain); back(f, E, [4], [3.6, 6.1], plain); const B = shell(p, f, STAIR, -drop, eave - 0.3, [[0.5, 0.25]], { wall: WALL, roof: tiles('#c0774c'), over: 0.1 }); back(f, B, [1], [2.2, 4.9], plain);
  for (const q of [[-560.5, 1207], [-572, 1213], [-580, 1206.5]]) f.chimney(...place(q), eave + 2.2, eave + 3.7, 0.9, 0.7, CHIM);
}
