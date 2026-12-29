// Pieces of front for Guldheden, drawn with the pens of wall-art.js.
import { tools } from './wall-art.js';

export const GULDHEDEN = {
  /** A glazed double door under a flat roof, `y` metres above the base of the house, where it opens onto a terrace; `m`: its middle, a part of the wall. */
  terracedoor({ paint, flat, pane, box }, { m, y, frame }, { L }) {
    const u = m * L;
    paint(frame); flat(u - 1.05, u + 1.05, y, y + 2.3, 0.05);
    for (const a of [u - 0.97, u + 0.04]) pane(a, a + 0.93, y + 0.1, y + 2.2, 0.06);
    paint(frame); box(u - 1.4, u + 1.4, y + 2.45, y + 2.6, 1.3);
  },
  /** Closed bay windows (burspråk) from the first floor to the eaves, `wide` and `out` metres large, with a window on every floor; `at`: their middles, parts of the wall. */
  burspraak({ paint, flat, pane, box }, { at, wide, out, col, lid }, { L, eaves, floors }) {
    const fh = eaves / floors;
    for (const u of at.map((p) => p * L)) {
      const a = u - wide / 2, b = u + wide / 2;
      paint(col); box(a, b, fh - 0.25, eaves - 0.35, out);
      paint(lid); box(a - 0.06, b + 0.06, eaves - 0.35, eaves - 0.25, out + 0.06);
      for (let k = 1; k < floors; k++) {
        const y = k * fh + 0.85;
        paint('#eceae3'); flat(a + 0.25, b - 0.25, y, y + 1.4, out + 0.02);
        for (const [c, d] of [[a + 0.33, u - 0.04], [u + 0.04, b - 0.33]]) pane(c, d, y + 0.08, y + 1.32, out + 0.03);
      }
    }
  },
  /** `n` bays side by side along the whole wall, each a triangle on the plan whose tip, at `tip` of its width, stands `out` metres before the wall: two walls of glass over a foot of `brick`, under one slope of `copper` from the eaves down to the tip. */
  teeth({ t, at, nx, ny, ux, uy, paint }, { n, out, tip, brick, frame, copper }, w) {
    const { ax, ay, L, eaves, foot } = w, step = L / n, DROP = 0.7, EDGE = 0.12;
    for (let i = 0; i < n; i++) {
      const u0 = i * step, um = u0 + tip * step, u1 = u0 + step;
      for (const [a, p, b, q] of [[u0, 0, um, out], [um, out, u1, 0]]) {
        const l = Math.hypot(b - a, q - p), dx = (b - a) / l, dy = (q - p) / l; // along this wall: so much along the front, so much out of it
        const side = { ...w, ax: ax + ux * a + nx * p, ay: ay + uy * a + ny * p, ux: ux * dx + nx * dy, uy: uy * dx + ny * dy, L: l }, pen = tools(t, side);
        const top = (s) => eaves - EDGE - DROP * (p + (q - p) * s) / out; // the copper comes down towards the tip
        pen.brick(brick); pen.quad([[0, foot], [l, foot], [l, top(1)], [0, top(0)]], 0);
        const sill = 0.85, m = 4, wide = (l - 0.5) / m, y1 = eaves - EDGE - DROP - 0.12;
        pen.paint(frame); pen.flat(0.2, l - 0.2, sill, y1, 0.02);
        for (let k = 0; k < m; k++) pen.pane(0.25 + k * wide + 0.05, 0.25 + (k + 1) * wide - 0.05, sill + 0.08, y1 - 0.08, 0.03);
      }
      const len = Math.hypot(out, DROP), y = eaves - EDGE;
      paint(copper); t.setNormal((nx * DROP) / len, out / len, (-ny * DROP) / len);
      at(u0, y + 0.1, 0); at(um, y + 0.1 - DROP * 1.1, out * 1.1); at(um, y + 0.1 - DROP * 1.1, out * 1.1); at(u1, y + 0.1, 0); t.quad();
      t.setNormal(nx, 0, -ny); at(u0, y - 0.02, 0.02); at(um, y - DROP * 1.1 - 0.02, out * 1.1); at(um, y + 0.1 - DROP * 1.1, out * 1.1); at(u0, y + 0.1, 0.02); t.quad();
      at(um, y - DROP * 1.1 - 0.02, out * 1.1); at(u1, y - 0.02, 0.02); at(u1, y + 0.1, 0.02); at(um, y + 0.1 - DROP * 1.1, out * 1.1); t.quad();
    }
  },
};
