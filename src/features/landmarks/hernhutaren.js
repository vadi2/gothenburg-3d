// Hernhutaren, between Kungsgatan and Vallgatan: three old houses made into one shop in 2019-2023, with two new floors of dark red sheet on top (docs/reference/kungsgatan-rebuilt.md).
// Kungsgatan 57 in beige plaster cut like stone, a lion over every window of the first floor and a wall of red-framed glass above the cornice; the white house beside it with seven red dormers;
// Vallgatan 40 behind, white, with four fluted pilasters under a low gable. Fronts from photographs of 2023, scaled from the width of each front on the map; the roofs from the city's aerial photo of 2025.
// Guesses: the heights of the new red floors, of the terrace behind Vallgatan's gable and of all that faces the yards. The shop's name is left out.
// Local frame: x along Kungsgatan to the east, z = 0 its front, growing to the south; Vallgatan's front is at z = 49.
import { paint } from '../../core/landmark-kit.js';
import { crown, wallOf } from './avenyn-parts.js';
import { along, DOWN, field, ledge, UP } from './boards.js';
import { at, ROOM, UNLIT } from './facade.js';
import { front } from './haga-corners.js';
import { counter } from './haga-dragonen.js';
import { corbels } from './masonry.js';
import { shrub } from './planters.js';

const BEIGE = paint('#b4afa4', 'ochre'), CUT = paint('#bbb6aa', 0), JOINT = paint('#979286', 0), WHITE = paint('#dcdad3', 'ochre'), CHALK = paint('#e0ded8', 0), LINE = paint('#c3c1bb', 0);
const RED = paint('#7a4c4a', 'roofing'), SEAM = paint('#65383a', 0), WINE = paint('#2f1b22', 0), CLARET = paint('#63343a', 0), LEAF = paint('#3d1a22', 0), FOOT = paint('#a69c97', 'step'), DECK = paint('#9a8f84', 'paving');
const SKY = paint('#5d6f7a', 'pane'), GLOBE = paint('#f0dfba', 'paneLit'), IRON = paint('#232224', 0), PIPE = paint('#d4d2cc', 0), YARD = paint('#cfcabd', 'ochre'), BOX = paint('#6f6154', 'wood');

const PARTY = 19.68, EAST = 44.08, BACK = 25.7, V0 = 19.66, V1 = 30.91; // between white and beige; the far end; where Vallgatan's house begins; its sides
const HOUSES = {
  white: [[0, 0], [PARTY, 0], [PARTY, 24.53], [4.16, 24.56], [4.18, 16.62], [0, 16.58]],
  beige: [[PARTY, 0], [EAST, 0], [EAST, 10], [26.35, 10.02], [26.34, 17.52], [V1, 17.51], [V1, BACK], [PARTY, BACK]],
  south: [[V0, BACK], [V1, BACK], [V1, 49.18], [V0, 49.53]],
};
// Seen from the street: `t` runs from left to right.
const KUNGS = wallOf([EAST, 0], [PARTY, 0], [0, -1]), PALE = wallOf([PARTY, 0], [0, 0], [0, -1]), VALL = wallOf([V0, 49.53], [V1, 49.18], [0, 1]);
const MID = KUNGS.len / 2, AXES = Array.from({ length: 9 }, (_, i) => MID + (i - 4) * 2.66), SEVEN = [1.75, 4.45, 7.55, 10.05, 12.55, 15.35, 17.95], FIVE = [1.2, 3.38, 5.6, 7.85, 10.05], ARCHES = [[1.5, 1.4], [4.15, 1.45], [6.95, 1.5], [9.65, 1.9]];
const LEDGE = 4.77, CORNICE = 12.25, MANSARD = 15.1, LOW = 11.55, HIGH = 16.6; // beige: the ledge over the shop, the cornice, the top of the red front; the white house's cornice; the new roof
const STREET = 0.55, EAVE = 13.75, APEX = 15.55; // Vallgatan lies higher; its cornice and the top of its gable

export default [{
  name: 'Hernhutaren', at: [94, 285], also: [[72.6, 300.9], [95.9, 318.9]], origin: [61.1, 290], heading: 16.34, door: [PARTY + MID, -0.5], fine: true, build,
  shops: [counter(KUNGS, [6.3, 18.1], MID, 3.4, 4.42, true, { y: 4.15, out: 0.06 }), counter(PALE, [4.6], 9.9, 3.3, 4.1, true, { y: 3.95, out: 0.1 }), counter(VALL, [1.5, 9.65], 4.15, 3.4, 4.43, true, { y: 4, out: 0.06, t: 5.55 })],
}];

const SASH = { frame: WINE, bar: WINE, fw: 0.07, out: 0.02, depth: 0.2, bars: [1, 0], thick: 0.05, lit: 0.45 }, PANE = { frame: WINE, bar: WINE, fw: 0.08, out: 0.02, depth: 0.25, bars: [0, 0], lit: 0.95 };

function build(p, f, drop) {
  const g = f.fine ?? f;
  f.walls(HOUSES.beige, -drop, CORNICE, BEIGE); f.walls(HOUSES.white, -drop, LOW, WHITE); f.walls(HOUSES.south, -drop, EAVE, WHITE);
  beigeFront(p, f, g); beigeShop(p, f, g); mansard(p, f);
  whiteFront(p, f, g); whiteShop(p, f, g); dormers(f);
  vallgatan(p, f, g);
  newFloors(p, f, drop); terrace(p, f);
}

/** The bar that parts the upper lights of a tall window from the lower ones. */
const transom = (F, t, w, y) => F.block(t, w, y, y + 0.1, -0.13, WINE);

/** Two floors of windows between joints as of cut stone. */
function beigeFront(p, f, g) {
  const F = front(f, KUNGS), G = front(g, KUNGS), P = along(KUNGS), L = KUNGS.len;
  for (const [y0, y1, d] of [[4.42, 4.55, 0.12], [4.55, 4.7, 0.22], [4.7, LEDGE, 0.32], [10.92, 11.02, 0.08], [11.75, 11.95, 0.55], [11.95, CORNICE, 0.72]]) F.block(MID, L, y0, y1, d, CUT);
  AXES.forEach((t, i) => {
    const rich = i === 4;
    F.window(t, LEDGE + 0.05, 1.18, 2.24, SASH); transom(F, t, 1.18, 6.35);
    F.window(t, 8.68, 1.14, 1.86, SASH); transom(F, t, 1.14, 9.95);
    for (const s of [-1, 1]) {
      const u = t + s * 0.72;
      F.block(u, 0.2, LEDGE, 7.1, 0.07, CUT); F.block(u, 0.2, 8.65, 10.85, 0.07, CUT);
      G.block(t + s * 0.82, 0.2, 6.85, 7.55, 0.2, CUT); G.block(t + s * 0.82, 0.24, 7.2, 7.55, 0.3, CUT); // the bracket under the hood
      G.block(t + s * 0.7, 0.2, 8.22, 8.45, 0.22, CUT);
      for (const y of [9.1, 9.72]) G.block(t + s * 0.8, 0.17, y, y + 0.17, 0.13, CUT);
      G.block(t + s * 0.42, 0.24, 7.92, 8.06, 0.14, CUT);
      G.block(t + s * 0.93, 0.62, LEDGE + 0.12, LEDGE + 0.2, 0.05, CUT); G.block(t + s * 1.0, 0.08, LEDGE + 0.2, LEDGE + 0.5, 0.05, CUT); // a scroll at the foot of the wall
      if (rich) { G.block(t + s * 0.98, 0.14, 6.7, 7.5, 0.12, CUT); G.block(t + s * 0.8, 0.26, 7.95, 8.2, 0.16, CUT); G.block(t + s * 0.95, 0.2, 5.1, 5.55, 0.08, CUT); }
    }
    F.block(t, 1.64, 7.1, 7.2, 0.09, CUT); G.block(t, 1.24, 7.25, 7.46, 0.06, CUT); G.block(t, 1.1, 7.29, 7.42, 0.09, JOINT); // the garland
    F.block(t, 2, 7.55, 7.72, 0.3, CUT); F.block(t, 2.1, 7.72, 7.88, 0.42, CUT); crown(f, P, t, 0.62, 7.88, 0.42, 0.12, CUT, CUT, 2); G.block(t, 0.2, 7.93, 8.14, 0.19, JOINT); // the lion
    F.block(t, 1.7, 8.45, 8.56, 0.24, CUT); F.block(t, 1.85, 8.56, 8.66, 0.34, CUT); F.block(t, 1.64, 10.68, 10.88, 0.1, CUT);
  });
  corbels(g, KUNGS, 11.75, CUT, { pitch: 0.53, w: 0.17, h: 0.62, d: 0.3 }); corbels(g, KUNGS, 11.75, CUT, { pitch: 0.53, w: 0.21, h: 0.26, d: 0.5 });
  // Joints: level ones, and uprights that change place from course to course.
  const free = [[0.03, AXES[0] - 0.9], ...AXES.slice(1).map((t, i) => [AXES[i] + 0.9, t - 0.9]), [AXES[8] + 0.9, L - 0.03]];
  for (let y = 5.35, k = 0; y < 10.8; y += 0.38, k++) for (const [a, b] of free) {
    if (y > 7.5 && y < 7.95) continue; // the hoods
    field(g, P, JOINT, a, b, y, y + 0.022, 0.012);
    for (const t of k % 2 ? [(a + b) / 2] : [a + (b - a) * 0.28, a + (b - a) * 0.72]) field(g, P, JOINT, t, t + 0.02, y, Math.min(y + 0.38, 10.85), 0.012);
  }
  for (const i of [0, 2, 3, 4, 5, 7]) G.block((AXES[i] + AXES[i + 1]) / 2, 0.18, 7.5, 7.68, 0.06, CUT); // rosettes
  f.drain(KUNGS, 0.15, p.ground(...at(KUNGS, 0.15, 0.3)), CORNICE - 0.4, { out: 0.35, hex: PIPE });
}

/** The ground floor: the stairs' own door, shop windows in three parts, and the way in under a flat arch between two globes. */
function beigeShop(p, f, g) {
  const F = front(f, KUNGS), P = along(KUNGS), HEAD = 3.4, low = (t) => p.ground(...at(KUNGS, t, 0.4));
  F.door(1.85, HEAD, 1.7, { ...PANE, glass: LEAF, door: true, panes: true, bars: [1, 1], depth: 0.35 });
  for (const m of [MID - 5.86, MID + 5.86]) {
    const y = low(m) + 0.5; F.window(m, y, 5.15, HEAD - y, PANE);
    for (const u of [-1.33, 1.33]) F.block(m + u, 0.12, y, HEAD, -0.1, WINE);
    F.block(m, 5.4, y - 0.13, y - 0.06, 0.16, FOOT); F.block(m, 5.4, -1, y - 0.13, 0.07, FOOT);
  }
  const n = KUNGS.len - 1.8, y = low(n) + 0.5; F.window(n, y, 1.45, HEAD - y, PANE); F.block(n, 1.7, -1, y - 0.1, 0.09, FOOT);
  for (const t of [0.45, 3.15, MID - 2.9, MID + 2.9, KUNGS.len - 3.05, KUNGS.len - 0.45]) F.block(t, t < 1 || t > 23 ? 0.86 : 0.8, -1, low(t) + 0.38, 0.07, FOOT);
  // Sliding doors of glass under a dark board.
  F.door(MID, HEAD + 0.05, 4.7, { ...PANE, arch: 0.32, bars: [5, 0], depth: 0.45, shop: true }); F.block(MID, 4.7, 2.55, 2.78, -0.3, WINE);
  for (const s of [-1, 1]) {
    globe(p, KUNGS, MID + s * 2.85, 2.9);
    for (const u of [0.75, 1.9]) f.quad(JOINT, P(MID + s * u * 0.86, HEAD + 0.12 - u * 0.05, 0.012), P(MID + s * u * 0.86 + 0.03, HEAD + 0.12 - u * 0.05, 0.012), P(MID + s * u * 1.12 + 0.03, 3.92, 0.012), P(MID + s * u * 1.12, 3.92, 0.012), P.n); // a fan of joints
  }
  F.keep(MID - 3.3, MID + 3.3, -1, 3.9); F.lines([0.95, 1.55, 2.15, 2.75, 3.93], 0.025, JOINT); F.lines([3.38], 0.025, JOINT, 0, MID - 2.4); F.lines([3.38], 0.025, JOINT, MID + 2.4);
}

/** A lit globe on an iron arm. */
function globe(p, e, t, y) {
  const r = 0.17, [x, z] = at(e, t, 0.3), [bx, bz] = at(e, t, 0);
  p.limb([bx, y - 0.3, bz], [x, y - 0.3, z], 0.025, 0.025, IRON, 5); p.cyl(0.07, 0.05, 0.16, 6, IRON, x, y - 0.22, z);
  p.cyl(r, r * 0.55, r * 0.7, 9, GLOBE, x, y - r * 0.5, z); p.cyl(r, r, r * 0.3, 9, GLOBE, x, y, z); p.cyl(r * 0.55, r, r * 0.7, 9, GLOBE, x, y + r * 0.5, z);
}

/** Above the cornice: nine wide windows between red posts that lean back, standing seams over them, then the roof. */
function mansard(p, f) {
  const P = along(KUNGS), L = KUNGS.len, Y0 = CORNICE, S0 = 12.5, S1 = 14.15, back = (y) => -0.05 - (y - Y0) * 0.3, Q = (t, y, d = 0) => P(t, y, back(y) + d);
  const leaf = (hex, t0, t1, y0, y1, d = 0) => f.quad(hex, Q(t0, y0, d), Q(t1, y0, d), Q(t1, y1, d), Q(t0, y1, d), P.n);
  leaf(SEAM, 0, L, Y0, S0); leaf(RED, 0, L, S1 - 0.03, MANSARD);
  AXES.forEach((t, i) => {
    const a = t - 1.13, b = t + 1.13;
    leaf(i % 3 ? UNLIT : ROOM, a, b, S0, S1, -0.02);
    for (const u of [a, t - 0.6, t, t + 0.6, b]) leaf(CLARET, u - (u === t ? 0.05 : 0.025), u + (u === t ? 0.05 : 0.025), S0, S1, 0.02);
    for (const y of [S0 + 0.02, 13, 13.55, S1 - 0.07]) leaf(CLARET, a, b, y, y + 0.05, 0.02);
  });
  for (const t of [0, ...AXES.slice(1).map((v) => v - 1.33), L]) { // the posts stand out before the glass
    const l = t === L ? L - 0.45 : Math.max(0, t - 0.21), r = t ? Math.min(L, t + 0.21) : 0.45;
    leaf(RED, l, r, Y0, S1, 0.13); for (const [u, s] of [[l, -1], [r, 1]]) f.quad(SEAM, Q(u, Y0, -0.02), Q(u, S1, -0.02), Q(u, S1, 0.13), Q(u, Y0, 0.13), P.u.map((v) => v * s));
    f.quad(SEAM, Q(l, S1, 0), Q(r, S1, 0), Q(r, S1, 0.13), Q(l, S1, 0.13), UP);
  }
  for (let t = 0.44; t < L; t += 0.443) leaf(SEAM, t - 0.012, t + 0.012, S1, MANSARD, 0.03);
  const e = back(MANSARD); ledge(f, P, SEAM, 0, L, MANSARD - 0.08, MANSARD + 0.06, e + 0.22, e - 0.2);
  p.block(PARTY, EAST, Y0 - 0.02, Y0 + 0.02, -0.72, 0.2, SEAM);
}

/** Two, three and two windows, parted by flat strips; medallions between those of the upper floor. */
function whiteFront(p, f, g) {
  const F = front(f, PALE), G = front(g, PALE), P = along(PALE), L = PALE.len, m = L / 2;
  for (const [y0, y1, d] of [[4.1, 4.25, 0.1], [4.25, 4.42, 0.24], [4.42, 4.52, 0.36], [10.62, 10.76, 0.1], [11.12, 11.3, 0.5], [11.3, LOW, 0.66]]) F.block(m, L, y0, y1, d, CHALK);
  corbels(g, PALE, 11.12, CHALK, { pitch: 0.42, w: 0.2, h: 0.26, d: 0.4 }); corbels(g, PALE, 10.88, CHALK, { pitch: 0.21, w: 0.1, h: 0.1, d: 0.16 });
  for (const t of [6, 14]) F.block(t, 0.42, 4.52, 10.62, 0.09, CHALK); // the edges of the middle part
  for (const t of SEVEN) {
    F.window(t, 4.6, 1.05, 2.2, { ...SASH, frame: CHALK, fw: 0.17, out: 0.08 }); F.block(t, 1.05, 6.15, 6.24, -0.13, WINE);
    F.block(t, 1.5, 6.98, 7.3, 0.12, CHALK); F.block(t, 1.6, 7.3, 7.44, 0.26, CHALK); F.block(t, 1.75, 7.44, 7.56, 0.38, CHALK);
    F.window(t, 8.35, 0.92, 1.8, { ...SASH, frame: CHALK, fw: 0.15, out: 0.08 }); F.block(t, 0.92, 9.6, 9.68, -0.13, WINE);
    F.block(t, 1.42, 8.03, 8.18, 0.26, CHALK); for (const s of [-1, 1]) G.block(t + s * 0.52, 0.16, 7.83, 8.03, 0.18, CHALK);
    G.block(t, 0.5, 10.3, 10.46, 0.12, CHALK);
  }
  for (const [i, j] of [[0, 1], [2, 3], [3, 4], [5, 6]]) {
    const t = (SEVEN[i] + SEVEN[j]) / 2;
    G.block(t, 0.62, 9.05, 10.1, 0.07, CHALK); G.block(t, 0.36, 9.25, 9.9, 0.1, LINE); G.block(t, 0.26, 9.33, 9.82, 0.13, CHALK); G.block(t, 0.22, 10.1, 10.32, 0.1, CHALK); // a medallion, fruit hanging from it
    G.block(t, 0.34, 8.62, 9.05, 0.12, CHALK); G.block(t, 0.2, 8.3, 8.62, 0.09, CHALK);
  }
  for (let y = 4.95; y < 10.5; y += 0.42) { let s = 0.05; for (const t of [...SEVEN, L + 0.75]) { const e = Math.min(t - 0.82, L - 0.05); if (e - s > 0.15 && !(y > 7.2 && y < 7.6)) field(g, P, LINE, s, e, y, y + 0.022, 0.012); s = t + 0.82; } }
  f.drain(PALE, 0.12, p.ground(...at(PALE, 0.12, 0.3)), LOW - 0.4, { out: 0.3, hex: PIPE });
}

/** The shop floor: four broad pillars, slender iron columns before the glass, the doors in the middle. */
function whiteShop(p, f, g) {
  const F = front(f, PALE), G = front(g, PALE), low = (t) => p.ground(...at(PALE, t, 0.4)), HEAD = 3.3, L = PALE.len;
  for (const [t, w] of [[4.6, 5.2], [15.2, 3.4]]) { const y = low(t) + 0.45; F.window(t, y, w, HEAD - y, PANE); F.block(t, w + 0.2, -1, y - 0.1, 0.08, FOOT); }
  F.door(9.9, HEAD, 3.6, { ...PANE, bars: [3, 0], depth: 0.6, shop: true }); F.block(9.9, 3.6, 2.5, 2.68, -0.45, WINE);
  F.door(18, HEAD - 0.1, 1.15, { ...PANE, glass: CHALK, bar: CHALK, frame: CHALK, door: true, panes: true, bars: [0, 1], depth: 0.3 });
  for (const [t, w] of [[1.1, 1.1], [7.65, 0.75], [12.6, 1.2], [L - 0.5, 0.75]]) { F.block(t, w, low(t) + 0.5, 3.35, 0.12, CHALK); F.block(t, w + 0.16, 3.35, 3.55, 0.2, CHALK); G.block(t, w - 0.3, low(t) + 0.8, 3.1, 0.15, CHALK); F.block(t, w + 0.12, -1, low(t) + 0.5, 0.18, FOOT); }
  for (const t of [3.1, 14.4, 15.4]) { const [x, z] = at(PALE, t, 0.02), y = low(t) + 0.45; p.cyl(0.09, 0.09, HEAD - y, 8, CHALK, x, (y + HEAD) / 2, z); p.cyl(0.15, 0.1, 0.16, 8, CHALK, x, HEAD - 0.08, z); }
  for (const t of [7.65, 12.6]) globe(p, PALE, t, 2.85);
}

/** The white house's steep red roof with a gabled dormer over every window, and roof lights above them. */
function dormers(f) {
  f.quad(RED, [0, LOW, -0.66], [PARTY, LOW, -0.66], [PARTY, 14.1, 2.6], [0, 14.1, 2.6], [0, 1, -1]);
  f.quad(RED, [0, 14.1, 2.6], [PARTY, 14.1, 2.6], [PARTY, 15.4, 6.3], [0, 15.4, 6.3], [0, 1, -0.3]);
  for (const x of [0, PARTY]) f.quad(RED, [x, LOW, 0], [x, LOW + 0.5, 0], [x, 14.1, 2.6], [x, LOW, 6.3], [x ? 1 : -1, 0, 0]), f.tri(RED, [x, 14.1, 2.6], [x, 15.4, 6.3], [x, LOW, 6.3], [x ? 1 : -1, 0, 0]);
  f.tri(RED, [0, LOW, -0.66], [0, LOW + 0.52, 0], [0, LOW, 0], [-1, 0, 0]); f.quad(RED, [0, 13.6, 6.3], [1.3, 13.6, 6.3], [1.3, 15.4, 6.3], [0, 15.4, 6.3], [0, 0, 1]);
  for (const t of SEVEN) {
    const [x, z] = at(PALE, t, -0.1);
    f.dormer(x, z, 0, -1, LOW + 0.4, 1.35, 1.75, 2.1, CLARET, RED, { frame: CLARET, bar: CHALK, bars: [1, 1], rise: 0.45, sill: 0.2, trim: 0.5, fw: 0.05, depth: 0 });
    f.quad(SKY, [x - 0.45, 14.45, 3.45], [x + 0.45, 14.45, 3.45], [x + 0.45, 14.85, 4.6], [x - 0.45, 14.85, 4.6], [0, 1, -0.3]);
  }
}

/** Vallgatan 40: round arches at the street, three floors of small-paned windows between fluted pilasters, a low gable. */
function vallgatan(p, f, g) {
  const F = front(f, VALL), G = front(g, VALL), P = along(VALL), L = VALL.len, m = L / 2, Y = STREET, low = (t) => p.ground(...at(VALL, t, 0.4));
  for (const [t, w] of ARCHES) {
    if (w === 1.45 || w === 1.5) { F.door(t, 3 + Y, w, { ...PANE, glass: LEAF, bar: CLARET, frame: CLARET, door: true, panes: true, arch: true, bars: [1, 1], depth: 0.45 }); continue; }
    const y = low(t) + 0.55; F.window(t, y, w, 3 + Y - y, { ...PANE, arch: true, depth: 0.45, shop: true });
  }
  let s = 0; for (const [t, w] of [...ARCHES, [L + 0.5, 1]]) { const e = t - w / 2 - 0.04; if (e > s) F.block((s + e) / 2, e - s, -1, low((s + e) / 2) + 0.5, 0.06, FOOT); s = t + w / 2 + 0.04; }
  for (const [t, w] of [ARCHES[0], ARCHES[3]]) F.block(t, w + 0.08, -1, low(t) + 0.5, 0.06, FOOT);
  for (const [y0, y1, d] of [[3.5, 3.6, 0.05], [3.88, 4, 0.12], [4, 4.12, 0.22]]) F.block(m, L, y0 + Y, y1 + Y, d, CHALK);
  for (const t of [2.8, 8.25]) globe(p, VALL, t, 2.75 + Y);
  for (const y of [4.35, 7.35, 10.4]) for (const t of FIVE) {
    F.window(t, y + Y, 1.08, 1.68, { frame: CLARET, bar: CLARET, fw: 0.06, out: 0.02, depth: 0.12, bars: [1, 0], thick: 0.05, lit: 0.4 });
    F.block(t, 1.08, y + Y + 1.08, y + Y + 1.17, -0.06, CLARET); for (const u of [-0.27, 0.27]) G.block(t + u, 0.44, y + Y + 0.52, y + Y + 0.55, -0.07, CLARET);
  }
  for (let i = 0; i < 4; i++) {
    const t = (FIVE[i] + FIVE[i + 1]) / 2, top = 12.15 + Y;
    F.block(t, 0.72, 4.12 + Y, top, 0.1, CHALK); for (const u of [-0.21, -0.07, 0.07, 0.21]) field(g, P, LINE, t + u - 0.025, t + u + 0.025, 4.4 + Y, top - 0.35, 0.106);
    F.block(t, 0.78, top - 0.2, top, 0.16, CHALK); for (const u of [-0.36, 0.36]) { G.block(t + u, 0.24, top - 0.3, top - 0.06, 0.2, CHALK); G.block(t + u, 0.1, top - 0.23, top - 0.13, 0.215, LINE); } // the scrolls
  }
  for (const [y0, y1, d] of [[12.3, 12.42, 0.1], [12.85, 13.02, 0.25], [13.02, 13.2, 0.4]]) F.block(m, L, y0 + Y, y1 + Y, d, CHALK);
  // The gable, over the three middle axes, before a roof that slopes up from the street.
  const a = 1.35, b = L - 1.35, base = EAVE, foot = EAVE + 0.25, run = -5;
  f.tri(WHITE, P(a - 0.35, base, 0.04), P(b + 0.35, base, 0.04), P(m, APEX - 0.12, 0.04), P.n);
  for (const [t, k] of [[a, -1], [b, 1]]) {
    const e = t + k * 0.35;
    f.quad(CHALK, P(e, base - 0.02, 0.4), P(m, APEX - 0.22, 0.4), P(m, APEX, 0.4), P(e, base + 0.2, 0.4), P.n); f.quad(CHALK, P(e, base - 0.02, 0.04), P(m, APEX - 0.22, 0.04), P(m, APEX - 0.22, 0.4), P(e, base - 0.02, 0.4), DOWN);
    f.quad(RED, P(e, base + 0.2, 0.45), P(m, APEX, 0.45), P(m, APEX, -4.6), P(e, foot, -0.4), UP); f.quad(SEAM, P(e, base + 0.1, 0.45), P(m, APEX - 0.1, 0.45), P(m, APEX + 0.02, 0.45), P(e, base + 0.22, 0.45), P.n);
  }
  F.window(m, base + 0.28, 1.05, 0.52, { frame: CLARET, bar: CLARET, arch: true, bars: [1, 0], fw: 0.06, out: 0.03, depth: 0, proud: 0.04 });
  for (const [t0, t1, d] of [[0, a, 0.45], [a, b, 0], [b, L, 0.45]]) { // the eaves stop at the gable
    const y = EAVE + ((0.45 - d) * (APEX - EAVE)) / (0.45 - run); f.quad(RED, P(t0, y, d), P(t1, y, d), P(t1, APEX, run), P(t0, APEX, run), [0, 1, 0.3]); if (d) ledge(f, P, SEAM, t0, t1, EAVE - 0.04, EAVE + 0.06, 0.47, 0.38);
  }
  for (const t of [0, L]) f.quad(WHITE, P(t, EAVE, 0), P(t, EAVE + 0.15, 0), P(t, APEX, run), P(t, EAVE, run), P.u.map((v) => (t ? v : -v)));
  f.quad(WHITE, P(0, EAVE, run), P(L, EAVE, run), P(L, APEX, run), P(0, APEX, run), P.n.map((v) => -v));
  for (const t of [0.12, L - 0.12]) f.drain(VALL, t, low(t), EAVE - 0.45, { out: 0.1, hex: PIPE });
}

/** What the houses got on top: red sheet from the street's ridge to Vallgatan, one long roof light, a higher block over the lifts in the east. */
function newFloors(p, f, drop) {
  const E = 29.6, S = 22.4, e = 0.9; // the high roof's east and south sides; how far in the beige house's red front ends
  const high = (r, y0, y1, ...lids) => { f.walls(r, y0, y1, RED); for (const [x0, x1, z0, z1] of lids) f.quad(RED, [x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1], UP); f.walls(p.grow(r, 0.08), y1 - 0.16, y1 + 0.02, SEAM); };
  // Behind the red front: up to a ridge, and down again towards the yard in the east.
  f.quad(RED, [PARTY, MANSARD, e], [EAST, MANSARD, e], [EAST, 15.7, 9.4], [PARTY, 15.7, 9.4], [0, 1, 0]);
  f.quad(RED, [E, 15.7, 9.4], [36, 15.7, 9.4], [36, 14.6, 13], [E, 14.6, 13], [0, 1, 0.3]); f.walls([[E - 0.5, 9.4], [36, 9.4], [36, 13], [E - 0.5, 13]], -drop, 14.6, YARD);
  f.quad(RED, [43.6, CORNICE, 10], [EAST, CORNICE, 10], [EAST, 15.7, 9.4], [43.6, 15.7, 9.4], [0, 0, 1]);
  for (const [x, s] of [[PARTY, -1], [EAST, 1]]) f.quad(RED, [x, CORNICE, 0.05], [x, MANSARD, e], [x, 15.7, 9.4], [x, CORNICE, 10], [s, 0, 0]);
  const LIFTS = [[35, 5.6], [43.7, 5.6], [43.7, 17.3], [35, 17.3]];
  high(LIFTS, 11, HIGH + 0.5, [35, 43.7, 5.6, 17.3]); f.walls(LIFTS, -drop, 11, YARD);
  high([[1.3, 6.3], [E, 6.3], [E, S], [4.7, S], [4.7, 16.1], [1.3, 16.1]], 11, HIGH, [1.3, E, 6.3, 16.1], [4.7, E, 16.1, S]);
  f.walls([[26, 9.9], [E, 9.9], [E, 17.6], [26, 17.6]], -drop, 11, YARD); // the old yard, built over
  // The lower rim behind it, with roof lights.
  for (const [y, ring] of [[LOW, HOUSES.white.map(([x, z]) => [x, Math.max(z, 6)])], [CORNICE, [[PARTY, 17.6], [V1, 17.6], [V1, BACK], [PARTY, BACK]]]]) { f.walls(ring, y, 13.6, RED); f.slope(p.grow(ring, 0.1), p.grow(ring, -0.6), 13.6, 13.8, RED); }
  for (const [x0, x1, z0, z1] of [[0.6, 4.7, 6.3, 16], [4.7, PARTY + 0.6, S - 0.1, 23.94], [PARTY - 0.6, V1 - 0.6, S - 0.1, BACK - 0.6], [E - 0.1, V1 - 0.6, 18.2, S]]) f.quad(RED, [x0, 13.79, z0], [x1, 13.79, z0], [x1, 13.79, z1], [x0, 13.79, z1], UP);
  for (const x of [7.5, 10.8, 14.1, 17.4]) p.box(1.1, 0.25, 0.7, CHALK, x, 13.9, 23.3);
  p.box(7, 0.5, 4.4, SEAM, 18.4, HIGH + 0.25, 12.8); p.box(6.5, 0.06, 3.9, SKY, 18.4, HIGH + 0.52, 12.8);
  for (const [x, z] of [[4.5, 9.5], [6.5, 17.8], [27, 19.5]]) p.box(1.2, 0.7, 1.2, x > 20 ? SEAM : CHALK, x, HIGH + 0.35, z);
}

/** Behind Vallgatan's roof: slanting glass, then a terrace with tables and plants. */
function terrace(p, f) {
  const Z = 44.18, FLOOR = 11.6, A = V0 + 0.35, B = V1 - 0.35;
  f.quad(SKY, [A, APEX, Z], [B, APEX, Z], [B, FLOOR + 0.6, Z - 3.2], [A, FLOOR + 0.6, Z - 3.2], [0, 1, -1]); f.quad(CLARET, [A, FLOOR, Z - 3.2], [B, FLOOR, Z - 3.2], [B, FLOOR + 0.62, Z - 3.2], [A, FLOOR + 0.62, Z - 3.2], [0, 0, -1]);
  for (let i = 1; i < 6; i++) { const x = A + ((B - A) * i) / 6; f.quad(CLARET, [x - 0.04, APEX + 0.03, Z], [x + 0.04, APEX + 0.03, Z], [x + 0.04, FLOOR + 0.63, Z - 3.2], [x - 0.04, FLOOR + 0.63, Z - 3.2], [0, 1, -1]); }
  f.quad(DECK, [V0, FLOOR, BACK], [V1, FLOOR, BACK], [V1, FLOOR, Z], [V0, FLOOR, Z], UP);
  for (const [x, s] of [[A, 1], [B, -1]]) { f.quad(WHITE, [x, FLOOR, BACK], [x, FLOOR, Z], [x, EAVE, Z], [x, EAVE, BACK], [s, 0, 0]); f.tri(WHITE, [x, APEX, Z], [x, FLOOR + 0.6, Z - 3.2], [x, FLOOR + 0.6, Z], [-s, 0, 0]); } // the inner side of the walls
  for (const x of [V0 + 0.17, V1 - 0.17]) p.box(0.44, 0.1, Z - BACK, SEAM, x, EAVE + 0.05, (Z + BACK) / 2);
  for (const [x, z, k] of [[21.2, 28.5, 0], [21.3, 32.5, 1], [21.2, 37.2, 2], [29.4, 29.5, 1], [29.3, 35, 0]]) { p.box(1.1, 0.5, 1.1, BOX, x, FLOOR + 0.25, z); if (f.fine) shrub(f, [x, FLOOR + 0.4, z], 1.5, 0.6, k, 60 + x + z); }
  for (const [x, z] of [[25, 28], [25, 31], [25.4, 34.5], [25, 38]]) { p.box(1.5, 0.06, 0.8, BOX, x, FLOOR + 0.72, z); p.box(0.1, 0.7, 0.1, IRON, x, FLOOR + 0.35, z); }
}
