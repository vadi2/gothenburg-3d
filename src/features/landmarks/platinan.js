// Platinan by Hisingsbron (2022): offices and a hotel in a skin of pale glass, stepped up from the street to a bar across the top, with two deep yards of light, roofs of
// sedum and sun panels, and four glass boxes of two floors each that climb round a dark recess at the south-west corner.
// Outlines: the city's aerial photos of 2023 and 2025, each roof straightened at its own height; heights from how far a roof moves between the two, against 56 m for the slab in the city's base map.
// The boxes: read off a photo of the corner whose camera was worked out from the roofs above it. What stands in the recess, and the ground floor, is assumed. See docs/reference/platinan.md.
import { paint } from '../../core/landmark-kit.js';
import { hash01 } from '../../core/geo.js';
import { body, leaves } from './planters.js';
import { GRAVEL, RIM, TREE, sedum } from './roof-garden.js';
import { FELT, STEEL, onWall, wallOf } from './on-wall.js';

const flat = (hex) => paint(hex, 0), pane = (hex) => paint(hex, 'pane'), UP = [0, 1, 0], DOWN = [0, -1, 0];
const FRIT = paint('#aebfc6', 'enamel'), FIN = flat('#b4c2c8'), SOFFIT = flat('#cfe2ff'), LINE = flat('#55595a'), RAIL = flat('#bfc4c4'), CONCRETE = paint('#a59f90', 'concrete'), COPING = flat('#d5dadb'), LANDING = paint('#a3a19b', 'concrete');
const SHEER = ['#8ea2ab', '#829aa5', '#9aabb1'].map(pane), CLEAR = ['#5d7581', '#667f8a', '#546b76'].map(pane), OFFICE = ['#566d79', '#4c636e'].map((hex) => paint(hex, 'paneRoom')); // sheer curtains, clear glass and glass before rooms: near each other, for the outer skin of glass lies over all of it
const DARK = ['#1a2226', '#222b2f', '#141a1e'].map(pane), SHADE = flat('#3a4042');
const PLANKS = paint('#a59f93', 'wood'), SHEET = flat('#e4dfd2'), IRON = flat('#33373a'), CLADDING = paint('#6b3a30', 'wood'), PINK = flat('#cf8d84'), PATH = flat('#c9c0b4'), PANEL = paint('#1a2333', 'pane'), CASING = flat('#c4c8c8');

const W = -32.5, E = 32.45, N = -51.4, S = 49.8, SLAB = -17, IN = 33; // m: the outline; the slab's inner side; the back of the recess
const YARDS = [[-17, 4, -32.5, -10.5], [-17, 4, 10.7, 33]]; // x0, x1, z0, z1
const y = (k) => (k ? 6.9 + (k - 1) * 3.75 : 0), RIMS = 1.2; // the floors; the glass goes on above the topmost

/** Local frame: +z along the long sides to the south, +x to the east, the middle of the block at 0, 0. */
function platinan(p, f) {
  let seed = 11;
  const fine = f.fine ?? f;
  /** A glass front from a to b over the floors k0 to k1, seen from the side away from `from`. rim: the glass stands up round the roof. dark: the clear walls in the recess. */
  const skin = (a, b, from, k0, k1, { rim = true, dark = false } = {}) => {
    const w = onWall(f, wallOf(a, b, from), 0, seed++), n = Math.max(1, Math.round(w.len / 2.7)), s = w.len / n, top = y(k1) + (rim ? RIMS : 0), band = dark ? SHADE : FRIT;
    const foot = (t) => { const [x, , z] = w.P(t, 0, 0.4); return p.ground(x, z); }; // the street falls 3 m from the ramp to the east
    const feet = k0 ? [] : Array.from({ length: n + 1 }, (_, i) => foot(s * i)), low = k0 ? y(k0) : Math.min(...feet);
    for (let k = k0; k < k1; k++) {
      const y1 = y(k + 1) - 0.62;
      for (let i = 0; i < n; i++) {
        const y0 = k ? y(k) + 0.3 : Math.max(feet[i], feet[i + 1]) + 0.25;
        if (!k) w.quad(CONCRETE, s * i, s * (i + 1), Math.min(feet[i], feet[i + 1]) - 0.6, y0, 0.06);
        const h = hash01(seed * 977 + k * 131 + i * 17), rooms = hash01(seed * 31 + k * 7 + (i >> 2)), l = s * i, r = l + s, m = l + s * (h * 7 % 1 < 0.5 ? 0.36 : 0.64); // rooms are lit in groups
        if (dark) { w.quad(DARK[Math.floor(h * 60) % 3], l, r, y0, y1); continue; }
        const glass = rooms < 0.5 ? OFFICE[(i >> 2) % 2] : CLEAR[Math.floor(h * 60) % 3], cloth = SHEER[Math.floor(h * 97) % 3];
        if (h < 0.16) w.quad(cloth, l, r, y0, y1); else if (h < 0.4) { const left = m - l < r - m; w.quad(left ? cloth : glass, l, m, y0, y1); w.quad(left ? glass : cloth, m, r, y0, y1); } else w.quad(glass, l, r, y0, y1);
      }
      if (k) w.quad(band, 0, w.len, y(k), y(k) + 0.3, 0.02);
      w.quad(band, 0, w.len, y1, y(k + 1), 0.02);
      if (k > k0) w.quad(dark ? RAIL : LINE, 0, w.len, y(k) - (dark ? 0.3 : 0.03), y(k) + (dark ? 0.3 : 0.03), dark ? 0.1 : 0.26);
    }
    if (rim) {
      w.quad(FRIT, 0, w.len, y(k1), top, 0.02); w.box(COPING, 0, w.len, top, top + 0.07, -0.12, 0.28);
      f.quad(FRIT, w.P(0, y(k1), -0.1), w.P(w.len, y(k1), -0.1), w.P(w.len, top, -0.1), w.P(0, top, -0.1), w.N.map((v) => -v));
    }
    const m = n * 2, back = w.A.map((v) => -v);
    for (let i = 0; i <= m; i++) { // blades of glass, seen from the front as a thin line and from the side as pale stripes
      const t = Math.min(w.len - 0.03, Math.max(0.03, (w.len * i) / m)), d = dark ? 0.1 : 0.26;
      w.quad(dark ? RAIL : FIN, t - 0.03, t + 0.03, low, top, d);
      for (const [q, dir] of [[-0.03, back], [0.03, w.A]]) fine.quad(dark ? RAIL : FIN, w.P(t + q, low, 0), w.P(t + q, low, d), w.P(t + q, top, d), w.P(t + q, top, 0), dir);
    }
  };
  const flatQuad = (hex, [x0, x1, z0, z1], h, dir = UP) => f.quad(hex, [x0, h, z0], [x1, h, z0], [x1, h, z1], [x0, h, z1], dir);
  const deck = (k, hex, ...rects) => rects.forEach((r) => flatQuad(hex, r, y(k)));
  const patch = (hex, r, k, up = 0.12) => flatQuad(hex, r, y(k) + up);
  const green = (r, k, free = []) => sedum(f, r, y(k), { seed: seed++, cell: 1.4, free });
  /** Underside of a box: grey sheets with dark joints, and a pale rim along its open sides. */
  const soffit = ([x0, x1, z0, z1], k, openEnd = false) => {
    const h = y(k);
    flatQuad(SOFFIT, [x0, x1, z0, z1], h, DOWN);
    for (let x = x0 + 2.7; x < x1 - 0.5; x += 2.7) flatQuad(LINE, [x - 0.025, x + 0.025, z0, z1], h - 0.01, DOWN);
    for (let z = z1 - 1.2; z > z0; z -= 1.2) flatQuad(LINE, [x0, x1, z - 0.02, z + 0.02], h - 0.01, DOWN);
    for (const r of [[x0 - 0.2, x1, z1 - 0.5, z1 + 0.2], [x0 - 0.2, x0 + 0.5, z0, z1], ...(openEnd ? [[x1 - 0.5, x1, z0, z1]] : [])]) { flatQuad(SOFFIT, r, h - 0.35, DOWN); p.box(r[1] - r[0], 0.33, r[3] - r[2], RAIL, (r[0] + r[1]) / 2, h - 0.18, (r[2] + r[3]) / 2); }
  };
  /** Rows of sun panels over a rectangle, each leaning to the south. */
  const panels = ([x0, x1, z0, z1], k) => {
    for (let z = z0; z + 1.05 < z1; z += 1.35) f.quad(PANEL, [x0, y(k) + 0.42, z], [x1, y(k) + 0.42, z], [x1, y(k) + 0.22, z + 1], [x0, y(k) + 0.22, z + 1], [0, 0.98, 0.2]);
  };
  const plant = (k, ...boxes) => { for (const [x, z, w, d, h] of boxes) { p.box(w, h, d, CASING, x, y(k) + h / 2, z); p.box(w * 0.5, 0.12, d * 0.5, STEEL, x, y(k) + h + 0.05, z); } };
  const c = [10, 0], slab = [-25, 0], mid = [-7, 0];

  // The outer strip, up to floor 9: the north, the street in the east, and the south from where the recess begins
  skin([SLAB, N], [E, N], c, 0, 9); skin([E, N], [E, S], c, 0, 9); skin([-13.2, S], [E, S], c, 0, 9);
  skin([-13.2, IN], [-13.2, S], c, 0, 7, { dark: true, rim: false }); skin([-13.2, 45.2], [-13.2, S], c, 7, 9);
  deck(9, GRAVEL, [SLAB, E, N, -49.8], [25.2, E, -49.8, 45.2], [-21.6, E, 45.2, S]);
  green([25.9, 31.8, -40, 45], 9); green([-1, 17, 46, 49], 9); patch(PLANKS, [18, 31.6, 45.8, 49.2], 9); patch(PLANKS, [25.8, 31.8, -49.4, -41.5], 9);
  // The hotel's terrace, two floors up, round the yards
  skin([SLAB, -49.8], [25.2, -49.8], c, 9, 11); skin([25.2, -49.8], [25.2, 45.2], c, 9, 11); skin([-21.6, 45.2], [25.2, 45.2], c, 9, 11);
  deck(11, GRAVEL, [SLAB, 25.2, -49.8, -32.5], [4, 25.2, -32.5, 33], [-21.6, 25.2, 33, 45.2], [SLAB, 4, -10.5, 10.7]);
  green([19.6, 24.5, -36, 34], 11); green([14, 24.5, 35, 44.4], 11); green([-15, -4, 36.5, 43.4], 11); green([-20.6, -16.5, 39.6, 44], 11); green([-15.6, -12, -48, -35], 11);
  patch(PLANKS, [-12, 13.6, 34, 44.2], 11, 0.05); patch(PATH, [17.3, 19.2, -36, 9], 11); patch(PLANKS, [-11.4, 24.4, -49.2, -33], 11);
  // Its bar in the north: a hut under sheets on a frame of steel, tables, and a bed with small trees
  const [bx0, bx1, bz0, bz1] = [-9.5, 11.8, -48, -33.4], floor = y(11) + 0.12, eaves = floor + 3.2;
  p.box(8.5, 3.5, 6, CLADDING, -2.3, floor + 1.75, -39.5); sedum(f, [-6.4, 1.8, -42.4, -36.6], floor + 3.5, { seed: 77, cell: 1.2 });
  for (const x of [bx0, -2.3, 4.7, bx1]) { p.box(0.22, 0.28, bz1 - bz0, IRON, x, eaves, (bz0 + bz1) / 2); for (const z of [bz0, -42.6, -36.4, bz1]) p.box(0.18, 3.2, 0.18, IRON, x, floor + 1.6, z); }
  for (const z of [bz0, -42.6, -36.4, bz1]) p.box(bx1 - bx0, 0.28, 0.22, IRON, (bx0 + bx1) / 2, eaves, z);
  for (const [x0, x1] of [[bx0, -2.3], [-2.3, 4.7], [4.7, bx1]]) for (const [z0, z1] of [[bz0, -42.6], [-42.6, -36.4], [-36.4, bz1]]) {
    if (z0 === -42.6 && x0 > -9 || x0 === 4.7 && z1 === bz1) continue; // open, or the hut
    const r = [x0 + 0.15, x1 - 0.15, z0 + 0.15, z1 - 0.15]; flatQuad(SHEET, r, eaves + 0.16); flatQuad(SHEET, r, eaves + 0.12, DOWN);
  }
  for (let i = 0; i < 10; i++) { const x = 14 + (i % 5) * 1.9, z = i < 5 ? -48 : -46.4; p.box(1.3, 0.06, 0.75, PINK, x, floor + 1, z); p.box(0.08, 1, 0.08, PINK, x, floor + 0.5, z); }
  p.box(5, 0.7, 6.5, RIM, 21, floor + 0.35, -40.4); sedum(f, [18.9, 23.1, -43.3, -37.5], floor + 0.7, { seed: 91, cell: 0.8 });
  for (const [i, [x, z, r]] of [[19.8, -42, 1.1], [21.6, -40, 1.4], [20.4, -38.4, 0.9]].entries()) {
    const o = [x, floor + 2.4, z], round = (h) => r * Math.sqrt(Math.max(0, 1 - (h * 2 - 1) ** 2));
    p.limb([x, floor + 0.6, z], [x, floor + 2.4, z], 0.06, 0.05, STEEL, 5); body(f, o, r * 2, round, [0.02, 0.3, 0.7, 0.98], TREE[0]); leaves(f, 420, o, r * 2, round, 0.3, TREE, 61 + i * 41);
  }
  // The yards of light: the walls that look into them
  for (const [i, [x0, x1, z0, z1]] of YARDS.entries()) {
    const out = [[-60, 0], [60, 0], [0, -80], [0, 80]], north = !i; // a point behind each wall
    skin([x0, z0], [x0, z1], out[0], 2, 15); skin([x1, z0], [x1, z1], out[1], 2, 13);
    skin([x0, z0], [x1, z0], out[2], 2, north ? 11 : 16); skin([x0, z1], [x1, z1], out[3], 2, north ? 16 : 11);
    deck(2, FELT, [x0, x1, z0, z1]);
  }
  // The block along the street, two floors on top of the terrace
  const wide = [10, 21];
  skin([4, -36.8], [17, -36.8], c, 11, 13); skin([17, -36.8], [17, 16.5], c, 11, 13); skin([17, 16.5], [19.5, 16.5], wide, 11, 13); skin([19.5, 16.5], [19.5, 26.5], wide, 11, 13); skin([17, 26.5], [19.5, 26.5], wide, 11, 13);
  skin([17, 26.5], [17, 37.5], c, 11, 13); skin([4, 37.5], [17, 37.5], c, 11, 13); skin([4, -36.8], [4, -32.5], c, 11, 13); skin([4, 33], [4, 37.5], c, 11, 13);
  deck(13, GRAVEL, [4, 17, -36.8, 37.5], [17, 19.5, 16.5, 26.5]);
  green([4.6, 16.4, -36.2, -11], 13); green([8, 16.4, 12, 36.8], 13); green([12, 16.4, -10, 11], 13); patch(PATH, [5.9, 7.5, 11, 33], 13);
  plant(13, [11.6, -4, 2, 5.4, 2.2], [12.6, 4.8, 2.4, 1.6, 1.4], [10.8, 6.6, 1.4, 1.6, 1.6], [11.4, 15.6, 1.8, 1.8, 1.2]);
  // The slab along the ramp to the bridge, and the strip with the sun panels on it
  skin([W, N], [W, IN], slab, 0, 14); skin([W, N], [SLAB, N], slab, 0, 14); skin([SLAB, N], [SLAB, -32.5], slab, 9, 14); skin([W, IN], [W, 38], slab, 11, 14); skin([W, 38], [SLAB, 38], slab, 11, 14); skin([SLAB, 33], [SLAB, 38], slab, 11, 14);
  deck(14, GRAVEL, [W, SLAB, N, 38]); green([-31.7, -17.8, -50.6, -44], 14); patch(PLANKS, [-28, -18, 35.2, 37.2], 14);
  skin([-29.3, -34.5], [-29.3, 34.5], slab, 14, 15); skin([-29.3, -34.5], [SLAB, -34.5], slab, 14, 15); skin([-29.3, 34.5], [SLAB, 34.5], slab, 14, 15); skin([SLAB, -34.5], [SLAB, -32.5], slab, 14, 15); skin([SLAB, 33], [SLAB, 34.5], slab, 14, 15);
  deck(15, FELT, [-29.3, SLAB, -34.5, 34.5]); panels([-28.2, -24.2, -33.4, 33], 15); panels([-22.6, -18.4, 11.6, 33], 15); green([-23.4, -17.8, -33.8, -17], 15); plant(15, [-22.4, -14, 1.2, 5, 1.8], [-22.4, 4.4, 1.4, 6.4, 2]);
  // The bar across, the highest: its ends stand out over the slab and the block
  skin([-21, -10.5], [-21, 10.7], mid, 15, 16); skin([-21, -10.5], [SLAB, -10.5], mid, 15, 16); skin([-21, 10.7], [SLAB, 10.7], mid, 15, 16); skin([4, -10.5], [7.3, -10.5], mid, 13, 16); skin([4, 10.7], [7.3, 10.7], mid, 13, 16); skin([7.3, -10.5], [7.3, 10.7], mid, 13, 16);
  deck(16, FELT, [-21, 7.3, -10.5, 10.7]); panels([-10, 0.6, -4.6, 0], 16); panels([1.4, 6, -4.6, 0], 16); panels([-10, 0.6, 0.6, 5.2], 16); panels([1.4, 6, 0.6, 5.2], 16);
  plant(16, [-15.4, 3, 1.1, 1.1, 0.9], [-17.6, 5.4, 1.4, 1.1, 0.7], [-18.4, -8.4, 1.8, 1.6, 0.9]);
  for (const [x, z] of [[-19.6, -9], [5.8, 8.8]]) p.limb([x, y(16), z], [x, y(16) + 4.6, z], 0.06, 0.03, STEEL, 5);
  // Stairs of steel from roof to roof, by the yard in the south
  for (const [x, z, k0, k1] of [[2.4, 35.6, 11, 13], [-15.4, 35.8, 11, 14]]) for (let k = k0; k < k1; k++) {
    const side = k % 2 ? 0.6 : -0.6;
    for (const o of [-0.45, 0.45]) p.limb([x - 1.6 * Math.sign(side), y(k), z + side + o], [x + 1.6 * Math.sign(side), y(k + 1), z + side + o], 0.05, 0.05, CASING, 4);
    p.box(1.2, 0.08, 2.3, CASING, x + 2.1 * Math.sign(side), y(k + 1), z);
  }
  // The recess, and the boxes that hang in it. [x0, x1, z1, lowest floor, floor of the box behind: where it stops]
  skin([W, IN], [-13.2, IN], [-20, 0], 0, 11, { dark: true, rim: false });
  for (const [x0, x1, z1, k] of [[W, -13.2, 40.7, 3], [-22.3, -13.2, 49.6, 5], [W, -22.3, 42, 7]]) {
    const o = [(x0 + x1) / 2, IN];
    skin([x0, IN], [x0, z1], o, k, k + 2); skin([x0, z1], [x1, z1], o, k, k + 2); if (k === 7) skin([x1, IN], [x1, z1], o, k, k + 2);
    soffit([x0, x1, IN, z1], k, k === 7); deck(k + 2, GRAVEL, [x0, x1, IN, z1]); patch(PLANKS, [x0 + 0.8, x1 - 0.8, IN + 2, z1 - 0.8], k + 2, 0.05);
  }
  for (const [x, z] of [[-30.4, 39.6], [-28, 39.6], [-25.6, 39.6]]) { p.box(1.5, 0.6, 1.5, RIM, x, y(9) + 0.3, z); sedum(f, [x - 0.7, x + 0.7, z - 0.7, z + 0.7], y(9) + 0.6, { seed: seed++, cell: 0.7 }); }
  skin([-21.6, IN], [-21.6, 45.2], c, 9, 11); soffit([-21.6, -13.2, IN, 45.2], 9); soffit([W, -21.6, IN, 38], 11);
  for (const [x, z] of [[-28.4, 38.6], [-19.4, 38.7]]) p.box(0.95, y(3) + 1.2, 0.95, CONCRETE, x, y(3) / 2 - 0.75, z);
  // The entrance in the east
  skin([35, -37.4], [35, -11.3], c, 0, 1); skin([E, -37.4], [35, -37.4], [33, -20], 0, 1); skin([E, -11.3], [35, -11.3], [33, -20], 0, 1); deck(1, GRAVEL, [E, 35, -37.4, -11.3]);
  // The ground rises under the boxes: a landing before the dark walls, with broad steps down to the pavement
  for (let i = 0; i < 7; i++) { const x0 = -30.8 - 0.34 * i, z1 = 39.5 + 0.34 * i, top = 1.42 - 0.17 * i; p.box(-13.2 - x0, 0.4 + (i ? 0 : 1), z1 - IN, LANDING, (x0 - 13.2) / 2, top - (i ? 0.2 : 0.7), (IN + z1) / 2); }
}

export default [
  { name: 'Platinan', at: [251, -690], origin: [251.5, -685.9], heading: 34.2, door: [-22, 50], fine: true, solids: [[[-32.9, 32], [-13, 32], [-13, 41.6], [-32.9, 41.6]]], build: platinan },
];
