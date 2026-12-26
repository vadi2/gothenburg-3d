// Göta Källare on Hotellplatsen, the hotel of 1812: rough brown-grey plaster, a grooved ground floor, red-brown windows, a far cornice on brackets
// and, in four niches beside the door, the stone women that J A Wetterlund made for it in the 1920s.
// The west end is read off three photographs taken straight on (docs/reference/brunnsparken-fronts.md), heights scaled there by its width on the map;
// the roof with its set-back floor and the number of windows on the long sides off the aerial photo of 2025.
// Guesses: what each of the four women holds, the ground floors of the south and east sides, all doors but the one between the statues.
import { BufferGeometry, Float32BufferAttribute } from 'three';
import { paint } from '../../core/landmark-kit.js';
import { at } from './facade.js';
import { front, spread } from './haga-corners.js';
import { counter } from './haga-dragonen.js';
import { door, low } from './linne-east.js';
import { edge, ledge } from './linne-row.js';
import { corbels } from './masonry.js';

const flat = (h) => paint(h, 0), plaster = (h) => paint(h, 'ochre'), stone = (h) => paint(h, 'step');
const WALL = plaster('#b6ad9b'), BLOCK = plaster('#bdb4a2'), JOINT = plaster('#857d70'), LEDGE = stone('#d3cdbf'), FOOT = stone('#8f8a80'), PALE = stone('#cfc8b8'), MARBLE = flat('#cdc7b9'), NICHE = plaster('#968d7e'), SASH = flat('#5e3429'), COPPER = paint('#81b4a1', 'copper'), GLASS = paint('#36454f', 'pane'), GREY = flat('#8b8a80');
// x along the west end from its north corner, z = 0 there and falling eastwards.
const W = 20.35, D = 36.3, BAND = 4.6, CORNICE = 14, EAVE = 15.2, STRIP = 1.3;
const PLAN = [[0, 0], [W, 0], [W, -D], [0, -D]], [WEST, SOUTH, EAST, NORTH] = PLAN.map((a, i) => edge(a, PLAN[(i + 1) % 4]));
const DOOR = W / 2, SHOPS = [-5.1, 5.1].map((u) => DOOR + u), NICHES = [-7.95, -2.35, 2.35, 7.95].map((u) => DOOR + u), SILL = 1.2;

export default [
  { name: 'Göta Källare', at: [316, 3], origin: [296.2, -1.4], heading: 286.29, door: [DOOR, 1], build: gotaKallare, fine: true, shops: [counter(WEST, SHOPS, DOOR, 3.7, CORNICE, true, { y: 4.32, out: 0.08 })] },
];

const smooth = (a, b, v) => { const u = Math.min(1, Math.max(0, (v - a) / (b - a))); return u * u * (3 - 2 * u); };
/** One of the four women, 1.7 m, robed to the ground with a cloak from one shoulder to the other hip; `k` tells which. */
function woman(p, x, y, z, k) {
  const s = k % 2 ? -1 : 1, F = p.figure(1, x, y, z, MARBLE); // s = the side of the leg she stands on
  // The robe: rings [height, middle x and z, half width, half depth, depth of the folds].
  const body = [[0, 0, 0, 0.215, 0.165, 0.02], [0.04, 0, 0, 0.21, 0.16, 0.022], [0.3, s * 0.008, 0.008, 0.185, 0.14, 0.017], [0.6, s * 0.02, 0.012, 0.175, 0.132, 0.012], [0.85, s * 0.032, 0, 0.178, 0.13, 0.008], [1.0, s * 0.018, 0, 0.14, 0.108, 0.006], [1.07, s * 0.01, 0.002, 0.126, 0.098, 0.005], [1.2, 0, 0.014, 0.148, 0.118, 0.005], [1.31, -s * 0.008, 0.004, 0.165, 0.1, 0.003], [1.39, -s * 0.012, -0.006, 0.15, 0.075, 0], [1.43, -s * 0.012, -0.004, 0.085, 0.06, 0], [1.46, -s * 0.012, 0, 0.05, 0.05, 0], [1.56, -s * 0.014, 0.008, 0.044, 0.046, 0]];
  const SIDES = 40, pos = [], idx = [], rows = body.slice(1).flatMap((q, i) => [0, 1 / 3, 2 / 3].map((u) => body[i].map((v, j) => v + (q[j] - v) * u))).concat([body.at(-1)]);
  rows.forEach(([h, cx, cz, rx, rz, fold], r) => {
    for (let i = 0; i < SIDES; i++) {
      const a = (i / SIDES) * Math.PI * 2, c = Math.cos(a), d = Math.sin(a), edge = 1.2 - 0.32 * s * c - h; // the cloak lies below a slanting edge
      const folds = fold * (Math.cos(11 * a + k + h * 0.8) + 0.5 * Math.cos(19 * a + k * 2 - h)), cloak = h > 0.4 && h < 1.4 ? 0.02 * smooth(-0.03, 0.02, edge) * smooth(0.42, 0.5, h + 0.12 * c * s) + 0.005 * smooth(0, 0.05, edge) * Math.cos(edge * 48) : 0;
      const knee = 0.05 * Math.exp(-(((c + s * 0.42) / 0.35) ** 2) - ((h - 0.52) / 0.2) ** 2) * Math.max(0, d), g = folds + cloak;
      pos.push(x + cx + c * (rx + g), y + h, z + cz + d * (rz + g) + knee);
      if (r) { const v = r * SIDES + i, w = r * SIDES + ((i + 1) % SIDES); idx.push(v, w, v - SIDES, w, w - SIDES, v - SIDES); }
    }
  });
  const robe = new BufferGeometry(); robe.setAttribute('position', new Float32BufferAttribute(pos, 3)); robe.setIndex(idx); robe.computeVertexNormals(); p.add(robe, MARBLE);
  // Head a little turned: face, hair, knot.
  const m = -s * 0.016, t = s * 0.012; F.loft([[m, 1.53, 0.014, 0.04, 0.05], [m + t, 1.555, 0.026, 0.052, 0.066], [m + t, 1.6, 0.018, 0.064, 0.078], [m + t, 1.65, 0.01, 0.068, 0.082], [m, 1.7, 0.002, 0.052, 0.066], [m, 1.722, 0, 0.02, 0.026]], 'z');
  F.loft([[m, 1.575, -0.05, 0.04, 0.03], [m, 1.61, -0.03, 0.074, 0.066], [m, 1.665, -0.014, 0.08, 0.084], [m, 1.715, -0.012, 0.064, 0.07], [m, 1.738, -0.012, 0.026, 0.03]], 'z'); F.ball(0.042, m, 1.61, -0.1); F.rod([m + t, 1.64, 0.084], [m + t * 1.4, 1.6, 0.099], 0.007, 0.013);
  /** Arm in a short sleeve. */
  const arm = (u, elbow, hand) => { const top = [u * 0.143, 1.355, -0.006], mid = top.map((v, i) => v + (elbow[i] - v) * 0.62); F.limb(top, mid, 0.056, 0.058); F.limb(mid, elbow, 0.042, 0.038); F.limb(elbow, hand, 0.037, 0.025); F.ball(0.032, ...hand); };
  if (k === 0) { arm(-1, [-0.215, 1.1, 0.02], [-0.09, 1.03, 0.17]); arm(1, [0.215, 1.1, 0.02], [0.08, 1.02, 0.17]); F.bowl([[0.01, -0.05], [0.09, -0.03], [0.14, 0.05], [0.125, 0.055], [0.01, 0.03]], 0, 1.05, 0.19); for (const [a, b, c] of [[-0.06, 1.12, 0.19], [0.05, 1.13, 0.21], [0, 1.12, 0.12]]) F.ball(0.048, a, b, c); }
  if (k === 1) { arm(-1, [-0.225, 1.09, -0.01], [-0.2, 0.84, 0.06]); arm(1, [0.225, 1.13, 0.07], [0.07, 1.27, 0.125]); F.loft([[-0.2, 0.87, 0.06, 0.03, 0.03], [-0.215, 0.7, 0.06, 0.04, 0.055], [-0.225, 0.35, 0.05, 0.03, 0.06], [-0.225, 0.25, 0.05, 0.012, 0.03]], 'z'); }
  if (k === 2) { arm(1, [0.225, 1.09, 0], [0.18, 0.85, 0.09]); arm(-1, [-0.23, 1.11, 0.06], [-0.11, 1.16, 0.16]); F.loft([[-0.09, 0.98, 0.15, 0.02, 0.02], [-0.11, 1.12, 0.165, 0.038, 0.038], [-0.14, 1.28, 0.165, 0.062, 0.06], [-0.16, 1.4, 0.15, 0.085, 0.08]], 'z'); for (const [a, b, c] of [[-0.2, 1.43, 0.16], [-0.12, 1.43, 0.17], [-0.16, 1.48, 0.14], [-0.17, 1.42, 0.09]]) F.ball(0.05, a, b, c); }
  if (k === 3) { arm(1, [0.22, 1.1, 0.02], [0.11, 0.95, 0.15]); arm(-1, [-0.22, 1.1, 0.02], [-0.09, 0.96, 0.15]); for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2; F.ball(0.029, 0.01 + Math.cos(a) * 0.105, 0.89 + Math.sin(a) * 0.105, 0.18); } }
}

function gotaKallare(p, f, drop) {
  const o = { frame: SASH, bar: SASH, bars: [1, 1], fw: 0.045, out: 0.015, depth: 0.2, lit: 0.42 };
  f.walls(PLAN, -drop, BAND, BLOCK); f.walls(PLAN, BAND, EAVE, WALL);
  const F = [WEST, SOUTH, EAST, NORTH].map((e) => front(f, e)), [w, s, e, n] = F;
  for (const H of F) {
    const L = H.e.len, long = L > 30;
    // Three rows of windows: the lowest under flat shelves, the other two standing on white ledges that run through.
    for (const t of spread(STRIP, L - STRIP, long ? 13 : 7)) {
      H.window(t, 5.5, 1.1, 2, o); H.block(t, 1.36, 5.32, 5.42, 0.12, LEDGE); H.block(t, 1.5, 7.72, 7.84, 0.24, LEDGE); H.block(t, 1.3, 7.62, 7.72, 0.12, WALL);
      for (const y of [8.85, 11.5]) H.window(t, y, 1.1, 1.5, o);
    }
    for (const y of [8.85, 11.5]) ledge(f, H.e, y - 0.2, y - 0.06, 0.14, LEDGE);
    // Strips of plaster blocks at the corners.
    for (const t of [STRIP / 2, L - STRIP / 2]) for (let y = BAND + 0.3; y < 13; y += 0.52) H.block(t, STRIP, y, y + 0.46, 0.05, BLOCK);
    // Teeth and brackets under the cornice.
    corbels(f.fine, H.e, 13.62, WALL, { pitch: 0.24, w: 0.13, h: 0.16, d: 0.16 }); corbels(f, H.e, CORNICE + 0.05, BLOCK, { pitch: 0.62, w: 0.24, h: 0.34, d: 0.56 });
  }
  f.band(PLAN, BAND, BAND + 0.24, 0.1, BLOCK); f.band(PLAN, 13.36, 13.46, 0.08, WALL); f.band(PLAN, 13.62, 13.74, 0.2, WALL);
  f.band(PLAN, CORNICE + 0.05, CORNICE + 0.3, 0.68, BLOCK); f.band(PLAN, CORNICE + 0.3, CORNICE + 0.55, 0.8, BLOCK); f.band(PLAN, CORNICE + 0.55, EAVE, 0.76, COPPER);

  // The west end: the door between pale pillars, two shop windows, four niches.
  door(p, w, DOOR, 1.7, 3.55, { frame: SASH, bar: SASH, fw: 0.08, depth: 0.45 });
  for (const u of [-1.17, 1.17]) { w.block(DOOR + u, 0.42, -drop, 3.62, 0.22, PALE); w.block(DOOR + u, 0.54, 3.62, 3.8, 0.3, PALE); } w.block(DOOR, 2.9, 3.8, 4.05, 0.34, PALE);
  for (const t of SHOPS) { const y = low(p, WEST, t, 0.95); w.window(t, y, 3.7, 3.65 - y, { ...o, fw: 0.08, bars: [2, 0], lit: 0.95, depth: 0.3 }); w.block(t, 3.95, y - 0.18, y - 0.08, 0.12, PALE); }
  NICHES.forEach((t, k) => {
    w.window(t, SILL, 0.9, 2.4, { frame: BLOCK, fw: 0.07, out: 0.04, arch: true, glass: NICHE, bars: [0, 0], depth: 0.52, door: false }); w.block(t, 1.16, SILL - 0.2, SILL - 0.06, 0.16, PALE);
    p.box(0.56, 0.16, 0.4, PALE, t, SILL + 0.08, -0.25); woman(p, t, SILL + 0.16, -0.24, k);
  });
  // The other sides: round arches, a door in the middle of the long ones.
  for (const H of [s, e, n]) spread(STRIP, H.e.len - STRIP, H === e ? 7 : 13).forEach((t, i) => {
    if (i === (H === e ? 3 : 6)) return door(p, H, t, 1.45, 3.65, { frame: SASH, bar: SASH, arch: true, fw: 0.07, depth: 0.35 });
    const y = low(p, H.e, t, 0.95); if (3.65 - y > 1.2) H.window(t, y, 1.45, 3.65 - y, { ...o, arch: true, fw: 0.06, bars: [1, 1], lit: 0.8, depth: 0.28 });
  });
  // Deep joints: every course right round, uprights in turn between them. Then the foot, in pieces that follow the ground.
  const COURSE = 0.46, rows = Array.from({ length: 9 }, (_, i) => 0.42 + i * COURSE);
  for (const H of F) {
    H.lines(rows, 0.055, JOINT);
    const m = Math.round(H.e.len / 0.62), holes = f.holes(H.e), free = (t, y) => holes.every(([c, b, v, h]) => Math.abs(t - c) > b / 2 + 0.12 || y > v + h + 0.1 || y + COURSE < v - 0.2) && (H !== w || Math.abs(t - DOOR) > 1.5);
    rows.slice(0, -1).forEach((y, r) => { for (let i = 1 + (r % 2); i < m; i += 2) { const t = (i * H.e.len) / m; if (free(t, y)) f.fine.block(...at(H.e, t), ...H.e.n, 0.045, y + 0.05, y + COURSE, 0.012, JOINT); } });
  }

  // Copper: a gutter behind the edge, slopes on three sides, a set-back floor with its long window towards the canal, a deck with plant at the east end.
  const V = (x, y, z) => [x, y, z], UP = [0, 1, 0], [x0, x1, z0, z1] = [3, W - 3, -3.2, -D + 4.2], TOP = EAVE + 1.9, RIDGE = EAVE + 2.8, mx = 9.6, lo = EAVE - 0.05;
  p.prism(p.grow(PLAN, 0.74), lo - 0.03, lo, COPPER);
  f.quad(COPPER, V(0, lo, 0.4), V(W, lo, 0.4), V(x1, TOP, z0), V(x0, TOP, z0), [0, 1, 0.5]); f.quad(COPPER, V(W, lo, 0.4), V(W, lo, z1), V(x1, TOP, z1), V(x1, TOP, z0), [0.5, 1, 0]);
  f.tri(COPPER, V(0, lo, 0.4), V(x0, TOP, z0), V(x0, lo, z0), [-1, 0, 0]); f.quad(COPPER, V(x0, lo, z1), V(W, lo, z1), V(x1, TOP, z1), V(x0, TOP, z1), [0, 0, -1]);
  const N = edge([x0, z1], [x0, z0]); f.quad(COPPER, V(x0, lo, z1), V(x0, lo, z0), V(x0, TOP, z0), V(x0, TOP, z1), [-1, 0, 0]); f.row(N, 14, lo + 0.45, 1.75, 1.15, { frame: GREY, fw: 0.06, out: 0.03, bars: [0, 0], glass: GLASS, depth: 0, door: false });
  const a = V(mx, RIDGE, z0 - 5), b = V(mx, RIDGE, z1 + 5), q = [V(x0 - 0.3, TOP, z0), V(x1, TOP, z0), V(x1, TOP, z1), V(x0 - 0.3, TOP, z1)];
  f.tri(COPPER, q[0], q[1], a, UP); f.quad(COPPER, q[1], q[2], b, a, UP); f.tri(COPPER, q[2], q[3], b, UP); f.quad(COPPER, q[3], q[0], a, b, UP);
  for (const [x, z, k] of [[3.4, -34, 1.5], [6.2, -33.8, 1]]) p.box(k, 1.1, 1.5, GREY, x, lo + 0.55, z);
  for (const [H, ts] of [[s, [0.35, 35.9]], [n, [0.35, 35.9]]]) for (const t of ts) H.drain(t, p.ground(...at(H.e, t, 0.1)), 13.3, GREY, 0.08);
  for (const H of F) for (let i = 0, k = Math.round(H.e.len / 2.9), l = H.e.len / k; i < k; i++) { const t = (i + 0.5) * l, g = p.ground(...at(H.e, t, 0.1)), odd = k % 2; if (Math.abs(t - H.e.len / 2) > (odd ? l / 2 : l) + 0.01) H.block(t, l, g - 1, g + 0.35, 0.07, FOOT); }
}
