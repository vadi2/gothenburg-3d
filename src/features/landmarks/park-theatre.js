// The theatre on the hill of the amusement park, built as a planetarium in 1944: a big dome in dark green and white stripes, and round it a foyer of 2010
// with three small domes in lighter green and white on rings of arched glass, a curved white colonnade and a green canopy with a scalloped edge.
// The outline and the big dome's circle are the map's; each small dome has its own bulge there. The front is read off two photographs, one from the lawn
// and one from the path in the south (looked at only); heights are scaled in them from where the camera stood. The sign has only the plain word.
// Guesses: the whole back with the stage house, the wall between the stage and the northern dome, how deep the canopy is, what grows on the south wing.
// Local frame: x to the east, z to the south, origin under the big dome, y = 0 on the foyer's floor, which is level with the ground at the doors.
import { C, paint } from '../../core/landmark-kit.js';
import { hash01 } from '../../core/geo.js';
import { onto } from './corner-turrets.js';
import { LIT, ROOM, UNLIT, edges } from './facade.js';
import { at } from './school-jarntorget.js';

const WHITE = paint('#e6e5df', 0), WALL = paint('#e0ded6', 'ochre'), PANEL = paint('#d3d0c6', 'ochre'), BOARD = paint('#dcdad1', 0), JOINT = paint('#b5b3aa', 0), FOOT = paint('#cfccc2', 'ochre'), BASE = paint('#a5a096', 'granite'), FLAT = paint('#9a9c99', 'roofing');
const GREEN = paint('#549a6f', 0), DARK = paint('#1c5140', 0), SHEET = paint('#dcdfdc', 0), SEAMS = ['#b4b9b5', '#417c58', '#143c2f'].map((h) => paint(h, 0)), GUTTER = paint('#2c6a50', 0), BROWN = paint('#6d5433', 0), GOLD = paint('#c39431', 0), PINK = paint('#c4476d', 0);
const CEILING = paint('#8f8676', 0), METAL = paint('#d6d8d5', 0), IRON = paint('#2a4a3d', 0), SIGN = paint('#f0eee4', 'pane'), BULB = paint('#ffe9bd', 42), GLOBE = paint('#fff4dc', 42), PAVE = paint('#77736d', 'paving'), LEAF = ['#3f6a2c', '#4f7c36', '#345a26'].map((h) => paint(h, 0));
const BUSH = ['#37562a', '#44672f', '#2d4a24', '#52753a'].map((h) => paint(h, 0)), BLOOM = ['#aeb4d6', '#c9b3cf', '#dcc6cf', '#93a3cf'].map((h) => paint(h, 0));

const EAVE = 3.35, STAGE_TOP = 7.4; // top of the foyer's walls and of the stage house, above the floor
const BIG = { x: 0, z: 0, r: 8.85, sides: 24, foot: 5, rise: 7.25, rows: 10, green: DARK };
const SMALL = [
  { x: 21, z: 1, r: 4, sides: 12, rise: 3.35, turn: 0.13, green: GREEN }, // by the doors
  { x: 15.4, z: -8.9, r: 3.35, sides: 12, rise: 2.95, turn: 0.05, green: GREEN },
  { x: 1.2, z: -16.6, r: 4.8, sides: 18, rise: 3.9, turn: 0.1, green: GREEN }, // the northern one
];
const BODY = [[-3.3, -15.4], [6.1, -16.9], [11, -15], [14.1, -12], [17.7, -6.7], [19.1, -2.7], [23.3, 4.2], [24, 7.5], [23, 10.1], [19.4, 14.8], [15.9, 21.3], [14.3, 20.5], [10.4, 29.5], [-0.8, 25], [-0.5, 24], [-15.6, 16.8], [-10.9, 6.9], [-12.4, 1.2], [-11.6, -3.1], [-9.8, -7.8], [-6.1, -10.9], [-7, -13.7]];
const [COLONNADE, DOORS, WING, BACK] = [[1, 2], [4], [6, 7, 8, 9], [10, 11, 12, 13, 14, 15]]; // sides of the outline
const STAGE = [[-15.5, 16.8], [-0.5, 23.95], [-0.8, 24.95], [10.35, 29.4], [14.25, 20.45], [15.8, 21.2], [18.5, 16.2], [-11.4, 8]];

export default [{ name: 'Park theatre', at: [1413, 1191], origin: [1408, 1187], heading: 0, door: [21.4, -3.4], hall: true, build: theatre }];

const circle = ({ x, z, r, sides, turn = 0 }, out = 0) => Array.from({ length: sides }, (_, i) => { const a = turn + (i / sides) * Math.PI * 2; return [x + Math.cos(a) * (r + out), z + Math.sin(a) * (r + out)]; });
const inside = (ring, x, z) => { let hit = false; ring.forEach(([ax, az], i) => { const [bx, bz] = ring[(i + 1) % ring.length]; if (az > z !== bz > z && x < ((bx - ax) * (z - az)) / (bz - az) + ax) hit = !hit; }); return hit; };

/** Dome of flat sheets in stripes: one stripe to each side of its ring, two sheets wide where `halves`, with thin raised seams. */
function dome(p, f, d, foot, halves) {
  const { x, z, r, sides, turn = 0, rise, rows = 7, green } = d, over = 0.07, n = halves ? 2 : 1, R = r + over;
  const P = (a, t, out = 0) => { const q = t * Math.PI * 0.5, c = Math.cos(q) * (R + out); return [x + Math.cos(a) * c, foot + Math.sin(q) * (rise + out), z + Math.sin(a) * c]; };
  const step = (Math.PI * 2) / sides / n, END = 0.95; // the crown covers the rest
  const seam = (a, b, wide, t0, t1, hue) => { // one strip, along a meridian or a parallel
    const m = P((a + b) / 2, wide ? (t0 + t1) / 2 : t0), out = [m[0] - x, m[1] - foot, m[2] - z];
    if (wide) f.quad(hue, P(a - wide * 0.0055, t0, 0.025), P(a + wide * 0.0055, t0, 0.025), P(a + wide * 0.0055, t1, 0.025), P(a - wide * 0.0055, t1, 0.025), out);
    else f.quad(hue, P(a, t0 - 0.0022, 0.02), P(b, t0 - 0.0022, 0.02), P(b, t0 + 0.0022, 0.02), P(a, t0 + 0.0022, 0.02), out);
  };
  for (let i = 0; i < sides * n; i++) {
    const a = turn + i * step, b = a + step, hex = Math.floor(i / n) % 2 ? SHEET : green, hue = SEAMS[hex === SHEET ? 0 : hex === GREEN ? 1 : 2];
    for (let k = 0; k < rows; k++) {
      const t0 = (k / rows) * END, t1 = ((k + 1) / rows) * END, m = P((a + b) / 2, (t0 + t1) / 2);
      f.quad(hex, P(a, t0), P(b, t0), P(b, t1), P(a, t1), [m[0] - x, m[1] - foot, m[2] - z]);
      seam(a, a, k < rows - 2 ? 1 : 0.6, t0, t1, hue);
    }
    for (const t of [0.2, 0.42, 0.64]) seam(a, b, 0, t, 0, hue);
  }
  // Gold crown with a ring of points.
  const c = halves ? 0.5 : 0.95, y = foot + Math.sin(END * Math.PI * 0.5) * rise - 0.06, m = 10;
  p.lathe([[c * 1.12, 0], [c * 1.12, 0.09], [c, 0.12], [c, 0.24], [0.02, 0.3]], 16, GOLD, x, y, z);
  for (let i = 0; i < m; i++) {
    const a = (i / m) * Math.PI * 2, w = (Math.PI / m) * 0.86, q = (u, o, v) => [x + Math.cos(u) * (c + o), y + v, z + Math.sin(u) * (c + o)], T = [q(a - w, 0.02, 0.12), q(a + w, 0.02, 0.12), q(a, 0.12, halves ? 0.46 : 0.62)];
    for (const s of [1, -1]) f.tri(GOLD, ...T, [Math.cos(a) * s, 0, Math.sin(a) * s]);
  }
  return y + 0.25;
}

function theatre(p, f, drop) {
  const domes = SMALL.map((d) => ({ ...d, ring: circle(d) })), walls = edges(BODY);
  const covered = (x, z, own) => (own && inside(BODY, x, z)) || domes.some((d) => d.ring !== own && inside(d.ring, x, z));
  const ground = (e, t, d = 0.3) => { const [x, z] = at(e, t); return p.ground(x + e.n[0] * d, z + e.n[1] * d); };

  // The low house: walls, flat roof, a stone foot where the hill falls away from it.
  f.walls(BODY, -drop, EAVE, WALL); p.prism(p.grow(BODY, -0.05), EAVE - 0.3, EAVE - 0.02, WALL, FLAT);
  walls.forEach((e, i) => {
    const P = onto(...at(e, e.len / 2), e.n), N = [e.n[0], 0, e.n[1]], h = e.len / 2;
    if (BACK.includes(i)) return;
    f.block(...at(e, h), ...e.n, e.len, EAVE - 0.42, EAVE - 0.3, 0.12, WHITE); f.block(...at(e, h), ...e.n, e.len + 0.1, EAVE - 0.06, EAVE + 0.08, 0.2, WHITE); f.back(...at(e, h), ...e.n, e.len, EAVE - 0.1, EAVE + 0.08, WHITE);
    if (COLONNADE.includes(i)) return colonnade(e);
    if (DOORS.includes(i)) return doors(e);
    if (WING.includes(i)) {
      // Upright boards, a wide window next to the dome and a small one further on.
      f.quad(BOARD, P(-h, -drop, 0.03), P(h, -drop, 0.03), P(h, EAVE - 0.42, 0.03), P(-h, EAVE - 0.42, 0.03), N);
      for (let t = 0.12; t < e.len; t += 0.24) { const u = t - h, g = ground(e, t) - 0.3; if (g < EAVE - 0.6) f.quad(JOINT, P(u - 0.012, g, 0.036), P(u + 0.012, g, 0.036), P(u + 0.012, EAVE - 0.42, 0.036), P(u - 0.012, EAVE - 0.42, 0.036), N); }
      const g = ground(e, h) + 0.45;
      if (i === 6) f.window(...at(e, e.len * 0.62), ...e.n, g, 1.9, 2.75 - g, { glass: LIT, frame: WHITE, bar: BROWN, bars: [0, 1], fw: 0.14, out: 0.07, depth: 0.09, proud: 0.03 });
      if (i === 8) f.window(...at(e, h), ...e.n, Math.max(g, 1.5), 1.1, 1, { glass: UNLIT, frame: WHITE, bars: [1, 0], fw: 0.09, out: 0.05, depth: 0.07, proud: 0.03 });
      creeper(f, e, i === 6 ? 0 : 0.2, i === 6 ? 1.3 : e.len, ground, i === 6 ? 330 : i === 7 ? 170 : 40, i);
      return;
    }
    // The blind side towards the trees: pale panels between flat posts.
    const n = Math.max(1, Math.round(e.len / 2.2));
    for (let k = 0; k <= n; k++) { const t = (e.len * k) / n; if (!covered(...at(e, t))) f.block(...at(e, t), ...e.n, 0.26, -drop, EAVE - 0.42, 0.09, WHITE); }
    for (let k = 0; k < n; k++) { const t = (e.len * (k + 0.5)) / n, w = e.len / n - 0.7, g = ground(e, t) + 0.4; if (g < EAVE - 1) f.block(...at(e, t), ...e.n, w, g, EAVE - 0.65, 0.03, PANEL); }
  });

  // Stage house.
  p.prism(STAGE, 1, STAGE_TOP, WALL, FLAT); f.band(STAGE, STAGE_TOP - 0.12, STAGE_TOP + 0.12, 0.14, GUTTER); f.band(STAGE, STAGE_TOP - 0.55, STAGE_TOP - 0.42, 0.06, WHITE);

  // The big dome on its drum.
  const drum = circle(BIG); f.walls(drum, EAVE - 0.1, BIG.foot, WHITE); f.band(drum, BIG.foot - 0.3, BIG.foot - 0.02, 0.14, WHITE);
  const tip = dome(p, f, BIG, BIG.foot, false);
  p.limb([0, tip, 0], [0, tip + 3.3, 0], 0.06, 0.035, METAL, 6); p.ball(0.09, GOLD, 0, tip + 3.35, 0);
  { const q = (u, v, w) => [0.05 + u * 0.75 + w * 0.1, tip + v, 0.05 - u * 0.62 + w * 0.12]; for (const s of [1, -1]) for (let k = 0; k < 4; k++) { const y0 = 0.75 + k * 0.6, b = (y) => 0.18 + ((y - 0.75) / 2.4) * 0.22, w = (y) => Math.sin(y * 3.1) * 0.7; f.quad(PINK, q(0, y0, 0), q(b(y0), y0 - 0.1, w(y0)), q(b(y0 + 0.6), y0 + 0.5, w(y0 + 0.6)), q(0, y0 + 0.6, 0), [0.62 * s, 0, 0.75 * s]); } } // a long pennant that hangs down the pole

  // The small domes on their rings of arched glass.
  domes.forEach((d, k) => {
    const ring = d.ring, SILL = 0.42;
    f.walls(ring, -drop, EAVE, WHITE); f.band(ring, SILL - 0.14, SILL, 0.07, WHITE);
    f.band(ring, EAVE - 0.2, EAVE - 0.12, 0.09, WHITE); f.band(ring, EAVE - 0.12, EAVE + 0.16, 0.19, GUTTER);
    edges(ring).forEach((e, i) => {
      const mid = at(e, e.len / 2), [vx, vz] = e.a;
      if (!covered(vx, vz, ring)) { f.block(vx, vz, (vx - d.x) / d.r, (vz - d.z) / d.r, 0.2, SILL, EAVE - 0.2, 0.09, WHITE); f.block(vx, vz, (vx - d.x) / d.r, (vz - d.z) / d.r, 0.26, 2.05, 2.24, 0.14, WHITE); }
      if (covered(...mid, ring)) return;
      f.block(...mid, ...e.n, e.len, -drop, SILL - 0.14, 0.05, FOOT); f.block(...mid, ...e.n, e.len, -drop, ground(e, e.len / 2) + 0.35, 0.1, BASE);
      const w = e.len - 0.34, h = 2.92 - SILL, g = ground(e, e.len / 2);
      if (g > SILL) return; // never on the three bulges, but the ground may change
      f.window(...mid, ...e.n, SILL, w, h, { glass: (i + k) % 3 ? ROOM : LIT, frame: WHITE, bar: BROWN, bars: [0, 0], arch: true, fw: 0.1, out: 0.07, depth: 0.12 });
      const P = onto(...mid, e.n), N = [e.n[0], 0, e.n[1]], hw = w / 2, spring = SILL + h - hw, b = (u0, u1, v0, v1) => f.quad(BROWN, P(u0, v0, -0.08), P(u1, v0, -0.08), P(u1, v1, -0.08), P(u0, v1, -0.08), N);
      b(-hw, 0.055 - hw, SILL, spring); b(hw - 0.055, hw, SILL, spring); b(-hw, hw, SILL, SILL + 0.07); b(-hw, hw, spring - 0.04, spring + 0.04); b(-hw, hw, SILL + 0.52, SILL + 0.58);
      for (let j = 0; j < 8; j++) { const q = (n, r) => { const a = (n / 8) * Math.PI; return P(Math.cos(a) * r, spring + Math.sin(a) * r, -0.08); }; f.quad(BROWN, q(j, hw - 0.05), q(j + 1, hw - 0.05), q(j + 1, hw), q(j, hw), N); }
    });
    const y = dome(p, f, d, EAVE + 0.14, true);
    p.limb([d.x, y, d.z], [d.x, y + 1.5, d.z], 0.025, 0.018, METAL, 5);
    const F = [[0, 1.45], [0.42, 1.36], [0.3, 1.2], [0.42, 1.06], [0, 1.02]].map(([u, v]) => [d.x + u * 0.8, y + v, d.z - u * 0.6]);
    for (const s of [1, -1]) { f.tri(GOLD, F[0], F[1], F[2], [0.6 * s, 0, 0.8 * s]); f.tri(GOLD, F[0], F[2], F[4], [0.6 * s, 0, 0.8 * s]); f.tri(GOLD, F[2], F[3], F[4], [0.6 * s, 0, 0.8 * s]); }
  });

  canopy(p, f); sign(p, f);
  // Shrubs and hydrangeas along the foot; ivy on the northern ring, where the park's path runs too close for a bed.
  [[[25.4, 0.4], [25.2, 2.8], [24.2, 4.3]], [[19.4, -9], [18.7, -11.1], [17.2, -12.5]], [[14.9, -12.7], [11.5, -15.6], [7.2, -17.4]]].forEach((line, i) => line.slice(1).forEach((b, j) => {
    const a = line[j], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.72));
    for (let k = 0; k < n; k++) { const s = i * 29 + j * 13 + k, t = (k + 0.5) / n; bush(p, f, a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, 0.5 + 0.14 * hash01(s * 5.3), (i === 2 ? 1 : 0.65) + 0.65 * hash01(s * 3.7), s, hash01(s * 9.1) < 0.5); }
  }));
  edges(domes[2].ring).forEach((e, i) => { const [x, z] = at(e, e.len / 2); if (!covered(x, z, domes[2].ring)) creeper(f, e, 0, e.len, ground, 95, 40 + i, 1.2 + 0.55 * hash01(i * 3.3)); });

  /** Tall glass between white posts, on the foot of the hill; a stepped block over every second post, and lamps on some. */
  function colonnade(e) {
    const n = Math.round(e.len / 1.15), F = (t, w, y0, y1, d, hex) => f.block(...at(e, t), ...e.n, w, y0, y1, d, hex);
    F(e.len / 2, e.len, -drop, 0.3, 0.05, FOOT); F(e.len / 2, e.len, -drop, ground(e, e.len / 2) + 0.35, 0.1, BASE); F(e.len / 2, e.len, 0.3, 0.44, 0.1, WHITE);
    for (let k = 0; k <= n; k++) {
      const t = (e.len * k) / n, q = at(e, t);
      if (covered(...q)) continue;
      F(t, 0.26, 0.44, EAVE - 0.42, 0.12, WHITE); F(t, 0.34, EAVE - 0.6, EAVE - 0.48, 0.17, WHITE);
      F(t, 0.62, EAVE + 0.08, EAVE + 0.2, 0.14, WHITE); F(t, 0.36, EAVE + 0.2, EAVE + 0.32, 0.12, WHITE); f.back(...q, ...e.n, 0.6, EAVE, EAVE + 0.32, WHITE);
      if (k % 2) lamp(p, q[0] - e.n[0] * 0.15, EAVE + 0.1, q[1] - e.n[1] * 0.15);
    }
    for (let k = 0; k < n; k++) { const t = (e.len * (k + 0.5)) / n; if (!covered(...at(e, t))) f.window(...at(e, t), ...e.n, 0.46, e.len / n - 0.3, 2.35, { glass: (k * 5 + Math.round(e.len)) % 3 ? ROOM : LIT, frame: WHITE, bar: BROWN, bars: [0, 1], fw: 0.05, out: 0.03, depth: 0.1 }); }
  }
  /** The way in: glass from post to post with two pairs of doors in bronze-brown frames. */
  function doors(e) {
    const P = onto(...at(e, e.len / 2), e.n), N = [e.n[0], 0, e.n[1]], h = e.len / 2 - 0.2, TOP = 2.95, b = (u0, u1, v0, v1, d = 0.07) => f.quad(BROWN, P(u0, v0, d), P(u1, v0, d), P(u1, v1, d), P(u0, v1, d), N);
    f.quad(ROOM, P(-h, 0, 0.03), P(h, 0, 0.03), P(h, TOP, 0.03), P(-h, TOP, 0.03), N);
    b(-h, h, TOP - 0.1, TOP); b(-h, h, 2.2, 2.3); b(-h, h, 0, 0.12); b(-h, 0.09 - h, 0, TOP); b(h - 0.09, h, 0, TOP); b(-0.12, 0.12, 0, TOP);
    for (const s of [-1, 1]) { const m = (s * (h + 0.05)) / 2; b(m - 0.035, m - 0.006, 0, 2.2); b(m + 0.006, m + 0.035, 0, 2.2); for (const q of [-0.14, 0.14]) f.block(...[P(m + q, 0, 0.07)].map((v) => [v[0], v[2]])[0], ...e.n, 0.03, 0.85, 1.45, 0.05, METAL); }
  }
}

/** Climber on a wall: `n` leaves to the metre, thickest at the ends, a few trailing over the edge of the roof. */
function creeper(f, e, t0, t1, ground, n, seed, high) {
  const w = t1 - t0;
  for (let i = 0; i < w * n; i++) {
    const r = (k) => hash01(seed * 7411 + i * 31 + k * 7), t = t0 + r(1) * w, [x, z] = at(e, t), g = ground(e, t), y = g + (high ?? EAVE + 0.15 - g) * Math.sqrt(r(2)) * (0.8 + 0.2 * Math.sin(t * 2.3)), s = 0.06 + 0.055 * r(3), d = 0.1 + 0.17 * r(4), a = r(5) * 6.28;
    if (y < g) continue;
    const P = (k, o) => { const u = Math.cos(a + k) * s, v = Math.sin(a + k) * s; return [x + e.n[1] * u + e.n[0] * (d + o), y + v, z - e.n[0] * u + e.n[1] * (d + o)]; };
    f.quad(LEAF[Math.floor(r(6) * 3)], P(0, 0.07 * r(7)), P(1.4, 0.09), P(3.1, 0.02), P(4.7, 0.08 * r(8)), [e.n[0], 0.3, e.n[1]]);
  }
}

/** Shrub: small leaves on a dome shape, dark inside; `bloom` puts round heads of flowers on it. */
function bush(p, f, x, z, r, h, seed, bloom) {
  const y0 = p.ground(x, z) - 0.1, R = (k) => hash01(seed * 517 + k * 3.1);
  p.lathe([[r * 0.7, 0], [r * 0.8, h * 0.35], [r * 0.5, h * 0.7], [0.02, h * 0.8]], 7, BUSH[0], x, y0, z);
  for (let i = 0; i < 170; i++) {
    const a = R(i) * 6.283, v = R(i + 200), q = r * Math.sqrt(1 - v * v * 0.9) * (0.78 + 0.46 * R(i + 400)), N = [Math.cos(a), v * 1.3, Math.sin(a)], c = [x + N[0] * q, y0 + 0.1 + v * h * (0.82 + 0.3 * R(i + 1100)), z + N[2] * q], flower = bloom && i % 6 === 0 && v > 0.2, s = flower ? 0.085 : 0.055 + 0.06 * R(i + 600), t = R(i + 800) * 6.28;
    const P = (k) => { const u = Math.cos(t + k * 1.571) * s, w = Math.sin(t + k * 1.571) * s; return [c[0] - N[2] * u - N[0] * w * 0.5 + (flower ? N[0] * 0.05 : 0), c[1] + w * 0.85, c[2] + N[0] * u - N[2] * w * 0.5 + (flower ? N[2] * 0.05 : 0)]; };
    f.quad(flower ? BLOOM[(seed + i) % 4] : BUSH[Math.floor(R(i + 900) * 4)], P(0), P(1), P(2), P(3), N);
  }
}

/** Bunch of glass globes on a short white stand. */
function lamp(p, x, y, z) {
  p.limb([x, y, z], [x, y + 0.75, z], 0.04, 0.025, WHITE, 6); p.ball(0.11, GLOBE, x, y + 0.86, z);
  for (let i = 0; i < 4; i++) { const a = i * 1.571 + 0.5, c = Math.cos(a) * 0.27, s = Math.sin(a) * 0.27; p.limb([x, y + 0.42, z], [x + c, y + 0.6, z + s], 0.018, 0.018, WHITE, 4); p.ball(0.1, GLOBE, x + c, y + 0.68, z + s); }
}

/** Flat roof on thin white posts in front of the doors, its green edge cut in shallow scallops, and dark setts below. */
function canopy(p, f) {
  const corners = [[18, -6.3], [22.4, -7], [26.1, -3.6], [24.8, -1.2]], bays = [3, 3, 1], Y = EAVE + 0.02, HIGH = 0.46, edge = [];
  corners.slice(1).forEach((b, i) => {
    const a = corners[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [(b[1] - a[1]) / l, -(b[0] - a[0]) / l], m = bays[i] * 6;
    for (let k = 0; k < m; k++) { const t = k / m, o = 0.24 * Math.abs(Math.sin(t * bays[i] * Math.PI)); edge.push([a[0] + (b[0] - a[0]) * t + n[0] * o, a[1] + (b[1] - a[1]) * t + n[1] * o]); }
  });
  const ring = [...edge, corners[3], [19.4, -2.2]];
  p.prism(ring, Y, Y + 0.06, CEILING, CEILING); p.prism(p.grow(ring, -0.02), Y + HIGH - 0.12, Y + HIGH - 0.08, FLAT, FLAT);
  edge.concat([corners[3]]).slice(1).forEach((b, i) => {
    const a = edge[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [(b[1] - a[1]) / l, 0, -(b[0] - a[0]) / l], q = (v, y, d) => [v[0] + n[0] * d, y, v[1] + n[2] * d];
    f.quad(GREEN, q(a, Y - 0.03, 0.03), q(b, Y - 0.03, 0.03), q(b, Y + HIGH, 0.03), q(a, Y + HIGH, 0.03), n); f.quad(GREEN, q(a, Y - 0.03, -0.03), q(b, Y - 0.03, -0.03), q(b, Y + HIGH, -0.03), q(a, Y + HIGH, -0.03), n.map((v) => -v));
    f.quad(GUTTER, q(a, Y + HIGH, -0.05), q(b, Y + HIGH, -0.05), q(b, Y + HIGH, 0.06), q(a, Y + HIGH, 0.06), [0, 1, 0]); f.quad(GUTTER, q(a, Y + HIGH - 0.07, 0.06), q(b, Y + HIGH - 0.07, 0.06), q(b, Y + HIGH, 0.06), q(a, Y + HIGH, 0.06), n);
  });
  for (let k = 0; k < 13; k++) { const t = (k + 0.5) / 13, a = [18.3 + t * 1.1, -6 + t * 3.6], b = [22.3 + t * 2.4, -6.7 + t * 5.2]; p.limb([a[0], Y - 0.02, a[1]], [b[0], Y - 0.02, b[1]], 0.035, 0.035, k % 4 === 1 ? CEILING : BROWN, 4); }
  for (const [x, z] of [[22.3, -6.6], [25.5, -3.5], [18.6, -6.1]]) { const g = p.ground(x, z); p.limb([x, g - 0.3, z], [x, Y, z], 0.07, 0.07, WHITE, 10); p.cyl(0.13, 0.13, 0.06, 10, WHITE, x, g + 0.05, z); }
  for (const [u, v] of [[0.3, 0.35], [0.7, 0.35], [0.3, 0.75], [0.7, 0.75]]) p.cyl(0.09, 0.09, 0.03, 8, BULB, 19 + u * 6, Y - 0.05, -6.3 + v * 4 + u * 0.6);
  const [a, b, c, d] = [[17.6, -6.7], [24.6, -9.2], [28.4, -4.6], [19.1, -2.6]];
  p.bare(a, b, c, d);
  const q = (u, v) => { const x = (a[0] * (1 - u) + b[0] * u) * (1 - v) + (d[0] * (1 - u) + c[0] * u) * v, z = (a[1] * (1 - u) + b[1] * u) * (1 - v) + (d[1] * (1 - u) + c[1] * u) * v; return [x, p.ground(x, z) + 0.05, z]; };
  for (let i = 0; i < 9; i++) for (let k = 0; k < 6; k++) f.quad(PAVE, q(i / 9, k / 6), q((i + 1) / 9, k / 6), q((i + 1) / 9, (k + 1) / 6), q(i / 9, (k + 1) / 6), [0, 1, 0]);
}

const STROKES = { T: [[0, 6, 4, 6], [2, 0, 2, 6]], E: [[0, 0, 0, 6], [0, 6, 3.6, 6], [0, 3.1, 3, 3.1], [0, 0, 3.6, 0]], A: [[0, 0, 2, 6], [2, 6, 4, 0], [0.8, 2, 3.2, 2]], R: [[0, 0, 0, 6], [0, 6, 3, 6], [3, 6, 3.7, 5.2], [3.7, 5.2, 3.7, 4], [3.7, 4, 3, 3.1], [3, 3.1, 0, 3.1], [1.8, 3.1, 3.9, 0]] };
/** White board in a gold frame with bulbs on the roof of the colonnade, the plain word above it in gold. */
function sign(p, f) {
  const W = 4.9, Y0 = 4.35, Y1 = 5.5, l = Math.hypot(0.62, 0.78), n = [0.62 / l, -0.78 / l], P = onto(10.4, -14.1, n);
  const slab = (hex, u0, u1, v0, v1, d0, d1) => { const [x, , z] = P((u0 + u1) / 2, 0, d0); f.block(x, z, ...n, u1 - u0, v0, v1, d1 - d0, hex); f.back(x, z, ...n, u1 - u0, v0, v1, hex); };
  const h = W / 2;
  slab(METAL, -h, h, Y0, Y1, -0.1, 0); slab(SIGN, 0.12 - h, h - 0.12, Y0 + 0.12, Y1 - 0.12, 0, 0.02);
  for (const [u0, u1, v0, v1] of [[-h, h, Y0, Y0 + 0.16], [-h, h, Y1 - 0.16, Y1], [-h, 0.16 - h, Y0, Y1], [h - 0.16, h, Y0, Y1]]) slab(GOLD, u0, u1, v0, v1, 0, 0.09);
  const bulb = (u, v) => { const s = 0.035; f.quad(BULB, P(u - s, v - s, 0.1), P(u + s, v - s, 0.1), P(u + s, v + s, 0.1), P(u - s, v + s, 0.1), [n[0], 0, n[1]]); };
  for (let i = 0; i <= 24; i++) for (const v of [Y0 + 0.08, Y1 - 0.08]) bulb(-h + 0.08 + ((W - 0.16) * i) / 24, v);
  for (let i = 1; i < 6; i++) for (const s of [-1, 1]) bulb(s * (h - 0.08), Y0 + 0.08 + ((Y1 - Y0 - 0.16) * i) / 6);
  for (const u of [-2.1, -0.7, 0.7, 2.1]) { p.limb(P(u, EAVE - 0.05, -0.14), P(u, Y1 + 0.45, -0.14), 0.035, 0.035, IRON, 5); p.limb(P(u, EAVE - 0.05, -1.3), P(u, Y1 - 0.3, -0.14), 0.025, 0.025, IRON, 4); }
  const size = 0.135, r = 0.075, word = 'TEATER', u0 = -((word.length * 5.4 - 1.4) * size) / 2;
  [...word].forEach((ch, i) => { for (const [x0, y0, x1, y1] of STROKES[ch]) { const g = (x, y) => P(u0 + (i * 5.4 + x) * size, Y1 + 0.2 + y * size, -0.05); p.limb(g(x0, y0), g(x1, y1), r, r, GOLD, 5); } });
}
