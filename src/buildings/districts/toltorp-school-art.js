// Pieces of front for the red wooden school of 1918 in Toltorp, drawn with the pens of wall-art.js after a photo (docs/reference/toltorp.md).
import { WOOD, F_RAISED } from '../styles.js';

const WHITE = '#e6e4dc', GLASS = '#3f4a50', NO_WINDOWS = 15 << 4;

export const TOLTORP_SCHOOL = {
  /** White boards up the corners of a wooden house and under its eaves, above a stone foot of `foot` metres. None at `joint`, [east, north],
   *  where two walls meet in a straight line. */
  whiteboards({ paint, box, flat }, { foot, joint }, { L, eaves, ax, ay, ux, uy }) {
    paint(WHITE);
    for (const [u, end] of [[0, 0], [L - 0.32, L]]) if (Math.hypot(ax + ux * end - joint[0], ay + uy * end - joint[1]) > 0.5) box(u, u + 0.32, foot, eaves, 0.05);
    box(0, L, eaves - 0.55, eaves, 0.07); flat(0, L, foot, foot + 0.14, 0.06);
  },

  /** The wall towards the yard: bare boards, the two windows of the stairs, the year and a clock, and the porch. Draw it before `whiteboards`. */
  year1918({ t, at, ux, uy, paint, quad, flat, box, pane }, { hex, foot }, { L, eaves, cap }) {
    // Boards over the windows that every wall gets. They lie flat: the shader draws upright ones along its first coordinate, so that is the height here.
    const wall = [[0, foot], [L, foot], [L, eaves], [0, eaves]];
    t.setColor(cap.set(hex)); t.setFac(WOOD | NO_WINDOWS, 0, 1, F_RAISED);
    for (const [u, y] of wall) at(u, y, 0.03, y, 3 + u * 0.1, L, eaves);
    t.quad();

    const window = (a, b, y0, y1, rows) => {
      paint(WHITE); box(a - 0.14, b + 0.14, y0 - 0.14, y1 + 0.14, 0.09);
      pane(a, b, y0, y1, 0.1, GLASS);
      paint(WHITE);
      for (const s of [1 / 3, 2 / 3]) flat(a + (b - a) * s - 0.05, a + (b - a) * s + 0.05, y0, y1, 0.12);
      for (let i = 1; i < rows; i++) { const y = y0 + ((y1 - y0) * i) / rows, half = i * 2 === rows ? 0.06 : 0.02; flat(a, b, y - half, y + half, 0.12); }
    };
    window(0.75, 3.05, 4.95, 7.35, 4);
    window(0.95, 3.05, 8.1, 9.25, 2);

    // The year on its white board, and the clock under it.
    paint(WHITE); box(7.3, 8.75, 7.55, 8.15, 0.1); box(7.55, 8.5, 8.15, 8.27, 0.1);
    paint('#33332f');
    const stroke = (u, y, w, h) => flat(7.62 + u, 7.62 + u + w, 7.67 + y, 7.67 + y + h, 0.11), T = 0.045, H = 0.34, W = 0.19;
    const top = (u) => stroke(u, H - T, W, T), middle = (u) => stroke(u, (H - T) / 2, W, T), low = (u) => stroke(u, 0, W, T), left = (u, y = 0, h = H) => stroke(u, y, T, h), right = (u) => stroke(u + W - T, 0, T, H);
    left(0.06); // 1
    top(0.24); middle(0.24); left(0.24, H / 2, H / 2); right(0.24); // 9
    left(0.6); // 1
    top(0.76); middle(0.76); low(0.76); left(0.76); right(0.76); // 8
    const disc = (r, out) => { const N = 16, p = (i) => [8.03 + Math.cos((i / N) * 2 * Math.PI) * r, 7.02 + Math.sin((i / N) * 2 * Math.PI) * r]; for (let i = 0; i < N / 2; i++) quad([p(i), p(i + 1), p(N - i - 1), p(N - i)], out); };
    paint('#4b4a46'); disc(0.42, 0.1); paint('#efeee8'); disc(0.35, 0.12);
    paint('#2c2c2a'); quad([[8.0, 7.0], [8.03, 6.97], [8.28, 7.13], [8.26, 7.17]], 0.13); quad([[8.0, 7.03], [8.02, 6.98], [8.18, 7.06], [8.17, 7.1]], 0.13);

    // The porch: a white double door between white posts, a red gable over it.
    const a = 0.35, b = 3.45, m = (a + b) / 2, deep = 1.6, h = 2.75, up = 1.05;
    paint(WHITE); box(a, b, 0, h, deep);
    paint(hex); for (const u of [a + 0.42, b - 0.56]) flat(u, u + 0.14, 0.1, h - 0.45, deep + 0.01);
    paint('#d3d2ca'); flat(m - 0.95, m + 0.95, 0.12, h - 0.5, deep + 0.02);
    paint('#8f8e86'); flat(m - 0.015, m + 0.015, 0.12, h - 0.5, deep + 0.03); for (let i = 1; i < 8; i++) if (i !== 4) flat(m - 0.95 + i * 0.2375 - 0.006, m - 0.95 + i * 0.2375 + 0.006, 0.12, h - 0.5, deep + 0.03);
    paint('#6e6b64'); flat(a, b, 0, 0.12, deep + 0.03);
    const e = 0.3, gable = (inset, out) => quad([[a - e + inset * 2.6, h + inset * 0.6], [b + e - inset * 2.6, h + inset * 0.6], [m, h + up - inset], [m, h + up - inset]], out);
    paint(WHITE); box(a - e, b + e, h - 0.16, h, deep + 0.2); gable(0, deep + 0.2);
    paint(hex); gable(0.2, deep + 0.22);
    paint('#c4714c');
    const run = m - a + e, l = Math.hypot(run, up);
    for (const [s, u] of [[-1, a - e], [1, b + e]]) {
      t.setNormal((s * ux * up) / l, run / l, (-s * uy * up) / l);
      const [near, far] = s > 0 ? [deep + 0.26, 0] : [0, deep + 0.26];
      at(u, h, near); at(u, h, far); at(m, h + up + 0.04, far); at(m, h + up + 0.04, near); t.quad();
    }
  },

  /** The entrance of the white house, its middle at `m`: a wooden double door with a light above it, on the ground floor `sill` metres up, and stone steps down from it. */
  schooldoor({ paint, box, flat, pane }, { m, sill }) {
    const half = 0.95, top = sill + 2.35, light = top + 0.7;
    paint('#d9d6cc'); box(m - half - 0.25, m + half + 0.25, sill, light + 0.25, 0.12);
    paint('#5b4433'); flat(m - half, m + half, sill + 0.05, top, 0.14);
    paint('#3c2d22'); flat(m - 0.02, m + 0.02, sill + 0.05, top, 0.15);
    for (const s of [-1, 1]) pane(m + s * 0.5 - 0.27, m + s * 0.5 + 0.27, sill + 1.1, top - 0.2, 0.15, GLASS);
    pane(m - half, m + half, top + 0.12, light, 0.14, GLASS);
    paint('#a5a198');
    for (let i = 0; i < 13; i++) box(m - half - 0.35, m + half + 0.35, sill - 2.6, sill - i * 0.17, 1.3 + i * 0.28);
  },
};
