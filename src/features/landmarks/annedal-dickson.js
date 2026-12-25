// The ten houses of the Dickson foundation in Annedal, 1875 to 1878, on Carl Grimbergsgatan: two floors and an attic of red brick with strips,
// toothed courses and gable edges of yellow brick, three arched windows in each gable, dark tiles on six and orange tiles on the four in the south.
// Read off a colour photo of 2011 (docs/reference/annedal-crossing.md): the fronts of two of them. Off the city's base map and aerial (CC0): height of the
// eaves, colour of the tiles, chimneys, the small roofs over six entrances and the side of a seventh.
// Guesses: that all ten are alike, the sides to the yard, and the doors of the houses at -357, -388 and -414.
import { paint } from '../../core/landmark-kit.js';
import { at } from './facade.js';
import { edge } from './linne-row.js';
import { arch, base, field, on, rake, rakeTeeth, teeth } from './two-bricks.js';

const brick = (h) => paint(h, 'brick'), flat = (h) => paint(h, 0);
const RED = brick('#a27268'), YELLOW = brick('#cbb48f'), ARCH = brick('#9c6655'), CHIMNEY = brick('#4a4544'), FOOT = paint('#7f7a74', 'granite');
const BROWN = paint('#7d6358', 'tile'), CLAY = paint('#c9774f', 'tile'), VERGE = flat('#2f3033'), SASH = flat('#3f3c3b'), SILL = flat('#8f8a84'), DOOR = paint('#4b3a30', 'wood'), HOOD = flat('#3a3b3d'), SKY = flat('#39424b');
const TILES = 0.16; // how far the tiles lie above the line of the roof
const UP = [0, 1, 0], SEA = 2; // y is the game's own height: metres above the sea, less 2

// Middle and way of the long side (degrees), as in the outlines on our map; eaves above the sea, tiles, and the long side with the door (1 = +z, -1 = -z).
// Last, where not 20.3 m with two chimneys: length and chimneys along the ridge.
const DEEP = 12, HOUSES = [
  [-330.8, 1617.1, -30.2, 29.3, BROWN, 1], [-348.6, 1637.2, 59.5, 28.8, BROWN, 1, 30.3, [-10.8, -4, 3.6, 10.4]],
  [-357.3, 1661.5, -31, 28.7, BROWN, -1], [-369, 1681.7, -31, 28.1, BROWN, 1],
  [-382.8, 1696.3, 60, 28.2, BROWN, 1], [-388.1, 1715.8, -31, 28, BROWN, -1],
  [-400.5, 1735, -31, 28.2, CLAY, 1], [-414, 1750.1, 60.3, 28.6, CLAY, 1],
  [-419.6, 1770, -31, 28.4, CLAY, -1], [-399.1, 1782.3, -30.7, 29.2, CLAY, -1],
];

export default HOUSES.map(([x, z, heading, eave, tiles, side, len = 20.3, chimneys = [-len * 0.19, len * 0.19]]) => ({
  name: `Annedal, Dickson house at ${Math.round(x)}, ${Math.round(z)}`, at: [x, z], origin: [x, z], heading, sea: SEA, gates: false, fine: true,
  build: (p, f) => house(p, f, { len, eave: eave - SEA, tiles, side, chimneys }),
}));

function house(p, f, { len, eave, tiles, side, chimneys }) {
  const g = f.fine ?? f, X = len / 2, Z = DEEP / 2, ring = [[-X, Z], [X, Z], [X, -Z], [-X, -Z]], foot = eave - 8.3, low = Math.min(...ring.map((v) => p.ground(...v))) - 0.8, top = eave + Z * 0.67;
  const F1 = eave - 6.75, F2 = eave - 3.25; // sills
  const E = ring.map((a, i) => edge(a, ring[(i + 1) % 4]));
  const window = (e, t, y, w = 1.2, h = 1.75) => {
    if (y < p.ground(...at(e, t, 0.4)) + 0.3) return;
    f.window(...at(e, t), ...e.n, y, w, h, { frame: ARCH, bar: SASH, fw: 0.05, out: 0.015, bars: [1, 1], arch: 0.16, lit: 0.45, depth: 0.16 });
    arch(g, e, t, y + h - 0.16, w + 0.1, 0.18, 0.24, ARCH, 0.02); g.block(...at(e, t), ...e.n, w + 0.2, y - 0.14, y - 0.02, 0.1, SILL);
  };
  E.forEach((e, i) => {
    const long = i % 2 === 0, here = long && (i === 0 ? 1 : -1) === side, P = on(e), N = [e.n[0], 0, e.n[1]];
    base(f, e, FOOT, low, foot, 0.06); f.quad(FOOT, P(0, foot, 0), P(e.len, foot, 0), P(e.len, foot, 0.06), P(0, foot, 0.06), UP);
    field(f, e, RED, 0, e.len, foot, eave);
    const strip = (t, w, y1 = eave - 0.5) => f.block(...at(e, t), ...e.n, w, foot, y1, 0.05, YELLOW);
    for (const t of [0.43, e.len - 0.43]) strip(t, 0.86);
    if (long) {
      const bays = Math.round(e.len / 5.05), s = (e.len - 0.86) / bays, d = X;
      for (let k = 1; k < bays; k++) if (!here || Math.abs(0.43 + s * k - d) > 1.3) strip(0.43 + s * k, 0.6);
      for (let k = 0; k < bays; k++) for (const u of [-1.05, 1.05]) { const t = 0.43 + s * (k + 0.5) + u; window(e, t, F2); if (!here || Math.abs(t - d) > 1.5) window(e, t, F1); }
      // The frieze under the eaves: a course, teeth, and a broader course on them.
      f.block(...at(e, e.len / 2), ...e.n, e.len, eave - 0.36, eave, 0.12, YELLOW); f.block(...at(e, e.len / 2), ...e.n, e.len, eave - 0.66, eave - 0.52, 0.06, YELLOW); teeth(g, e, YELLOW, 0, e.len, eave - 0.52, eave - 0.36, 0.1);
      if (here) entrance(p, f, e, d);
    } else {
      f.tri(RED, P(0, eave), P(e.len, eave), P(e.len / 2, top), N);
      strip(e.len / 2, 0.56);
      for (const u of [-1, 1]) for (const v of [1.4, 4.05]) for (const y of [F1, F2]) window(e, e.len / 2 + u * v, y, 1.3);
      f.block(...at(e, e.len / 2), ...e.n, e.len, eave - 0.1, eave + 0.02, 0.08, YELLOW); teeth(g, e, YELLOW, 0.8, e.len - 0.8, eave - 0.26, eave - 0.1, 0.07); f.block(...at(e, e.len / 2), ...e.n, e.len, eave - 0.4, eave - 0.26, 0.05, YELLOW);
      rake(f, e, e.len / 2, e.len / 2, eave, top, 1.05, YELLOW, 0.04); rake(f, e, e.len / 2, e.len / 2, eave, top, 0.62, YELLOW, 0.1); rakeTeeth(g, e, e.len / 2, e.len / 2, eave, top, 0.62, YELLOW, 0.08);
      for (const [u, y, h] of [[-1.28, eave + 0.2, 1.35], [0, eave + 0.2, 2.05], [1.28, eave + 0.2, 1.35]]) {
        f.window(...at(e, e.len / 2 + u), ...e.n, y, 0.74, h, { frame: ARCH, bar: SASH, fw: 0.05, out: 0.03, bars: [1, 1], arch: true, lit: 0.3, depth: 0.14 }); arch(g, e, e.len / 2 + u, y + h - 0.37, 0.84, 0.42, 0.16, ARCH, 0.03);
      }
    }
  });
  roof(f, X, Z, eave, top, tiles);
  for (const x of chimneys) { f.chimney(x, 0, top - 0.7, top + 1.25, 1.15, 0.75, CHIMNEY); f.block(x, 0.38, 0, 1, 1.35, top + 0.5, top + 0.6, 0.05, CHIMNEY); }
  for (const x of [-X * 0.55, X * 0.02, X * 0.6]) for (const s of [-1, 1]) { const k = 0.42, y = (q) => top - (top - eave) * q + TILES + 0.04, q = (u, v) => [x + u, y(k + v), s * Z * (k + v)]; g.quad(SKY, q(-0.35, -0.07), q(0.35, -0.07), q(0.35, 0.07), q(-0.35, 0.07), UP); }
}

/** Two slopes that stand out on all sides, with dark verges and undersides. */
function roof(f, X, Z, eave, top, tiles) {
  const over = 0.42, slope = (top - eave) / Z, y0 = eave - over * slope, x = X + 0.36, z = Z + over, T = TILES;
  for (const s of [-1, 1]) {
    const lip = (u, k = 0) => [u, y0 + k, s * z], ridge = (u, k = 0) => [u, top + k, 0];
    f.quad(tiles, lip(-x, T), lip(x, T), ridge(x, T), ridge(-x, T), UP); f.quad(VERGE, lip(-x), lip(x), ridge(x), ridge(-x), [0, -1, 0]);
    f.quad(VERGE, lip(-x), lip(x), lip(x, T), lip(-x, T), [0, 0, s]); f.quad(VERGE, [-x, y0 + T - 0.1, s * (z + 0.12)], [x, y0 + T - 0.1, s * (z + 0.12)], [x, y0 + T, s * (z + 0.12)], [-x, y0 + T, s * (z + 0.12)], [0, 0, s]); // gutter
    f.quad(VERGE, [-x, y0 + T, s * z], [x, y0 + T, s * z], [x, y0 + T, s * (z + 0.12)], [-x, y0 + T, s * (z + 0.12)], UP);
    for (const e of [-1, 1]) f.quad(VERGE, lip(e * x, -0.06), lip(e * x, T + 0.03), ridge(e * x, T + 0.03), ridge(e * x, -0.06), [e, 0, 0]);
  }
}

/** A double door under a small roof on two brackets. */
function entrance(p, f, e, t) {
  const [x, z] = at(e, t), y = p.ground(...at(e, t, 0.7)) + 0.3, P = on(e);
  f.window(x, z, ...e.n, y, 1.5, 2.55, { frame: ARCH, glass: DOOR, bar: DOOR, fw: 0.08, out: 0.04, bars: [1, 1], arch: 0.2, door: true, panes: true, depth: 0.2 });
  arch(f.fine ?? f, e, t, y + 2.35, 1.66, 0.24, 0.26, ARCH, 0.03);
  p.steps(x, z, ...e.n, 2, y, 1.1);
  const a = y + 3.35, b = y + 3, h = 1.7;
  f.quad(HOOD, P(t - h, a, 0.02), P(t + h, a, 0.02), P(t + h, b, 1.35), P(t - h, b, 1.35), UP); f.quad(HOOD, P(t - h, a - 0.12, 0.02), P(t + h, a - 0.12, 0.02), P(t + h, b - 0.12, 1.35), P(t - h, b - 0.12, 1.35), [0, -1, 0]);
  f.quad(HOOD, P(t - h, b - 0.12, 1.35), P(t + h, b - 0.12, 1.35), P(t + h, b, 1.35), P(t - h, b, 1.35), [e.n[0], 0, e.n[1]]);
  for (const s of [-1, 1]) f.quad(HOOD, P(t + s * h, a - 0.12, 0.02), P(t + s * h, b - 0.12, 1.35), P(t + s * h, b, 1.35), P(t + s * h, a, 0.02), [e.n[1] * s, 0, -e.n[0] * s]);
}
