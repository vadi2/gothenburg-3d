// The old children's hospital on Hälsovetarbacken, now the university's: three brick houses of 1909 to 1919 up the hillside (architect O. Dymling),
// hipped in red tiles, with a flat annexe and a glass-edged hall between the upper two, a covered passage and a white block below them.
// Local x runs east-south-east along the houses, z downhill; y = 0 is 38.1 m above the sea. Outlines and eaves are the city's base map, roofs and
// dormers its aerial photo of 2025. What is measured and what is a guess: docs/reference/childrens-hospital.md.
import { paint } from '../../core/landmark-kit.js';
import { at, edges, lid, rect } from './facade.js';
import { steppedBase } from './masonry.js';

const BRICK = paint('#94836b', 'brick'), CREAM = paint('#ddd3b8', 'brick'), ROCK = paint('#938d83', 'granite'), STONE = paint('#b9b2a4', 'step');
const TILE = paint('#c4785a', 'tile'), RED = paint('#b0584a', 'copper'), GUTTER = paint('#8d4a3e', 'copper'), GREEN = paint('#8fb9a6', 'copper');
const WHITE = paint('#e6e6e1', 'step'), SHEET = paint('#e4e8e6', 0), FELT = paint('#8d979d', 0), DARK = paint('#4b5257', 0), STEEL = paint('#9aa5aa', 'copper');
const PANE = paint('#9cc0b8', 'pane'), OAK = paint('#4a3324', 'wood');
const SASH = { frame: CREAM, fw: 0.2, out: 0.05, bars: [1, 2], bar: paint('#ece8dc', 0), sill: 0.1, lit: 0.5 };
const TALL = { ...SASH, arch: 0.35, fw: 0.3, bars: [1, 3] }, SMALL = { ...SASH, bars: [1, 0], fw: 0.14 };
const PLAIN = { frame: DARK, fw: 0.06, out: 0.03, bars: [1, 0], lit: 0.5 };

const OVER = 0.45, PITCH = 1; // eaves, and metres up per metre in: the ridge of a house 16 m deep stands 8 m over them
const NORTH = [[-34.4, -45.6], [25.7, -45.6], [25.7, -25.8], [16.9, -25.8], [16.9, -29.7], [-25.6, -29.7], [-25.6, -25.9], [-34.4, -25.9]];
const MIDDLE = [[-34.4, -8.3], [26, -8.3], [26, 10.8], [16.9, 10.8], [16.9, 7.2], [-25.4, 7.2], [-25.4, 10.9], [-34.4, 10.9]];
const SOUTH = [[-12.3, 51.7], [-4.9, 51.7], [-4.9, 53.9], [3.4, 53.9], [3.4, 52.7], [9.6, 52.7], [9.6, 53.9], [18, 53.9], [18, 51.7], [25.2, 51.7], [25.2, 67.1], [16.3, 67.1], [16.3, 68.3], [-3.3, 68.3], [-3.3, 67.1], [-12.3, 67.1]];

const STAIRS = [[39.9, -22.4], [63.2, -19], [62.8, -16.2], [39.9, -19.6]];

const world = (a, c, k = (21.3 * Math.PI) / 180) => [-670 + a * Math.cos(k) - c * Math.sin(k), 2258 + a * Math.sin(k) + c * Math.cos(k)];

export default [{
  name: "The old children's hospital, Hälsovetarbacken", at: [-675, 2257], also: [[-662, 2224], [-686, 2317], [-669, 2294], [-685, 2285], [-653, 2242], [-684, 2236], [-636, 2252], [-634, 2218]],
  origin: world(0, 0), heading: -21.3, sea: 38.1, door: [4, 12], build: hospital,
  solids: [rect(-10, -6.4, -29.7, -21.5), rect(25.4, 30.4, -29.7, -8.4), rect(33, 39.9, -24.8, -9.6), rect(-36.4, -34.4, -4.3, 7.8), STAIRS], // what the map's outlines leave out
}];

function hospital(p, f, drop) {
  const G = p.ground, DEEP = drop + 2.5, FOOT = -DEEP; // `drop` is the yard's; the main building stands lower down the hill

  /** Windows along a wall in rows [[sill, height, width, options], …], left out where the ground or a lower roof stands in front of them: `free(a, c)` = its height. */
  const rows = (e, pitch, list, free = G, margin = 0.6) => {
    const n = Math.max(1, Math.round((e.len - 2 * margin) / pitch));
    for (let i = 0; i < n; i++) {
      const [x, z] = at(e, margin + ((e.len - 2 * margin) * (i + 0.5)) / n), low = free(x + e.n[0], z + e.n[1]) + 0.35;
      for (const [y, h, w, o] of list) if (y > low) f.window(x, z, ...e.n, y, Math.min(w, e.len - 0.8), h, o);
    }
  };
  const foot = (ring) => steppedBase(p, f, edges(ring), DEEP, ROCK, { above: 0.5, least: -99, out: 0.12, seg: 3 });
  /** Door at (x, z) facing (nx, nz), its sill just over the ground, with steps down to it. */
  const door = (x, z, nx, nz, w, h, o) => { const y = G(x + nx * 0.8, z + nz * 0.8) + 0.2; f.window(x, z, nx, nz, y, w, h, o); p.steps(x, z, nx, nz, w + 0.5, y, 1); };
  const GLAZED = { glass: PANE, frame: DARK, fw: 0.1, out: 0.05, bars: [1, 1], bar: DARK };
  /** Brick house: granite foot, pale courses, and the red gutter that closes the eaves. */
  const house = (ring, eave, courses) => {
    f.walls(ring, FOOT, eave, BRICK); foot(ring);
    for (const y of courses) f.band(ring, y, y + 0.16, 0.05, CREAM);
    f.band(ring, eave - 0.55, eave - 0.25, 0.12, CREAM); f.band(ring, eave - 0.25, eave, OVER, GUTTER);
  };
  const hip = (x0, x1, z0, z1, y) => f.hip(x0, x1, z0, z1, y, y + ((z1 - z0) / 2 + OVER) * PITCH, TILE, { over: OVER });
  /** Hipped wing x0…x1 out to `z`, on the slope that starts at the eave line `root`. */
  const wing = (x0, x1, z, root, y) => {
    const s = Math.sign(z - root), half = (x1 - x0) / 2 + OVER, m = (x0 + x1) / 2, top = y + half * PITCH, zo = z + s * OVER, zi = root + s * OVER, tip = [m, top, zo - s * half], end = [m, top, zi - s * half];
    f.tri(TILE, [m - half, y, zo], [m + half, y, zo], tip, [0, 1, 0]);
    for (const q of [-1, 1]) f.quad(TILE, [m + q * half, y, zo], [m + q * half, y, zi], end, tip, [0, 1, 0]);
  };
  /** Dormer with an arched roof of red sheet, `w` wide and `h` high, on the southern slope that starts at (z0, y0). */
  const eyebrow = (x, w, h, z0, y0) => {
    const z = z0 - 1.5, y = y0 + 1.5 * PITCH, N = 10, P = (i, d = 0) => { const q = (i / N) * Math.PI, v = Math.sin(q) * h; return [x - (Math.cos(q) * w) / 2, y + v, d ? z - v / PITCH - 0.1 : z + 0.12]; };
    for (let i = 0; i < N; i++) {
      const q = ((i + 0.5) / N) * Math.PI;
      f.quad(RED, P(i), P(i + 1), P(i + 1, 1), P(i, 1), [-Math.cos(q), Math.sin(q), 0]);
      f.tri(CREAM, [x, y, z], [P(i)[0], P(i)[1], z], [P(i + 1)[0], P(i + 1)[1], z], [0, 0, 1]);
    }
    const g = 0.14 * w ** 0.5; f.window(x, z, 0, 1, y + 0.08, w - 2 * g, h - g, { frame: RED, fw: 0.06, out: 0.03, bars: [w > 3 ? 5 : 1, 0], bar: CREAM, arch: h - g - 0.05, lit: 0.6, door: false });
  };
  /** Large dormer on a northern slope: brick front with three windows, tiled sides and a flat top of red sheet that runs back to the ridge. */
  const attic = (x0, x1, z0, y0, ridge, roof = RED) => {
    const z = z0 + 0.5, y = y0 + 0.5 * PITCH, top = y0 + 5.4, k = 1.5, b = z0 - OVER + (top - y0) / PITCH + 0.3;
    f.quad(BRICK, [x0, y, z], [x1, y, z], [x1 - k, top, z], [x0 + k, top, z], [0, 0, -1]);
    for (const [u, v, s] of [[x0, x0 + k, -1], [x1, x1 - k, 1]]) f.quad(TILE, [u, y, z], [v, top, z], [v, top, b], [u, y, z0 + 0.5], [s, 0.6, 0]);
    f.quad(roof, [x0 + k, top, z - 0.3], [x1 - k, top, z - 0.3], [x1 - k, Math.min(top + 0.5, ridge), b + 0.4], [x0 + k, Math.min(top + 0.5, ridge), b + 0.4], [0, 1, 0]);
    f.block((x0 + x1) / 2, z, 0, -1, x1 - x0 - 2 * k, top - 0.25, top, 0.3, GUTTER);
    for (const t of [0.3, 0.5, 0.7]) f.window(x0 + (x1 - x0) * t, z, 0, -1, y + 1.2, 1.3, 2.1, { ...SASH, sill: 0 });
  };
  /** Copper vent or chimney near a ridge. */
  const vent = (x, z, y) => { const r = rect(x - 0.6, x + 0.6, z - 0.6, z + 0.6); f.walls(r, y - 2, y + 1.3, GREEN); f.band(r, y + 1, y + 1.2, 0.15, GREEN); f.slope(p.grow(r, 0.15), p.grow(r, -0.35), y + 1.2, y + 1.9, GREEN); lid(f, p.grow(r, -0.35), [x, z], y + 1.9, GREEN); };
  /** Flat house: walls, roof and a low rim. */
  const flat = (ring, y0, y1, hex, roof, rim = hex) => { f.walls(ring, y0, y1, hex); p.prism(ring, y1 - 0.2, y1 - 0.02, rim, roof); f.band(ring, y1 - 0.22, y1, 0.06, rim); };

  // ---- Upper house, 1917 to 1919: four rows of windows over the car park behind it.
  {
    const y = 21.4, ridge = y + 7.95 + OVER, m = -37.65, all = edges(NORTH), behind = [[-7.8, -1, 27], [-24, -9.5, 12.6], [15.6, 23.3, 13.7]]; // lift shaft and annexes on the north side: from, to, height
    const low = (a, c) => (c < -45.6 ? behind.find(([u, v]) => a > u && a < v)?.[2] ?? G(a, c) : a > 25.7 && c < -32 && c > -42 ? 16.9 : a < -34.4 && c < -29 && c > -42 ? 17.9 : c > -30 && a > -7 && a < 30.3 ? 16.4 : c > -26 && a < -6 ? 12.9 : G(a, c));
    house(NORTH, y, [9.8, 13.8, 17.7]); hip(-34.4, 25.7, -45.6, -29.7, y); wing(-34.4, -25.6, -25.9, -29.7, y); wing(16.9, 25.7, -25.8, -29.7, y);
    for (const e of all) if (e.len > 5) rows(e, 2.9, [[8, 1.1, 1, SMALL], [10.4, 2.1, 1.25, SASH], [14.5, 2.1, 1.25, SASH], [18.3, 2.3, 1.25, TALL]], low);
    attic(-27, -16, -45.6, y, ridge); attic(2.5, 13.5, -45.6, y, ridge);
    for (const x of [-25.5, -10.9, -3.3, 14.8]) vent(x, m - 0.6, ridge);
    for (const [x, w, h, z] of [[-30, 3.2, 0.95, -25.8], [-4.4, 2, 0.7, -29.7], [21.3, 3.2, 0.95, -25.8]]) eyebrow(x, w, h, z + OVER, y);
    f.walls(rect(-7, -1.8, -47.1, -40.5), FOOT, 26.6, BRICK); foot(rect(-7, -1.8, -47.1, -45.6)); p.prism(rect(-7.3, -1.5, -47.4, -40.2), 26.6, 26.9, GUTTER, RED); // lift shaft
    for (const [r, h, c] of [[rect(-23.2, -10.3, -48.3, -45.6), 12.4, BRICK], [rect(16.4, 22.5, -53.3, -45.6), 13.5, WHITE], [rect(25.7, 28.1, -41.2, -32.7), 16.7, BRICK], [rect(-36.7, -34.4, -41.2, -29.8), 17.7, BRICK]]) {
      flat(r, FOOT, h, c, RED, GUTTER);
      for (const e of edges(r)) if (e.len > 5) rows(e, 2.9, [[10, 1.8, 1.25, SASH], [14.2, 1.8, 1.25, SASH]].filter(([q, d]) => q + d < h - 0.5));
    }
  }

  // ---- Between them: the flat annexe to the west and the hall to the east, white in the middle and glass along both long sides.
  {
    const west = [[-38.5, -21.5], [-6.4, -21.5], [-6.4, -8.3], [-38.5, -8.3]], w = edges(west);
    flat(west, FOOT, 12.9, WHITE, FELT, STEEL);
    for (const e of [w[0], w[3]]) rows(e, 2.6, [[2.6, 1.6, 2, PLAIN], [6, 1.6, 2, PLAIN], [9.4, 1.7, 2, PLAIN]], (a, c) => (c < -21.5 && a > -11.1 ? 20 : G(a, c)));
    flat(rect(-27, -16.5, -19.8, -11), 12.8, 15.1, SHEET, SHEET); p.box(1.6, 1.2, 1.8, STEEL, -30.4, 12.8, -15);
    const link = rect(-10, -6.4, -29.7, -21.5); // between annexe and hall, the southern half on the annexe
    flat(link, FOOT, 13.4, STEEL, DARK); f.window(-10, -25.6, -1, 0, 9.4, 6.5, 2.6, { ...PLAIN, bars: [4, 1] }); flat(rect(-10, -6.4, -21.5, -8.4), 12.8, 13.4, DARK, DARK);
    const hall = rect(-6.3, 30.3, -29.7, -8.4), e = edges(hall), y0 = 13.5, y1 = 15.4, y2 = 16.3, za = -26, zb = -12.4;
    f.walls(hall, FOOT, y0, STEEL);
    for (const [z, q, s] of [[-29.7, za, -1], [-8.4, zb, 1]]) {
      f.quad(PANE, [-6.3, y0, z], [30.3, y0, z], [30.3, y1, q], [-6.3, y1, q], [0, 1, 0]); f.quad(SHEET, [-6.3, y1, q], [30.3, y1, q], [30.3, y2, -19.2], [-6.3, y2, -19.2], [0, 1, 0]);
      for (let i = 0; i <= 20; i++) { const x = -6.3 + i * 1.83; p.limb([x, y0 + 0.05, z], [x, y1 + 0.05, q], 0.05, 0.05, WHITE, 4); }
      for (const t of [0.33, 0.67]) p.limb([-6.3, y0 + (y1 - y0) * t + 0.05, z + (q - z) * t], [30.3, y0 + (y1 - y0) * t + 0.05, z + (q - z) * t], 0.04, 0.04, WHITE, 4);
      p.box(36.6, 0.25, 0.4, WHITE, 12, y1 - 0.1, q + s * 0.1);
    }
    for (const [x, s] of [[-6.3, -1], [30.3, 1]]) for (const [a, b, c, d] of [[-29.7, y0, za, y1], [za, y1, -19.2, y2], [-19.2, y2, zb, y1], [zb, y1, -8.4, y0]]) f.quad(PANE, [x, y0, a], [x, y0, c], [x, d, c], [x, b, a], [s, 0, 0]);
    for (let i = 0; i < 7; i++) { const [x, z] = at(e[1], (e[1].len * (i + 0.5)) / 7); if (z > -26 && z < -8.5) continue; const s = Math.max(1.2, G(x + 1, z) + 0.4); if (s < 10.5) f.window(x, z, 1, 0, s, 2.5, 12.7 - s, { frame: WHITE, fw: 0.1, bars: [1, Math.round((12.7 - s) / 1.9)], lit: 0.8 }); }
    // Lift tower and the glazed stairs up the hill.
    const tower = rect(30.4, 34.3, -24.8, -9.5), stairs = rect(34.3, 36.7, -24.8, -9.6);
    flat(tower, FOOT, 29.6, STEEL, WHITE); flat(stairs, FOOT, 25.5, STEEL, FELT);
    const T = edges(tower), S = edges(stairs); // below: wall, top and bottom of its glass; the low house stands before the stairs up to 15 m, the hall before the tower up to 16.3 m
    for (const [e, end, low] of [[T[0], 26, 0], [T[2], 26, 0], [T[3], 26, 16.4], [S[0], 22, 0], [S[1], 22, 15], [S[2], 22, 0]]) for (let q = 2; q < end; q += 3.7) if (q > Math.max(low, G(...at(e, e.len / 2, 1)) + 0.3)) f.window(...at(e, e.len / 2), ...e.n, q, e.len - 0.7, 2.6, { ...PLAIN, frame: WHITE, bars: [Math.round(e.len / 1.5), 1] });
    flat(rect(36.7, 39.9, -24.8, -10.2), FOOT, 14.8, STEEL, FELT);
  }
  {
    const n = 9, [a, b] = [[39.9, -21], [63, -17.6]], P = (t, s) => [a[0] + (b[0] - a[0]) * t - s * 0.2, a[1] + (b[1] - a[1]) * t + s * 1.35], pt = (t, s, h) => { const [x, z] = P(t, s); return [x, h, z]; };
    const ys = Array.from({ length: n + 1 }, (_, i) => Math.max(G(...P(i / n, -1)), G(...P(i / n, 1))) + 0.2);
    for (let i = 0; i < n; i++) {
      const [t, u] = [i / n, (i + 1) / n], [y, z] = [ys[i], ys[i + 1]];
      for (const s of [-1, 1]) {
        f.quad(STONE, pt(t, s, y - 3), pt(u, s, z - 3), pt(u, s, z + 0.3), pt(t, s, y + 0.3), [0, 0, s]); f.quad(PANE, pt(t, s, y + 0.3), pt(u, s, z + 0.3), pt(u, s, z + 2.4), pt(t, s, y + 2.4), [0, 0, s]);
        f.quad(PANE, pt(t, s, y + 2.4), pt(u, s, z + 2.4), pt(u, 0, z + 3), pt(t, 0, y + 3), [0, 1, 0]);
        p.limb(pt(t, s, y), pt(t, s, y + 2.4), 0.05, 0.05, WHITE, 4); p.limb(pt(t, s, y + 2.4), pt(t, 0, y + 3), 0.05, 0.05, WHITE, 4); p.limb(pt(t, s, y + 2.4), pt(u, s, z + 2.4), 0.07, 0.07, WHITE, 4);
      }
    }
    const y = ys[n]; // the doors at its upper end
    f.quad(PANE, pt(1, -1, y - 0.5), pt(1, 1, y - 0.5), pt(1, 1, y + 2.4), pt(1, -1, y + 2.4), [1, 0, 0]); f.tri(PANE, pt(1, -1, y + 2.4), pt(1, 1, y + 2.4), pt(1, 0, y + 3), [1, 0, 0]);
    for (const s of [-1, 0, 1]) p.limb(pt(1, s, y - 0.5), pt(1, s, y + (s ? 2.4 : 3)), 0.06, 0.06, WHITE, 4);
  }

  // ---- Middle house: a row of arched red dormers over the yard.
  {
    const y = 12.7, half = 7.75 + OVER, ridge = y + half * PITCH, all = edges(MIDDLE), low = (a, c) => (c < -8.4 ? 14 : c > 7 && a > -7.2 && a < -1.1 ? 8.6 : a < -34.4 && c > -4.6 && c < 8.1 ? 8.6 : a > 26 && Math.abs(c - 3.5) < 4 ? 6 : G(a, c));
    house(MIDDLE, y, [5.2, 8.5]); hip(-34.4, 26, -8.3, 7.2, y); wing(-34.4, -25.4, 10.9, 7.2, y); wing(16.9, 26, 10.8, 7.2, y);
    for (const e of all) if (e.len > 5) rows(e, 2.75, [[-0.4, 1.4, 1.1, SMALL], [2.7, 1.9, 1.3, SASH], [5.8, 2.1, 1.3, SASH], [9, 2.5, 1.3, TALL]], low);
    for (const [x, w] of [[-22.6, 4.2], [-14.4, 4.2], [-6.2, 5.5], [1.7, 4.2], [10.3, 4.2], [-26.2, 1.6], [-18.3, 1.6], [6.2, 1.6], [14.5, 1.6]]) eyebrow(x, w, w > 5 ? 2.6 : w > 2 ? 2.2 : 1.3, 7.2 + OVER, y);
    attic(-26, -15, -8.3, y, ridge, TILE); attic(4, 15, -8.3, y, ridge);
    for (const x of [-30, -21.9, -9.6, -3.9, 8.9, 17.1]) vent(x, -0.9, ridge - (x === -30 ? 3.5 : 0));
    const porch = rect(-36.4, -34.4, -4.3, 7.8);
    flat(porch, FOOT, 8.5, BRICK, RED, GUTTER); foot(porch); rows(edges(porch)[3], 2.75, [[-0.4, 1.4, 1.1, SMALL], [2.7, 1.9, 1.3, SASH], [5.8, 2.1, 1.3, SASH]]);
    door(-35.4, 7.8, 0, 1, 1.2, 2.4, { glass: OAK, frame: CREAM, fw: 0.2, out: 0.08, bars: [1, 2], panes: true }); door(26, 3.5, 1, 0, 1.8, 2.3, GLAZED);
    f.walls(rect(-7.6, -5.4, -4.4, -2.2), y, ridge + 1.6, BRICK); p.prism(rect(-7.8, -5.2, -4.6, -2), ridge + 1.6, ridge + 1.8, GUTTER, GUTTER);
  }

  // ---- Covered passage down to the main building, and the white block beside it.
  {
    const r = rect(-6.3, -2, 7.2, 53.9), e = edges(r), y = 7.75;
    f.walls(r, FOOT, y, BRICK); foot(r); f.band(r, y - 0.2, y, 0.3, GUTTER); f.band(r, 4.2, 4.35, 0.05, CREAM);
    for (const [x, s] of [[-6.6, -1], [-1.7, 1]]) f.quad(RED, [x, y, 7.2], [x, y, 53.9], [-4.15, y + 0.8, 53.9], [-4.15, y + 0.8, 7.2], [s * 0.3, 1, 0]);
    for (const i of [1, 3]) rows(e[i], 3.1, [[1.7, 1.9, 1.5, SASH], [5, 2, 1.5, SASH]], (a, c) => ((a > -2 && c > 24 && c < 41.4) || c > 50.7 ? 20 : G(a, c)));
    const b = rect(-1.9, 30.3, 24.5, 41.2), top = 15.1;
    flat(b, FOOT, top, WHITE, FELT);
    for (const q of edges(b)) if (q.n[0] > -0.5) rows(q, 2.65, [[2.4, 1.6, 1.75, PLAIN], [5.7, 1.6, 1.75, PLAIN], [9, 1.6, 1.75, PLAIN], [12.3, 1.6, 1.75, PLAIN]], (a, c) => (c > 41.2 && Math.abs(a - 6.5) < 2.2 ? 4 : G(a, c)));
    door(6.5, 41.2, 0, 1, 2.2, 2.4, GLAZED);
    flat(rect(1.5, 25.5, 29.6, 35.4), top - 0.1, top + 2.6, SHEET, SHEET); p.cyl(1.1, 1.1, 0.5, 12, SHEET, 14.5, top + 0.1, 37.6);
    for (const [x0, x1, z0, z1, y] of [[0.9, 12.2, 41.2, 43.7, 5.2], [30.3, 33.2, 26.7, 35.9, 5], [26.2, 28.6, -0.1, 7.1, 6.5]]) { // glass roofs over doors and bicycles
      const c = rect(x0, x1, z0, z1); p.prism(c, y, y + 0.1, STEEL, PANE);
      for (const [x, z] of c) if (x === x1 || z === z1) { const u = x === x1 ? x - 0.1 : x + 0.1; p.limb([u, G(x, z) - 0.2, z - 0.1], [u, y, z - 0.1], 0.05, 0.05, STEEL, 5); }
    }
  }

  // ---- Main building, 1909: five parts to the south, the middle one under a rounded gable with a clock.
  {
    const y = 12, all = edges(SOUTH), ridge = y + 6.6 + OVER, mid = 6.5;
    house(SOUTH, y, [4.75, 2.9, 0.6]);
    hip(-12.3, 25.2, 53.9, 67.1, y); wing(-12.3, -4.9, 51.7, 53.9, y); wing(18, 25.2, 51.7, 53.9, y); wing(3.4, 9.6, 52.7, 53.9, y);
    f.hip(-3.3, 16.3, 54.5, 68.3, y, y + 7.8, TILE, { over: OVER, end: 6 });
    const list = [[-1, 1.2, 1.2, SMALL], [1.6, 2, 1.35, SASH], [4.95, 1.9, 1.4, SASH], [7.6, 3.2, 1.4, { ...TALL, arch: 0.45, fw: 0.36 }]];
    const low = (a, c) => (c < 54 && a > -6.6 && a < -1.7 ? 8.6 : a > 25.2 && c > 55.4 && c < 63.8 ? 7.8 : a < -12.3 && c > 55.6 && c < 62.9 ? 8 : G(a, c));
    for (const e of all) if (e.len > 5 && e.n[1] < 0.5) rows(e, 2.9, list, low);
    for (const e of all) if (e.n[1] > 0.5) for (const [x0, n, w] of e.len < 9.1 ? [[at(e, e.len / 2)[0] - 2.9, 3, 2.9]] : [[-1.7, 2, 3], [11.7, 2, 3]]) for (let i = 0; i < n; i++) { const x = x0 + i * w, z = e.a[1]; for (const [s, h, k, o] of list) if (s > G(x, z + 1) + 0.35) f.window(x, z, 0, 1, s, k, h, o); }
    // Bow in the middle of the front, gabled in pale brick under green copper.
    const front = rect(mid - 2.6, mid + 2.6, 66, 68.7), F = 68.7;
    f.walls(front, FOOT, y + 1, BRICK); f.band(front, y - 0.3, y + 0.1, 0.08, CREAM); f.band(front, y - 1, y - 0.75, 0.05, CREAM);
    f.walls(rect(mid - 2.6, mid + 2.6, 62, F), y, y + 1.1, BRICK);
    f.barrel(mid - 2.6, mid + 2.6, 60, F, y + 1.1, 2.4, GREEN, 'z', { over: 0.25, end: CREAM, n: 14 });
    f.clock(mid, F, 0, 1, y + 1.95, 0.75); for (const u of [-1.5, 1.5]) f.block(mid + u, F, 0, 1, 0.14, y + 0.1, y + 2.6, 0.06, GUTTER);
    for (const u of [-1.05, 0, 1.05]) { f.window(mid + u, F, 0, 1, 7.7, 0.75, 2.3, { ...SASH, arch: true, fw: 0.16 }); f.window(mid + u, F, 0, 1, 4.6, 0.75, 1.8, { ...SASH, fw: 0.16 }); }
    // Entrance in cut granite.
    const g = G(mid, F + 1.2) + 0.45;
    f.block(mid, F, 0, 1, 4.2, FOOT, g + 3.9, 0.35, STONE); f.window(mid, F + 0.35, 0, 1, g, 1.9, 3.1, { arch: true, glass: OAK, frame: ROCK, fw: 0.3, out: 0.1, bars: [1, 2], depth: 0.5, panes: true }); p.steps(mid, F + 0.35, 0, 1, 3.4, g, 1);
    // Long low dormers left and right.
    for (const x of [-7.8, 20.8]) { const z = 65.2, b = y + (67.1 + OVER - z) * PITCH; f.block(x, z, 0, 1, 4.6, b, b + 0.85, 0, BRICK); f.quad(TILE, [x - 2.6, b + 0.85, z + 0.25], [x + 2.6, b + 0.85, z + 0.25], [x + 2.6, b + 1.5, z - 1.6], [x - 2.6, b + 1.5, z - 1.6], [0, 1, 0]); for (const s of [-1, 1]) f.tri(TILE, [x + s * 2.3, b, z], [x + s * 2.3, b + 0.85, z], [x + s * 2.3, b + 1.2, z - 1.2], [s, 0, 0]); f.window(x, z, 0, 1, b + 0.12, 4.1, 0.6, { frame: CREAM, fw: 0.06, out: 0.03, bars: [5, 0], lit: 0.5 }); }
    for (const x of [-2.6, 14.5]) vent(x, 59.6, ridge + 0.6);
    f.chimney(-6.5, 57.2, y + 3, ridge + 1.4, 1, 1, BRICK); f.chimney(17.5, 57.4, y + 3, ridge + 1.4, 1.1, 1.1, BRICK);
    // Bow at the western end under copper, lower house at the eastern.
    const bow = [[-12.2, 55.8], [-12.2, 62.6], [-12.6, 62.7], [-14.7, 60.9], [-14.7, 57.6], [-12.6, 55.8]].reverse(), be = edges(bow), east = rect(25.2, 27.5, 55.5, 63.6);
    f.walls(bow, FOOT, 7.3, BRICK); f.band(bow, 7, 7.3, 0.2, GREEN); f.slope(p.grow(bow, 0.2), bow.map(([, z]) => [-12.2, 59.2 + (z - 59.2) * 0.6]), 7.3, 8.6, GREEN); f.band(bow, 4.6, 4.75, 0.05, CREAM); f.band(bow, 2.9, 3.06, 0.05, CREAM);
    for (const e of be) if (e.len > 2 && e.n[0] < -0.4) rows(e, 1.7, [[-1, 1.2, 0.9, SMALL], [1.6, 2, 1.1, SASH], [4.9, 1.9, 1.1, SASH]], G, 0.1);
    f.walls(east, FOOT, 7.6, BRICK); f.band(east, 7.4, 7.6, 0.3, GUTTER); f.quad(RED, [25.2, 8.6, 55.2], [25.2, 8.6, 63.9], [27.8, 7.6, 63.9], [27.8, 7.6, 55.2], [0, 1, 0]);
    for (const z of [55.5, 63.6]) f.tri(BRICK, [25.2, 7.5, z], [27.5, 7.5, z], [25.2, 8.5, z], [0, 0, z > 60 ? 1 : -1]);
    rows(edges(east)[1], 2.7, [[1.6, 2, 1.35, SASH], [4.7, 1.9, 1.35, SASH]]);
  }
}
