// The fair's hall by the river opposite Liseberg: yellow-brown brick under a flat roof that sweeps up over the street, a glass shaft, and along the river a low glass
// gallery under white sheet. Heights off the city's base map, roofs off its aerial photo of 2025, wall and curve off two street photos: docs/reference/korsvagen-liseberg-orgryte.md.
import { MODERN } from '../styles.js';
import { settlePostwar } from '../postwar.js';

const BRICK = '#958a6c', FELT = '#8c968e', SLOPE = '#7f8a80', SHEET = '#d3d9d8', RIVER = [0.991, 0.1325];
const HALL = 16.35, WIDE = 40.3, SWEEP = 26, BRIM = 8; // m: the flat roof, the hall across, how far from the street wall the roof begins to rise, how far it hangs over
const rise = (u) => HALL + 3.95 * ((SWEEP - u) / (SWEEP + BRIM)) ** 1.5; // the roof `u` metres in from the street wall
// The gallery's roof is one plane, down from the hall to the river: height over the hall's base at `out` metres from its wall.
const lean = (out) => 7.85 - out * 0.34, CORNER = [1468.1, -1065.8], BASE = 1.82; // the gallery's base lies so much below the hall's
const EDGE = [[-2, 0.03], [0.9, 8.3], [6.1, 8.3], [8.3, 14.5], [26.3, 8.3], [69.7, 8.5], [71.6, 13.4], [85.4, 8.6], [123.2, 8.7], [122.8, 0.03]]; // its outline along the hall's wall and out from it

export const FAIR = {
  /** All that lies over the flat roof, drawn from the wall on the river: the sweep with its brick sides, the brim, the shaft, solar panels, and the gallery's roof. */
  fairroof({ t, at, ux, uy, nx, ny, paint, brick, quad, box }) {
    const N = 12, U = (i) => SWEEP - ((SWEEP + BRIM) * i) / N, W = -WIDE, D = 0.7;
    const top = (hex, a, b, ya, yb, o0, o1, s = 1) => { const l = Math.hypot(b - a, yb - ya), v = (b - a) / l, k = (-(yb - ya) / l) * s; paint(hex); t.setNormal(ux * k, v * s, -uy * k); const p = [[a, ya, o0], [b, yb, o0], [b, yb, o1], [a, ya, o1]]; for (const e of s > 0 ? p : p.reverse()) at(...e); t.quad(); };
    for (let i = 0; i < N; i++) {
      const b = U(i), a = U(i + 1), ya = rise(a), yb = rise(b);
      top(SLOPE, a, b, ya, yb, 0.25, W - 0.25);
      if (b <= 0.01 || a < 0) top('#c6c8c2', a, Math.min(b, 0), ya - D, rise(Math.min(b, 0)) - D, 0.25, W - 0.25, -1);
      const c = Math.max(a, 0);
      if (b > 0) {
        brick(BRICK); quad([[c, HALL - 0.6], [b, HALL - 0.6], [b, yb], [c, rise(c)]], 0.07);
        t.setNormal(-nx, 0, ny); for (const [u, y] of [[b, HALL - 0.9], [c, HALL - 0.9], [c, rise(c)], [b, yb]]) at(u, y, W, u, y, 131, HALL); t.quad();
      }
      paint('#b9bdb8'); quad([[a, ya - D], [b, Math.max(yb - D, HALL - 0.3)], [b, yb], [a, ya]], 0.25);
      t.setNormal(-nx, 0, ny); for (const [u, y] of [[b, yb - D], [a, ya - D], [a, ya], [b, yb]]) at(u, y, W - 0.25); t.quad();
    }
    const across = (u, y0, y1, laid) => { t.setNormal(-ux, 0, uy); for (const [o, y] of [[W, y0], [0, y0], [0, y1], [W, y1]]) laid ? at(u, y, o, o - W, y, WIDE, HALL) : at(u, y, o); t.quad(); };
    brick(BRICK); across(-0.07, HALL - 0.6, rise(0) - D, 1); paint(BRICK); t.setNormal(0, -1, 0); for (const [u, o] of [[0, W], [21, W], [21, -39.3], [0, -39.3]]) at(u, HALL - 0.6, o); t.quad(); // the wall on the lane steps in a little under the sweep
    paint('#8fa6b2'); t.setNormal(-nx, 0, ny); for (const [u, y] of [[0, 0.9], [-2.11, 0.9], [-2.11, lean(0)], [0, lean(0)]]) at(u, y, -0.08); t.quad(); // the gallery's tip reaches past the hall: its back
    paint('#c4c8c4'); across(-BRIM, rise(-BRIM) - D, rise(-BRIM));
    // The lift's glass shaft stands through the wall and over the roof.
    paint('#8fa6b2'); box(14.6, 18.2, lean(0), 20.3, 0.7, -4.5); t.setNormal(-nx, 0, ny); for (const [u, y] of [[18.2, HALL - 1], [14.6, HALL - 1], [14.6, 20.3], [18.2, 20.3]]) at(u, y, -4.5); t.quad();
    paint('#5d6f79'); for (const u of [14.65, 15.8, 17, 18.15]) quad([[u - 0.05, lean(0)], [u + 0.05, lean(0)], [u + 0.05, 20.3], [u - 0.05, 20.3]], 0.72); for (let y = 9; y < 20; y += 1.6) quad([[14.6, y - 0.04], [18.2, y - 0.04], [18.2, y + 0.04], [14.6, y + 0.04]], 0.73);
    for (let k = 0; k < 7; k++) { const u = 58 + k * 9.6; paint('#1f2833'); box(u, u + 6.2, HALL - 0.6, HALL - 0.25, -6.2, -28.2); paint('#77808a'); t.setNormal(0, 1, 0); for (const o of [-9.9, -13.5, -17.2, -20.9, -24.5]) { for (const [p, q] of [[u, o], [u + 6.2, o], [u + 6.2, o - 0.15], [u, o - 0.15]]) at(p, HALL - 0.24, q); t.quad(); } }
    // The gallery: white sheet, a strip of glass along the hall.
    const plane = (hex, p, up = 0) => { const l = Math.hypot(1, 0.34); paint(hex); t.setNormal((nx * 0.34) / l, 1 / l, (-ny * 0.34) / l); for (const [u, o] of p) at(u, lean(o) + up, o); t.quad(); };
    const E = EDGE, B = (u) => [u, 0.03];
    for (const [i, j] of [[1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8]]) plane(SHEET, [E[i], E[j], B(E[j][0]), B(E[i][0])]);
    plane(SHEET, [E[0], E[1], B(E[1][0]), B(E[1][0])]);
    plane('#6f8ba3', [[1, 3.1], [122, 3.1], [122, 0.3], [1, 0.3]], 0.03);
    for (let u = 1; u < 122; u += 2.42) plane('#c9d1d3', [[u, 3.1], [u + 0.12, 3.1], [u + 0.12, 0.3], [u, 0.3]], 0.05);
  },
  /** A wall of the gallery: glass between white posts up to the leaning roof. */
  fairglass({ paint, quad, pane }, _, { ax, ay, ux, uy, L }) {
    const y = (u) => lean((ax + ux * u - CORNER[0]) * RIVER[0] + (ay + uy * u - CORNER[1]) * RIVER[1]) + BASE, n = Math.max(1, Math.round(L / 1.6)), P = (i) => (L * i) / n;
    paint('#59625f'); quad([[0, -0.6], [L, -0.6], [L, 0.35], [0, 0.35]], 0.05);
    for (let i = 0; i < n; i++) { const a = P(i), b = P(i + 1), low = Math.min(y(a), y(b)) - 0.3; pane(a + 0.05, b - 0.05, 0.35, low, 0.05); }
    paint('#c3cac9'); quad([[0, y(0) - 0.35], [L, y(L) - 0.35], [L, y(L)], [0, y(0)]], 0.07);
    paint('#8d9694'); for (let i = 0; i <= n; i++) { const u = Math.min(L - 0.04, Math.max(0.04, P(i))); quad([[u - 0.04, 0.35], [u + 0.04, 0.35], [u + 0.04, y(u)], [u - 0.04, y(u)]], 0.09); }
  },
};

export const LOOKS = {
  fairHall: { style: MODERN, walls: [BRICK], brick: 1, blind: 1, gable: BRICK, plain: 1, shut: 1, roof: 'flat', cap: '#b9bdb8', board: 0.3, deck: [FELT], noPlant: 1, art: [{ kind: 'fairroof', to: RIVER, min: 100 }] },
  fairGallery: { style: MODERN, walls: ['#59625f'], blind: 1, gable: '#59625f', plain: 1, hall: 1, shut: 1, roof: 'flat', cap: '#59625f', board: 0.1, noPlant: 1, art: [{ kind: 'fairglass', skip: [-0.991, -0.1325] }] },
};
export const settle = (buildings) => settlePostwar(buildings, [[1440, -1000, 'fairHall', HALL, 2], [1461, -960, 'fairGallery', 2.9, 2]]);
