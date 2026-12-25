// The west front of the margarine works at Olskroken and the clock on the block of 1987, drawn with the pens of wall-art.js: docs/reference/margarine-works.md.
import { clockFace } from './skf-art.js';

const FRAME = '#d9cfb8', STONE = '#8f897d', DOOR = '#6a3428';

export const MARGARINE = {
  /** One gable, from the ground to the ridge. `upper` and `ground`: middles of the windows as parts of the width; `door`: that of a door in an arch of stone; `steps`: how the way up to it runs, 'out' or 'along' the wall;
   * `cellar`: middles of small windows at the foot; `pipe`: 1 for a funnel and a pipe at the left end, in the valley between two roofs; `pitch`: slope of the roof. */
  margarine({ t, at, ux, uy, paint, brick, flat, quad, pane, box }, { wall, upper, ground, door, steps, cellar = [], pipe, pitch }, { L, foot, eaves }) {
    const FLOOR = 1.6, band = 6, tiles = 10.8;
    /** An upright window under a flat arch, `y1` at its sides. */
    const window = (m, w, y0, y1, rise = 0.18) => {
      const arch = (d, out) => quad([[m - w / 2 - d, y1], [m + w / 2 + d, y1], [m + w * 0.22, y1 + rise + d], [m - w * 0.22, y1 + rise + d]], out);
      paint(FRAME); flat(m - w / 2 - 0.08, m + w / 2 + 0.08, y0 - 0.08, y1, 0.04); arch(0.08, 0.04);
      pane(m - w / 2, m + w / 2, y0, y1, 0.055); paint('#3a4144'); arch(0, 0.055);
      const y = y1 - (y1 - y0) * 0.24;
      paint(FRAME); flat(m - 0.035, m + 0.035, y0, y1 + rise, 0.07); flat(m - w / 2, m + w / 2, y - 0.035, y + 0.035, 0.07);
    };
    brick(wall); flat(0, L, foot, eaves, 0.02);
    box(0, L, band - 0.15, band + 0.15, 0.09); // moulded bricks between the floors
    for (const s of cellar) { paint(FRAME); flat(s * L - 0.45, s * L + 0.45, 0.45, 1.05, 0.04); pane(s * L - 0.38, s * L + 0.38, 0.52, 0.98, 0.055); }
    for (const s of ground) window(s * L, 1, FLOOR + 1, FLOOR + 3.3);
    for (const s of upper) window(s * L, 0.95, band + 1.2, band + 3.5);
    paint('#d6d2c4'); box(0, L, tiles, tiles + 0.9, 0.07); // glazed tiles, on which the name stood
    for (const [m, y] of [[-1.05, 13.2], [0, 13.9], [1.05, 13.2]]) window(L / 2 + m, 0.62, 12.2, y, 0.12);
    if (door) {
      const m = door * L, top = FLOOR + 2.3;
      paint(STONE); box(m - 0.95, m + 0.95, FLOOR, top, 0.12); quad([[m - 0.95, top], [m + 0.95, top], [m + 0.5, top + 0.75], [m - 0.5, top + 0.75]], 0.12);
      paint(DOOR); flat(m - 0.62, m + 0.62, FLOOR, top, 0.14); pane(m - 0.6, m + 0.6, top + 0.06, top + 0.3, 0.14);
      paint('#4a231b'); flat(m - 0.02, m + 0.02, FLOOR, top, 0.15);
      // A landing before the door, steps down from it, and a railing of iron.
      const n = 7, rise = FLOOR / n, low = FLOOR - (n - 1) * rise, wide = 1.3, out = steps === 'out';
      paint(STONE); box(m - 0.9, m + 0.9, foot, FLOOR, wide); // the ground falls outwards: one step more that way
      for (let k = 1; k < n + out; k++) if (out) box(m - 0.9, m + 0.9, foot, FLOOR - k * rise, wide + k * 0.3, wide + (k - 1) * 0.3); else box(m + 0.9 + (k - 1) * 0.3, m + 0.9 + k * 0.3, foot, FLOOR - k * rise, wide);
      paint('#1f2122');
      const post = (u, y, o) => box(u - 0.025, u + 0.025, y, y + 0.95, o + 0.025, o - 0.025);
      if (out) for (const u of [m - 0.85, m + 0.85]) { for (let k = 0; k < n; k++) post(u, FLOOR - k * rise, wide + k * 0.3 - 0.15); box(u - 0.025, u + 0.025, FLOOR + 0.92, FLOOR + 0.97, wide, 0.1);
        for (const s of [-1, 1]) { // the rail down along the steps, seen from both sides
          const e = wide + (n - 1) * 0.3, p = [[FLOOR + 0.9, wide], [low + 0.9, e], [low + 0.96, e], [FLOOR + 0.96, wide]];
          t.setNormal(s * ux, 0, -s * uy); for (const [y, o] of s < 0 ? p : p.reverse()) at(u + s * 0.025, y, o); t.quad();
        }
      }
      else {
        for (let k = 0; k < n; k++) post(m + 0.75 + k * 0.3, FLOOR - k * rise, wide - 0.05);
        post(m - 0.85, FLOOR, wide - 0.05); box(m - 0.85, m + 0.8, FLOOR + 0.92, FLOOR + 0.97, wide - 0.02, wide - 0.08);
        quad([[m + 0.75, FLOOR + 0.9], [m + 0.75 + (n - 1) * 0.3, low + 0.9], [m + 0.75 + (n - 1) * 0.3, low + 0.96], [m + 0.75, FLOOR + 0.96]], wide - 0.02);
      }
    }
    // Carved boards along the edge of the roof: a broad one with a row of teeth under it, on brackets.
    const line = (u) => eaves + (L / 2 - Math.abs(u - L / 2)) * pitch, OUT = 0.48;
    paint('#e6e2d6');
    for (const [a, b] of [[0, L / 2], [L / 2, L]]) {
      quad([[a, line(a) - 0.5], [b, line(b) - 0.5], [b, line(b) + 0.06], [a, line(a) + 0.06]], OUT);
      for (let k = 0; k < 9; k++) { const u = a + ((k + 0.3) / 9) * (b - a), v = u + ((b - a) / 9) * 0.55; quad([[u, line(u) - 0.68], [v, line(v) - 0.68], [v, line(v) - 0.5], [u, line(u) - 0.5]], OUT); }
      for (const s of [0.12, 0.5, 0.85]) { const u = a + (b - a) * s; box(u - 0.07, u + 0.07, line(u) - 1.05, line(u) - 0.35, OUT - 0.02); }
    }
    if (pipe) { paint('#6b2a2c'); box(0, 0.24, eaves - 0.75, eaves - 0.1, 0.42, 0.08); box(0.02, 0.14, foot, eaves - 0.7, 0.2, 0.08); }
  },
  /** A round clock on a square of green tiles, `y` metres above the ground and `r` in radius. */
  tileClock(pens, { y, r }, { L }) {
    const m = L / 2, d = r + 0.3;
    pens.paint('#48695a'); pens.flat(m - d, m + d, y - d, y + d, 0.05);
    clockFace(pens, m, y, r);
  },
  /** Stairs behind a strip of glass in small panes, over all floors. */
  glassStrip({ paint, pane, flat }, { frame }, { L, eaves }) {
    const n = Math.round(eaves / 0.62), m = Math.max(2, Math.round(L / 0.6));
    paint(frame); flat(0, L, 0.3, eaves - 0.15, 0.04); pane(0.08, L - 0.08, 0.4, eaves - 0.25, 0.055);
    paint(frame);
    for (let i = 1; i < m; i++) flat((i * L) / m - 0.03, (i * L) / m + 0.03, 0.3, eaves - 0.15, 0.07);
    for (let k = 1; k < n; k++) flat(0, L, 0.3 + (k * (eaves - 0.45)) / n - 0.03, 0.3 + (k * (eaves - 0.45)) / n + 0.03, 0.07);
  },
};
