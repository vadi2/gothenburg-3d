// The two houses with towers on the west side of Vasaplatsen, either side of Storgatan: no. 3 in yellow brick over a red foot, with a square
// tower on the corner, and no. 1 in yellow brick with an eight-sided turret under a copper cap on each corner.
// Read off one street photograph taken from the green, which shows the front of no. 3 from the door to the corner and the south-east corner of
// no. 1. Heights are scaled in it by the widths on the map, plans are the map's, simplified in the yards.
// The west front of no. 1 and its south-western tower after a second photograph from Parkgatan (October 2020s, long lens); the caps of its four
// towers and the place of the two gables towards Parkgatan off the city's aerial photo of 2025. All looked at only.
// Guesses: the southern half of no. 3's front (mirrored), both houses along Storgatan beyond the first windows, the yards, the middle of no. 1's
// front, its north-eastern corner, the ground floor in the west, and that the gables towards Parkgatan look like the one in the west. Signs are left out.
import { paint } from '../../core/landmark-kit.js';
import { around, awning, onto } from './corner-turrets.js';
import { front, spread } from './haga-corners.js';
import { back, door, low, shell } from './linne-east.js';
import { climber } from './climber.js';
import { bay, dormer, edge, gable, ledge, off, plate, rail } from './linne-row.js';
import { corbels } from './masonry.js';
import { at, balcony } from './school-jarntorget.js';

const brick = (h) => paint(h, 'brick'), sheet = (h) => paint(h, 'copper'), stone = (h) => paint(h, 'step'), granite = (h) => paint(h, 'granite'), flat = (h) => paint(h, 0);
const IRON = flat('#26282a'), DARK = flat('#17181b'), RED = sheet('#8c4f47'), GREEN = sheet('#7f9a8c'), PALE = sheet('#8d979c'), PLINTH = granite('#8f897f'), TRIM = stone('#a39d91');
const YELLOW = brick('#b09d83'), ORANGE = brick('#a5806e'), PLUM = brick('#5d4a4e'), SASH = flat('#6b5d4e'), ROSE = brick('#978a7f'), FOOT = brick('#94705f'), OX = flat('#5c2f2f'), TILES = flat('#a59f8c'), BLUE = flat('#76807f'), CANVAS = flat('#44201f'), FLAT = paint('#7d4b45', 'roofing');

const O3 = [124, 835], O1 = [100, 800], from = ([x, z], ring) => ring.map(([a, b]) => [a - x, b - z]);
export default [
  { name: 'Vasaplatsen 3', at: [116, 830], origin: O3, heading: 0, door: [2.4, -0.6], build: no3, fine: true },
  { name: 'Vasaplatsen 1', at: [98, 803], origin: O1, heading: 0, door: [2.2, 9.6], build: no1, fine: true },
];

/** Raised arch over an opening: from `w` half width and `h` rise, `k` thick. */
function arc(f, e, t, y, w, h, k, hex, d = 0.05, n = 6) {
  const P = onto(...at(e, t), e.n), N = [e.n[0], 0, e.n[1]], q = (i, g) => { const a = (i / n) * Math.PI; return [Math.cos(a) * (w + g), y + Math.sin(a) * (h + g)]; };
  for (let i = 0; i < n; i++) { const [a, b, c, g] = [q(i, 0), q(i + 1, 0), q(i + 1, k), q(i, k)]; f.fine.quad(hex, P(...a, d), P(...b, d), P(...c, d), P(...g, d), N); f.fine.quad(hex, P(...c, d), P(...g, d), P(...g, 0), P(...c, 0), [N[0] * 0.01, 1, N[2] * 0.01]); }
}
/** Strip of patterned tiles in a stone frame. */
function tiles(f, e, t0, t1, y, h = 0.42) {
  const P = onto(...at(e, 0), e.n), N = [e.n[0], 0, e.n[1]], q = (hex, a, b, c, g, d) => f.fine.quad(hex, P(-a, c, d), P(-b, c, d), P(-b, g, d), P(-a, g, d), N), n = Math.max(1, Math.round((t1 - t0) / 0.34)), s = (t1 - t0) / n;
  const left = onto(...at(e, 0), e.n)(1, 0, 0), dir = (at(e, 1)[0] - at(e, 0)[0]) * (left[0] - at(e, 0)[0]) + (at(e, 1)[1] - at(e, 0)[1]) * (left[2] - at(e, 0)[1]) > 0 ? -1 : 1;
  q(TRIM, dir * (t0 - 0.08), dir * (t1 + 0.08), y - 0.08, y + h + 0.08, 0.03); q(TILES, dir * t0, dir * t1, y, y + h, 0.04);
  for (let i = 0; i < n; i++) { const a = t0 + i * s; q(BLUE, dir * (a + s * 0.2), dir * (a + s * 0.8), y + h * 0.2, y + h * 0.8, 0.05); q(TILES, dir * (a + s * 0.38), dir * (a + s * 0.62), y + h * 0.38, y + h * 0.62, 0.06); }
}

function no3(p, f, drop) {
  const COPPERY = sheet('#a0644c'); // orange sheet on the roof and its round dormers
  const plan = from(O3, [[128.6, 848.8], [121, 821.3], [117.5, 819.8], [98.4, 825.1], [102.4, 838.4], [111.5, 835.7], [114.2, 847.3], [110, 848.4], [111.5, 854.1]]);
  const EAVE = 19.3, FOOTTOP = 5.6, FLOOR = [6.1, 9.8, 13.3, 16.75], HIGH = [2, 2, 2, 1.75];
  const E = shell(p, f, plan, -drop, EAVE, [[1.5, 2.9], [3.4, 3.5]], { wall: YELLOW, foot: ORANGE, footTop: FOOTTOP, roof: COPPERY, top: FLAT, party: [8], yard: [3, 4, 5, 6, 7], over: 0.6 });
  const [M, C, N] = E, o = { frame: SASH, bar: SASH, bars: [1, 1], fw: 0.08, out: 0.03, depth: 0.2, lit: 0.42 }, mid = M.len / 2;
  /** One axis of windows; `w` is wide (three lights), a pair or narrow. */
  const axis = (e, F, t, w, { mezz = true, round = false, only = [0, 1, 2, 3] } = {}) => {
    const bars = [w > 1.5 ? 2 : w > 0.85 ? 1 : 0, 1];
    if (mezz) { F.window(t, 2.75, w, 1.85, { ...o, bars, arch: Math.min(0.45, w / 2) }); arc(f, e, t, 4.15, w / 2 + 0.22, 0.75, 0.16, PLUM); F.block(t, w + 0.3, 2.6, 2.73, 0.1, PLINTH); }
    for (const k of only) {
      const y = FLOOR[k], tall = k === 2 && round;
      F.window(t, y, w, HIGH[k], { ...o, bars, arch: k === 3 || tall ? false : 0.24 }); F.block(t, w + 0.24, y - 0.14, y - 0.02, 0.09, SASH);
      if (tall) { arc(f, e, t, y + 2.05, w / 2 + 0.16, w / 2 + 0.16, 0.16, PLUM); const P = onto(...at(e, t), e.n); plate(f, P, [e.n[0], 0, e.n[1]], 0, y + 2.38, 0.3, 0.24, 0.05, TRIM, 10); } else if (k < 3) arc(f, e, t, y + HIGH[k] - 0.2, w / 2 + 0.1, 0.34, k === 2 ? 0.16 : 0.24, k === 2 ? PLUM : YELLOW, 0.03);
    }
  };
  const shop = (F, t, w) => { const y = low(p, F.e, t, 0.45); if (2.25 - y > 0.8) F.window(t, y, w, 2.25 - y, { ...o, bars: [w > 1.5 ? 1 : 0, 0], lit: 0.85 }); };
  const bands = (F, t0, t1, d) => {
    F.lines([0.95, 1.75], 0.3, TRIM, t0, t1, d); F.lines([3.25, 3.85], 0.11, PLUM, t0, t1, d);
    F.lines(FLOOR.flatMap((y) => [y - 0.36]), 0.24, PLUM, t0, t1, d); F.lines(FLOOR.slice(0, 3).flatMap((y) => [y + 1.2, y + 1.72]).concat(FLOOR[3] + 1.1), 0.12, PLUM, t0, t1, d);
  };

  // The front: each half has a narrow window, a pair with balconies, a drainpipe and wide windows near the end.
  const F = front(f, M);
  for (const s of [-1, 1]) {
    axis(M, F, mid + s * 2.85, 0.7, { round: true }); for (const t of [4.85, 7.05]) axis(M, F, mid + s * t, 0.98, { round: true }); axis(M, F, mid + s * 11.2, 1.75);
    for (const t of [3.6, 6, 11.2]) shop(F, mid + s * t, t === 3.6 ? 1.3 : 2);
    for (const y of FLOOR.slice(0, 3)) {
      balcony(f, ...at(M, mid + s * 5.95), M.n, y - 0.08, 1.95, 1.05, IRON, IRON, IRON, false);
      for (const u of [-1.6, 1.6]) { const A = at(M, mid + s * 5.95 + u), B = off(A, M.n, 0.95); p.limb([A[0], y - 1.5, A[1]], [B[0], y - 0.35, B[1]], 0.045, 0.045, IRON, 5); }
    }
    awning(f, at(M, mid + s * 7.6), M.n, 9.6, 2.35, 2.72, 1.15, CANVAS);
    F.drain(mid + s * 8.55, p.ground(...at(M, mid + s * 8.55)), EAVE - 0.5, SASH, 0.12);
    tiles(f, M, mid + s * 11.2 - 2, mid + s * 11.2 + 2, 5.68, 0.34); tiles(f, M, mid + s * 11.2 - 2.2, mid + s * 11.2 + 2.2, 18.78, 0.3);
    for (const t of [4.35, 7.5, 10.9]) if (s < 0 || t < 10) dormer(p, f, M, mid + s * t, EAVE, COPPERY, SASH, 1.35, 1.75);
  }
  bands(F, 0, M.len);
  // The middle: a round stone portal, two great consoles, a flat bay with a balcony on its top, a stepped gable.
  { const g = p.ground(...off(at(M, mid), M.n, 0.5)) + 0.1; door(p, F, mid, 1.75, 3.4, { arch: true, frame: TRIM, fw: 0.62, out: 0.24, glass: paint('#4a3a33', 'wood'), bar: DARK }); F.block(mid, 0.5, 3.35, 4.25, 0.4, TRIM); for (const s of [-1, 1]) F.block(mid + s * 1.2, 0.72, g - 0.6, 0.55, 0.32, TRIM); }
  for (const s of [-0.42, 0.42]) F.window(mid + s, 4.45, 0.62, 0.62, { ...o, bars: [0, 0] });
  for (const s of [-1, 1]) for (const [y0, y1, d] of [[3.55, 3.95, 0.3], [3.95, 4.6, 0.5], [4.6, 5.15, 0.8], [5.15, 5.6, 1.02]]) F.block(mid + s * 1.72, 0.72, y0, y1, d, TRIM);
  const B = bay(f, M, mid - 2.15, mid + 2.15, 0.95), G = front(f, B.face), m = B.face.len / 2, top = 16.35;
  f.walls(B.ring, 5.6, top, YELLOW); p.prism(B.ring, 5.5, 5.6, TRIM); f.band(B.ring, 5.5, 5.72, 0.1, TRIM); tiles(f, B.face, 0.35, B.face.len - 0.35, 5.85, 0.36);
  for (const y of [6.5, FLOOR[1], FLOOR[2]]) { G.window(m, y, 1.95, y < 7 ? 1.75 : 2, { ...o, bars: [2, 1], arch: 0.24 }); G.block(m, 2.2, y - 0.14, y - 0.02, 0.09, SASH); arc(f, B.face, m, y + (y < 7 ? 1.55 : 1.8), 1.08, 0.34, 0.24, YELLOW, 0.03); }
  for (const e of [B.left, B.right, B.face]) { const S = e === B.face ? G : front(f, e); S.lines([7.3, 7.82, 9.44, 11, 11.52, 12.94, 14.5, 15.02], 0.13, PLUM); }
  corbels(f, B.face, top, TRIM, { pitch: 0.55, w: 0.24, h: 0.4, d: 0.22 }); f.band(B.ring, top, top + 0.2, 0.28, TRIM); p.prism(p.grow(B.ring, 0.25), top + 0.15, top + 0.2, TRIM);
  { const q = p.grow(B.ring, 0.12); for (const [a, b] of [[q[1], q[2]], [off(at(M, mid + 2.27), M.n, 0.05), q[2]], [off(at(M, mid - 2.27), M.n, 0.05), q[1]]]) f.balustrade(a, b, top + 0.2, TRIM, 0.95, 0.32); }
  F.window(mid, FLOOR[3], 1.95, 1.75, { ...o, bars: [2, 1] });
  { const steps = []; for (let i = 0; i < 6; i++) { const w = 2.35 - i * 0.4; steps.push([i * 0.52 + 0.3, w], [i * 0.52 + 0.3, w - 0.4]); } gable(f, M, mid, EAVE, [[0, 2.35], ...steps.slice(0, -1), [3.35, 0.2]], YELLOW, PLUM, COPPERY, 3); f.window(...at(M, mid), ...M.n, EAVE + 0.5, 0.95, 1.5, { ...o, proud: 0.03, depth: 0 }); }

  // The cut-off corner with its narrow windows, then Storgatan.
  const K = front(f, C); axis(C, K, C.len / 2, 0.72); bands(K, 0, C.len);
  const S = front(f, N), ax = spread(0.6, N.len - 0.4, 7);
  ax.forEach((t, i) => { axis(N, S, t, i % 3 === 1 ? 1.7 : 1, { round: i % 3 !== 1 }); if (i !== 5) shop(S, t, 1.5); else door(p, S, t, 1.4, 2.4, { frame: TRIM, fw: 0.25 }); });
  for (const y of FLOOR.slice(0, 3)) rail(f, N, ax[3], y - 0.08, 0.95, 0.9);
  bands(S, 0, N.len); for (const i of [2, 4, 5.6]) dormer(p, f, N, (N.len * i) / 6.2, EAVE, COPPERY, SASH, 1.35, 1.75);
  for (const e of [M, C, N]) { ledge(f, e, 5.42, 5.6, 0.08, TRIM); ledge(f, e, 18.66, 18.74, 0.05, TRIM); ledge(f, e, EAVE - 0.32, EAVE - 0.16, 0.24, TRIM); ledge(f, e, EAVE - 0.18, EAVE, 0.42, TRIM); }
  back(f, E, [3, 4, 5, 6, 7], [0.9, 3.4, ...FLOOR], { frame: SASH, bar: SASH });

  // Square tower over the corner: one more storey, a tile frieze and a low pyramid.
  const c = off(at(M, M.len - 1.35), M.n, -2.05), a = [M.n[1], -M.n[0]], q = (r) => [[-r, -r], [-r, r], [r, r], [r, -r]].map(([u, v]) => [c[0] + a[0] * u + M.n[0] * v, c[1] + a[1] * u + M.n[1] * v]), T = q(1.75), Y = EAVE + 4.1;
  f.walls(T, EAVE - 0.2, Y, YELLOW); for (const [y0, y1, d, h] of [[EAVE, EAVE + 0.35, 0.1, PLUM], [EAVE + 1.6, EAVE + 1.78, 0.02, PLUM], [Y - 0.95, Y - 0.85, 0.04, TRIM], [Y - 0.25, Y, 0.22, TRIM]]) f.band(T, y0, y1, d, h);
  for (let i = 0; i < 4; i++) { const e = edge(T[(i + 1) % 4], T[i]); tiles(f, e.n[0] * (e.a[0] - c[0]) + e.n[1] * (e.a[1] - c[1]) > 0 ? e : edge(e.b, e.a), 0.3, 3.2, Y - 0.72, 0.34); }
  f.slope(q(2.15), q(0.06), Y, Y + 1.35, PALE); for (const v of q(2.12)) p.limb([v[0], Y + 0.04, v[1]], [c[0], Y + 1.37, c[1]], 0.05, 0.04, IRON, 4); p.limb([c[0], Y + 1.3, c[1]], [c[0], Y + 1.8, c[1]], 0.03, 0.02, IRON, 4);
  for (const [t, b] of [[mid - 5.5, 4.4], [4, 5]]) f.chimney(...off(at(M, t), M.n, -b), EAVE + 2.9, EAVE + 5.3, 1.7, 1.1, COPPERY);
}

function no1(p, f, drop) {
  const plan = from(O1, [[107.1, 806], [97.9, 775.8], [58.1, 787], [66.9, 817.2], [82.8, 812.6], [79.5, 802.3], [75.7, 803.5], [72, 792.9], [89.1, 787.6], [92.6, 798], [88, 799.4], [91.4, 810]]);
  const ROSE = brick('#b69a76'), PLUM = brick('#987861'), HOOD = brick('#c0a684'), FOOT = brick('#8f6a57'), OX = flat('#6d332f'), RED = sheet('#994d45'), CARVED = stone('#77756d'), GOLD = paint('#b58a35', 'smooth');
  const EAVE = 21, FT = 2.95, FLOOR = [3.55, 7.15, 10.75, 14.4, 17.95], HIGH = [2, 2.1, 2.1, 2, 1.95];
  const E = shell(p, f, plan, -drop, EAVE, [[2.3, 2.7], [3.6, 3.1]], { wall: ROSE, foot: FOOT, footTop: FT, roof: RED, top: FLAT, yard: [4, 5, 6, 7, 8, 9, 10], over: 0.55 });
  const o = { frame: OX, bar: OX, bars: [1, 1], fw: 0.1, out: 0.03, depth: 0.22, lit: 0.42 };
  /** One axis: a round shop window, a keystone, small brick hoods, stone lintels, segment arches; `g` false leaves out the ground floor. */
  const axis = (F, t, w = 1.05, { g = true, two = false, west = false } = {}) => { // `west`: every arch in plain brick with a grey keystone
    const e = F.e, bars = [w > 1.3 ? 2 : 1, 1];
    if (g) { const y = low(p, e, t, 0.75), W = Math.max(w, 1.5); F.window(t, y, W, 2.55 - y, { ...o, arch: 0.7, frame: TRIM, fw: 0.24, out: 0.07, lit: 0.8, bars: [1, 0] }); const q = p.ground(...at(e, t)); if (q < -0.7) F.window(t, q + 0.35, 0.9, 0.5, { frame: PLINTH, bar: IRON, glass: DARK, door: false, fw: 0.05, out: 0.02, bars: [2, 0], lit: false }); }
    FLOOR.forEach((y, k) => {
      const pair = two && k > 2, h = HIGH[k];
      for (const s of pair ? [-0.72, 0.72] : [0]) {
        const x = pair ? 0.95 : w; F.window(t + s, y, x, h, { ...o, bars: pair ? [1, 1] : bars, arch: west ? k !== 3 && 0.24 : k === 0 || k === 4 ? 0.3 : false });
        F.block(t + s, x + 0.2, y - 0.13, y - 0.02, 0.09, TRIM);
        if (west && k !== 3) { arc(f, e, t + s, y + h - 0.2, x / 2 + 0.14, 0.32, 0.26, HOOD, 0.05); F.block(t + s, 0.24, y + h + 0.06, y + h + 0.52, 0.1, TRIM); for (const q of pair ? [] : [-1, 1]) F.block(t + q * (x / 2 + 0.27), 0.3, y + 1.3, y + 1.46, 0.05, TRIM); continue; }
        if (k === 0) { arc(f, e, t, y + h - 0.32, x / 2 + 0.2, 0.62, 0.13, PLUM); F.block(t, 0.34, y + h + 0.08, y + h + 0.72, 0.13, TRIM); }
        if (k === 1 || k === 2) { arc(f, e, t, y + h - 0.02, x / 2 + 0.24, 0.42, 0.16, TRIM, 0.14); arc(f, e, t, y + h - 0.02, x / 2 + 0.04, 0.24, 0.18, ROSE, 0.05); }
        if (k === 3) F.block(t + s, x + 0.3, y + h + 0.1, y + h + 0.34, 0.07, TRIM);
        if (k === 4) { arc(f, e, t + s, y + h - 0.3, x / 2 + 0.12, 0.42, 0.2, TRIM, 0.05); F.block(t + s, 0.22, y + h + 0.05, y + h + 0.42, 0.11, TRIM); }
      }
    });
  };
  const bands = (F, t0 = 0, t1 = F.e.len) => { F.lines([3.05, 5.05, 6.05], 0.2, PLUM, t0, t1); F.lines(FLOOR.slice(1).flatMap((y) => (y > 17 ? [y + 1.35] : [y - 0.3, y + 1.3])), 0.14, PLUM, t0, t1); };
  const trim = (ring, e) => { for (const [y0, y1, d] of [[2.88, 3.02, 0.08], [16.85, 17, 0.09], [17.42, 17.55, 0.1], [EAVE - 0.72, EAVE - 0.62, 0.06], [EAVE - 0.34, EAVE - 0.18, 0.22], [EAVE - 0.18, EAVE, 0.4]]) if (e) ledge(f, e, y0, y1, d, TRIM); else f.band(ring, y0, y1, d, TRIM); };
  const beads = (e) => corbels(f.fine, e, 17.32, TRIM, { pitch: 0.42, w: 0.2, h: 0.2, d: 0.05 });
  const streets = [0, 1, 2, 3, 11].map((i) => E[i]), [e0, n0, w0, sw, se] = streets, fronts = streets.map((e) => front(f, e));
  for (const e of streets) { trim(null, e); beads(e); }

  // Corners: a bay with a cut-off edge, over it an attic, the eight-sided turret and its copper cap.
  const corner = (c, u, v, west) => { // u = out of the front the bay stands on, v = out of the side street
    const P = (a, b) => [c[0] + u[0] * a + v[0] * b, c[1] + u[1] * a + v[1] * b], raw = [P(-0.6, 0.04), P(0.85, 0.04), P(2.95, -1.9), P(2.95, -6), P(-0.6, -6)], turn = u[0] * v[1] - u[1] * v[0] > 0, ring = turn ? raw : [...raw].reverse();
    const W = ring.map((a, i) => edge(a, ring[(i + 1) % ring.length])), face = W.find((e) => e.n[0] * u[0] + e.n[1] * u[1] > 0.95), cut = W.find((e) => { const k = e.n[0] * u[0] + e.n[1] * u[1]; return k > 0.3 && k < 0.9; });
    f.walls(ring, -drop, FT, FOOT); f.walls(ring, FT, EAVE, ROSE); trim(ring); beads(face); beads(cut);
    const F = front(f, face), K = front(f, cut); axis(F, face.len / 2, 1.55, { two: true, west }); bands(F); bands(K);
    for (const e of W) if (e !== face && e !== cut && e.len > 2 && e.len < 5) bands(front(f, e));
    f.walls(p.grow(ring, -0.1), EAVE, 22.05, ROSE); f.band(p.grow(ring, -0.1), 21.95, 22.1, 0.12, GREEN); p.prism(p.grow(ring, -0.1), 22.02, 22.08, GREEN);
    { const A = onto(...at(face, face.len / 2), face.n), n = [face.n[0], 0, face.n[1]], R = 12, low = west ? 0.7 : 1, q = (i, k) => { const a = (i / R) * Math.PI; return [Math.cos(a) * (1.95 + k), EAVE + 0.02 + Math.sin(a) * (1.2 * low + k)]; }; for (let i = 0; i < R; i++) { const [a, b, g, h] = [q(i, 0), q(i + 1, 0), q(i + 1, 0.2), q(i, 0.2)]; f.tri(TRIM, A(0, EAVE, 0.08), A(...a, 0.08), A(...b, 0.08), n); f.quad(TRIM, A(...a, 0.3), A(...b, 0.3), A(...g, 0.3), A(...h, 0.3), n); f.quad(GREEN, A(...g, 0.32), A(...h, 0.32), A(...h, -0.6), A(...g, -0.6), [0, 1, 0]); f.quad(TRIM, A(...a, 0.3), A(...b, 0.3), A(...b, 0.08), A(...a, 0.08), [0, -1, 0]); }
      if (west) for (let i = 0; i < 15; i++) { const x = (i - 7) * 0.22, top = 0.74 * Math.sqrt(1 - (x / 1.95) ** 2); for (const v of top > 0.55 ? [0.2, 0.52] : [0.24]) plate(f, A, n, x + (v > 0.4 ? 0.08 : 0), EAVE + v, 0.15, 0.14, 0.12 + (i % 3) * 0.025, CARVED, 7); }
      else for (const [x, y, r] of [[0, 0.62, 0.3], [-0.62, 0.5, 0.22], [0.62, 0.5, 0.22], [-1.12, 0.34, 0.16], [1.12, 0.34, 0.16]]) { plate(f, A, n, x, EAVE + y, r * 1.3, r, 0.14, ROSE, 9); plate(f, A, n, x, EAVE + y, r * 0.7, r * 0.55, 0.19, TRIM, 8); } }
    const m = P(0.02, -2.95), A = around(p, { x: m[0], z: m[1], n: u }, 8), r = 2.95, y = 23.85;
    f.walls(A.ring(r), 21.9, y, ROSE); f.band(A.ring(r), 22.1, 22.3, 0.1, TRIM); f.band(A.ring(r), y - 0.42, y - 0.3, 0.08, TRIM); f.band(A.ring(r), y - 0.16, y, 0.3, TRIM);
    A.faces(r, -2, (e, k) => {
      const T = front(f, e), t = e.len / 2, main = Math.abs(k) > 0.9 || Math.abs(k) < 0.1; if (!main) { T.lines([22.95], 0.14, PLUM); return; }
      const xs = k > 0.9 ? [-0.68, 0, 0.68] : [-0.4, 0.4]; for (const x of xs) T.window(t + x, 22.38, 0.42, 1, { ...o, bars: [0, 0], fw: 0.05 }); for (const x of k > 0.9 ? [-1.02, -0.34, 0.34, 1.02] : [-0.78, 0, 0.78]) T.block(t + x, 0.15, 22.3, 23.45, 0.1, TRIM);
      if (west) return; // only the towers on Vasaplatsen have a round gable on every main side
      const Q = onto(...at(e, t), e.n), n = [e.n[0], 0, e.n[1]], q = (i, g) => { const a = (i / 10) * Math.PI; return [Math.cos(a) * (0.72 + g), y + Math.sin(a) * (0.78 + g)]; };
      for (let i = 0; i < 10; i++) { const [a, b, c1, d1] = [q(i, 0), q(i + 1, 0), q(i + 1, 0.2), q(i, 0.2)]; f.tri(TRIM, Q(0, y, 0.12), Q(...a, 0.12), Q(...b, 0.12), n); f.quad(TRIM, Q(...a, 0.3), Q(...b, 0.3), Q(...c1, 0.3), Q(...d1, 0.3), n); f.quad(GREEN, Q(...c1, 0.32), Q(...d1, 0.32), Q(...d1, -1.5), Q(...c1, -1.5), [e.n[1] * d1[0], 1, -e.n[0] * d1[0]]); }
      plate(f, Q, n, 0, y + 0.3, 0.36, 0.24, 0.17, ROSE, 9);
    });
    A.stack([[r + 0.42, y], [r - 0.1, y + 0.4], [2.1, y + 0.95], [1.35, y + 1.3], [1, y + 1.42]], GREEN);
    f.walls(A.ring(0.92), y + 1.3, y + 2.4, GREEN); A.faces(0.92, -2, (e) => { const T = front(f, e); T.block(0.03, 0.12, y + 1.45, y + 2.35, 0.07, GREEN); const Q = onto(...at(e, e.len / 2), e.n); f.quad(paint('#4f6a60', 'copper'), Q(-0.2, y + 1.6, 0.015), Q(0.2, y + 1.6, 0.015), Q(0.2, y + 2.25, 0.015), Q(-0.2, y + 2.25, 0.015), [e.n[0], 0, e.n[1]]); });
    if (west) { A.stack([[1.2, y + 2.38], [1.12, y + 2.5], [0.72, y + 2.72], [0.4, y + 3.05], [0.12, y + 3.4]], GREEN); p.lathe([[0.1, 0], [0.13, 0.12], [0.07, 0.3], [0.09, 0.42], [0.03, 0.62]], 8, GOLD, m[0], y + 3.36, m[1]); p.limb([m[0], y + 3.9, m[1]], [m[0], y + 4.7, m[1]], 0.025, 0.012, IRON, 4); return; }
    A.stack([[1.32, y + 2.38], [1.18, y + 2.6], [0.95, y + 3.1], [0.55, y + 3.45], [0.05, y + 3.55]], GREEN);
    p.limb([m[0], y + 3.5, m[1]], [m[0], y + 4, m[1]], 0.03, 0.02, IRON, 4);
  };
  corner(plan[0], e0.n, se.n); corner(plan[1], e0.n, n0.n); corner(plan[2], w0.n, n0.n, true); corner(plan[3], w0.n, sw.n, true);

  /** Narrow gable of brick and stone on the eaves: a pair of round-arched windows between pilasters, a round top, a shield and a tall vase. `ledged`: with the shallow arch on the wall below it. */
  const crown = (e, F, t, ledged) => {
    const y = EAVE + 0.72, N = [e.n[0], 0, e.n[1]], P = onto(...at(e, t), e.n), box = (u, w, a, b, d, hex) => F.block(t + u, w, a, b, d, hex);
    gable(f, e, t, EAVE - 0.1, [[0, 2.55], [0.82, 2.55]], ROSE, ROSE, RED, 3); box(0, 5.1, EAVE - 0.55, y - 0.12, 0.64, ROSE); box(0, 5.3, y - 0.12, y, 0.78, TRIM); f.quad(TRIM, P(-2.65, y, 0.02), P(2.65, y, 0.02), P(2.65, y, -0.6), P(-2.65, y, -0.6), [0, 1, 0]); // in front of the edge of the roof
    gable(f, e, t, y, [[0, 1.75], [1.9, 1.75], ...[0.2, 0.4, 0.6, 0.8, 0.95].map((q) => [1.9 + Math.sin((q * Math.PI) / 2) * 0.95, Math.cos((q * Math.PI) / 2) * 1.75]), [2.85, 0]], ROSE, HOOD, RED, 3.2);
    for (const s of [-1, 1]) { f.window(...at(e, t + s * 0.42), ...e.n, y + 0.12, 0.52, 1.2, { ...o, arch: true, bars: [0, 1], fw: 0.06, proud: 0.03, depth: 0 }); arc(f, e, t + s * 0.42, y + 1.06, 0.36, 0.36, 0.13, HOOD, 0.09); for (const u of [1.2, 1.56]) { box(s * u, 0.24, y, y + 1.45, 0.16, HOOD); box(s * u, 0.3, y + 1.45, y + 1.82, 0.22, TRIM); box(s * u, 0.3, y, y + 0.16, 0.2, TRIM); } }
    box(0, 0.2, y, y + 1, 0.14, TRIM); box(0, 3.6, y + 1.84, y + 1.96, 0.28, TRIM); arc(f, e, t, y + 1.96, 1.53, 0.76, 0.24, HOOD, 0.24, 14);
    for (let i = 0; i < 14; i++) { const q = (j) => [Math.cos((j / 14) * Math.PI) * 1.53, y + 1.96 + Math.sin((j / 14) * Math.PI) * 0.76], a = q(i), b = q(i + 1); f.quad(HOOD, P(...a, 0.24), P(...b, 0.24), P(...b, 0.02), P(...a, 0.02), [0, -1, 0]); } // the arch from below
    box(0, 0.78, y + 1.98, y + 3.3, 0.36, TRIM); plate(f, P, N, 0, y + 2.72, 0.26, 0.36, 0.4, CARVED, 9); box(0, 1.2, y + 3.3, y + 3.46, 0.48, TRIM);
    for (const d of [0.46, -0.3]) f.tri(TRIM, P(-0.6, y + 3.46, d), P(0.6, y + 3.46, d), P(0, y + 3.88, d), d > 0 ? N : N.map((v) => -v)); for (const s of [-1, 1]) f.quad(TRIM, P(s * 0.62, y + 3.46, 0.48), P(0, y + 3.9, 0.48), P(0, y + 3.9, -0.32), P(s * 0.62, y + 3.46, -0.32), [e.n[1] * s, 1.4, -e.n[0] * s]);
    for (const [a, b] of [[-0.39, y + 1.98], [0.39, y + 1.98]]) f.quad(TRIM, P(a, b, 0), P(a, b, -0.3), P(a, y + 3.46, -0.3), P(a, y + 3.46, 0), [e.n[1] * Math.sign(a), 0, -e.n[0] * Math.sign(a)]); f.quad(TRIM, P(-0.6, y + 2.4, -0.3), P(0.6, y + 2.4, -0.3), P(0.6, y + 3.46, -0.3), P(-0.6, y + 3.46, -0.3), N.map((v) => -v));
    { const [x, , z] = P(0, 0, 0.1); p.lathe([[0.26, 0], [0.26, 0.42], [0.34, 0.46], [0.2, 0.6], [0.27, 0.78], [0.13, 0.95], [0.05, 1.5]], 8, TRIM, x, y + 3.7, z); }
    if (ledged) for (const [a, w, d] of [[-0.5, 2.3, 0.84], [-0.52, 2.1, 0.74]]) arc(f, e, t, EAVE + a, w, w * 0.4, 0.16, HOOD, d, 14);
  };
  /** Small square window in the slope of the roof, in a box of red sheet. */
  const hatch = (e, t) => { const P = onto(...at(e, t), e.n), y = EAVE + 0.35, h = 1.15; for (const s of [-1, 1]) f.quad(RED, P(s * 0.55, y - 0.2, -0.05), P(s * 0.55, y - 0.2, -1.6), P(s * 0.55, y + h, -1.6), P(s * 0.55, y + h, -0.05), [e.n[1] * s, 0, -e.n[0] * s]); f.quad(RED, P(-0.55, y - 0.2, -0.05), P(0.55, y - 0.2, -0.05), P(0.55, y + h, -0.05), P(-0.55, y + h, -0.05), [e.n[0], 0, e.n[1]]); f.quad(RED, P(-0.7, y + h, 0.12), P(0.7, y + h, 0.12), P(0.7, y + h + 0.12, -1.7), P(-0.7, y + h + 0.12, -1.7), [0, 1, 0]); f.quad(RED, P(-0.7, y + h - 0.12, 0.12), P(0.7, y + h - 0.12, 0.12), P(0.7, y + h, 0.12), P(-0.7, y + h, 0.12), [e.n[0], 0, e.n[1]]); f.window(...off(at(e, t), e.n, -0.05), ...e.n, y, 0.62, 0.95, { ...o, bars: [0, 0], fw: 0.07, proud: 0.03, depth: 0 }); };
  /** Virginia creeper round the middle of the west front, over four floors, clear of the windows. */
  const creeper = (F, m, axes) => {
    const L = [[4, -8.1, 2.9], [10.5, -7.3, 2.6], [14.2, -6.2, 2.6], [15.9, -5, 4.2], [17.8, -4.6, 4.6], [19.8, -3.6, 2.9], [21.4, -2.3, 2.3]], spot = (t, y, d) => { const [x, z] = at(F.e, t); if (Math.abs(t - m) < 2.55) d += 0.62 * Math.min(1, Math.max(0, (y - EAVE + 1.35) / 0.8)); return [x + F.e.n[0] * d, y, z + F.e.n[1] * d]; };
    const grows = (t, y) => { const u = t - m, [, a, b] = L.find((q) => y < q[0]) ?? L.at(-1), n = Math.sin(y * 1.7 + u) * 0.5 + Math.sin(y * 3.9 - u * 1.3) * 0.55; if (u < a + n || u > b + n || (y < 3 && Math.abs(u) < 1.2)) return false; return !axes.some((x) => Math.abs(t - x) < 0.74 + 0.12 * Math.sin(y * 5 + x) && FLOOR.some((q, k) => y > q - 0.12 && y < q + HIGH[k] + 0.2 + 0.2 * Math.sin(x * 3 + k * 2)) || (Math.abs(t - x) < 1.1 && y < 2.9)) && !(u < -7.4); };
    climber(f, spot, [F.e.n[0], 0, F.e.n[1]], [m - 8.5, m + 5.5, low(p, F.e, m, -2) - 0.6, EAVE + 0.2], grows, ['#3f5230', '#4a5f36', '#597040', '#6b7f49', '#7d4434'].map((h) => flat(h)), 7);
  };

  // Vasaplatsen and Erik Dahlbergsgatan: a window with small iron balconies next to each corner, a stone gable over the middle.
  for (const [e, F] of [[e0, fronts[0]], [w0, fronts[2]]]) {
    const L = e.len, m = L / 2, side = [7.35, 9.85], west = e === w0;
    for (const t of [...side, ...side.map((v) => L - v)]) axis(F, t, 1.05, { west }); for (const t of [m - 2.9, m, m + 2.9]) axis(F, t, t === m && !west ? 1.5 : 1.05, { g: t !== m, west }); door(p, F, m, 1.5, 2.5, { arch: 0.7, frame: TRIM, fw: 0.3, out: 0.12 });
    for (const t of [side[0], L - side[0]]) for (const y of FLOOR.slice(1)) rail(f, e, t, y - 0.05, 0.75, 0.6);
    for (const t of [11.2, L - 11.2]) F.drain(t, p.ground(...at(e, t)), EAVE - 0.6, PALE, 0.16);
    if (west) { bands(F, 5.6, L - 5.6); crown(e, F, m, true); for (const t of [...side, m - 2.9, m + 2.9, ...side.map((v) => L - v)]) if (Math.abs(t - m) > 3) hatch(e, t); creeper(F, m, [...side, m - 2.9, m, m + 2.9, ...side.map((v) => L - v)]); continue; }
    gable(f, e, m, EAVE, [[0, 2.9], [0.9, 2.9], [0.9, 2.3], [2.3, 1.9], [2.9, 1.35], [3.35, 0.75], [3.5, 0.1]], ROSE, TRIM, RED, 3); f.window(...at(e, m), ...e.n, EAVE + 0.75, 1.3, 1.45, { ...o, proud: 0.04, depth: 0, arch: 0.4, frame: TRIM, fw: 0.16 });
    for (const s of [-1, 1]) { const [x, z] = off(at(e, m + s * 3.3), e.n, -0.25), R = around(p, { x, z, n: e.n }, 8); f.walls(R.ring(0.55), EAVE - 0.2, EAVE + 1.7, TRIM); f.band(R.ring(0.55), EAVE + 1.5, EAVE + 1.7, 0.12, TRIM); R.stack([[0.7, EAVE + 1.7], [0.6, EAVE + 2.1], [0.35, EAVE + 2.5], [0.12, EAVE + 2.65]], GREEN); p.lathe([[0.1, 0], [0.18, 0.2], [0.07, 0.45], [0.13, 0.65], [0.02, 1]], 8, TRIM, x, EAVE + 2.6, z); }
    bands(F, 5.6, L - 5.6);
  }
  // Storgatan: next to each corner a window, then a bay over the door, its balcony on three carved figures.
  const porch = (e, F, t, first, more) => {
    const B = bay(f, e, t - 2.5, t + 2.5, 1.05), G = front(f, B.face), m = B.face.len / 2; f.walls(B.ring, -drop, FT, FOOT); f.walls(B.ring, FT, EAVE, ROSE); trim(B.ring); beads(B.face); f.slope(p.grow(B.ring, 0.5), p.grow(B.ring, -0.9), EAVE, EAVE + 1.1, RED); p.prism(p.grow(B.ring, -0.9), EAVE + 1.05, EAVE + 1.1, RED);
    axis(G, m, 1.05, { g: false }); for (const s of [-1.55, 1.55]) axis(G, m + s, 0.9); door(p, G, m, 1.35, 2.55, { arch: 0.65, frame: TRIM, fw: 0.28, out: 0.12 });
    for (const e1 of [B.left, B.right]) bands(front(f, e1)); bands(G); G.block(m, 4.5, 6.1, 6.32, 1.05, TRIM); G.block(m, 4.3, 5.95, 6.1, 0.9, TRIM); rail(f, B.face, m, 6.34, 2.2, 1);
    for (const s of [-1.9, -0.78, 0.78, 1.9]) { const [x, z] = off(at(B.face, m + s), B.face.n, 0.28); for (const [y0, y1, d] of [[3.5, 3.75, 0.3], [3.75, 4.05, 0.5], [4.05, 4.2, 0.62]]) G.block(m + s, 0.5, y0, y1, d, TRIM); p.lathe([[0.2, 0], [0.24, 0.35], [0.17, 0.7], [0.24, 1.05], [0.12, 1.22]], 8, TRIM, x, 4.18, z); p.ball(0.15, TRIM, x, 5.5, z); G.block(m + s, 0.46, 5.62, 5.95, 0.6, TRIM); }
    dormer(p, f, B.face, m, EAVE + 0.2, GREEN, OX, 1.9, 1.5);
    for (const q of [first, ...more]) axis(F, q); for (const q of [t - 2.8, t + 2.8]) F.drain(q, p.ground(...at(e, q)), EAVE - 0.6, PALE, 0.16);
  };
  porch(se, fronts[4], se.len - 5.8, se.len - 1.95, spread(0.3, se.len - 8.6, 3)); bands(fronts[4], 0, se.len - 1);
  porch(sw, fronts[3], 6.2, 1.9, spread(9, sw.len - 0.3, 3)); bands(fronts[3], 1, sw.len);
  // Parkgatan side: windows between the corners, two iron balconies in the middle.
  { const F = fronts[1], xs = spread(1.4, n0.len - 1.4, 14); xs.forEach((t, i) => axis(F, t, 1.05, { g: i !== 6 })); door(p, F, xs[6], 1.5, 2.5, { arch: 0.7, frame: TRIM, fw: 0.3, out: 0.12 }); for (const i of [4, 9]) for (const y of FLOOR.slice(1, 4)) rail(f, n0, xs[i], y - 0.05, 0.75, 0.6); bands(F); for (const t of [(xs[5] + xs[6]) / 2, xs[8]]) crown(n0, F, t); for (const i of [1, 3, 10, 12]) hatch(n0, xs[i]); }
  // Yard: plain windows and four round stair towers.
  back(f, E, [4, 5, 6, 7, 8, 9, 10], [0.7, ...FLOOR], { frame: OX, bar: OX });
  for (const [x, z] of from(O1, [[89.9, 799], [85.6, 789.2], [75.3, 792], [77.7, 802.8]])) { const A = around(p, { x, z, n: [0, 1] }, 10); f.walls(A.ring(1.9), -drop, EAVE + 0.6, ROSE); A.stack([[2.1, EAVE + 0.6], [0.05, EAVE + 2.2]], RED); A.faces(1.9, 0.9, (e) => { for (const y of FLOOR) f.window(...at(e, e.len / 2), ...e.n, y + 1.6, 0.6, 1.1, { ...o, bars: [0, 1], depth: 0 }); }); }
  for (const [i, t, b] of [[0, 9, 4.5], [0, 23, 4.5], [1, 14, 5], [1, 28, 5], [2, 9, 4.5], [2, 22, 4.5]]) f.chimney(...off(at(E[i], t), E[i].n, -b), EAVE + 2.7, EAVE + 4.9, 1.6, 1, RED);
}
