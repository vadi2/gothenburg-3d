// The street front of the brick flats at Klippan, Karl Johansgatan 124. The city's survey gives the outline of what stands out from the wall and how high it is: three portals of 5 m
// by 0.9 m, about 3.2 m high, and between them two pairs of bays, wedges that begin flush with the wall and end 0.6 m before it. The materials are from a photo of 2017 described in
// docs/reference/klippan-karl-johansgatan-hotel.md: frames of bare concrete with glass doors in black bars, bays in grey-green zinc with upright seams.
// Not known: where the bays begin (drawn from the first floor up) and how their windows sit. Metres along the wall from its southern corner, and up from the ground before it.
import { tools } from './wall-art.js';

const PORTALS = [[6.4, 11.2], [22.6, 28.1], [39.5, 44.3]], BAYS = [[14.4, 16.9, 1], [17.2, 19.7, 0], [31, 33.5, 1], [33.9, 36.3, 0]]; // 1: the far end is flush with the wall
const DEEP = 0.86, HIGH = 3.2, OUT = 0.62, SURVEYED = 50.6;
const CONCRETE = '#a7a6a0', BLACK = '#1d1f20', ZINC = '#4d5e63', SEAM = '#415156', LIT = '#5a5548';

export const KLIPPAN_FRONT = {
  klippanFront({ t, at, paint, plaster, flat, pane, box, ux, uy, nx, ny }, _, w) {
    const { ground, L, eaves } = w;
    const k = L / SURVEYED;
    for (const [from, upto] of PORTALS) {
      const a = from * k, b = upto * k, low = Math.min(ground(a / L), ground(b / L)) - 0.1, sill = Math.max(ground(a / L), ground(b / L)), top = sill + HIGH, post = 0.45;
      plaster(CONCRETE); box(a, a + post, low, top, DEEP); box(b - post, b, low, top, DEEP); box(a, b, top - 0.4, top, DEEP + 0.01);
      const l = a + post, r = b - post, wide = (r - l) / 4, back = DEEP - 0.45;
      paint(BLACK); flat(l, r, low, top - 0.4, back);
      for (let i = 0; i < 4; i++) pane(l + i * wide + 0.05, l + (i + 1) * wide - 0.05, sill + 0.1, top - 0.48, back + 0.02, LIT);
    }
    for (const [from, upto, flush] of BAYS) {
      const a = from * k, b = upto * k, low = Math.max(ground(a / L), ground(b / L)) + HIGH - 0.1, top = eaves - 0.12;
      const [o0, o1] = flush ? [OUT, 0.03] : [0.03, OUT], long = Math.hypot(b - a, OUT), dx = (b - a) / long, dn = (o1 - o0) / long;
      // The slanting face is a wall of its own for the pens.
      const face = tools(t, { ...w, ax: w.ax + ux * a + nx * o0, ay: w.ay + uy * a + ny * o0, ux: ux * dx + nx * dn, uy: uy * dx + ny * dn, L: long });
      paint(ZINC); face.flat(0, long, low, top, 0);
      paint(SEAM); for (let s = 0.5; s < long - 0.1; s += 0.5) face.flat(s - 0.02, s + 0.02, low, top, 0.015);
      t.setNormal(flush ? -ux : ux, 0, flush ? uy : -uy); // its end, and then its lid and its underside
      const end = flush ? a : b, [p, q] = flush ? [0, OUT] : [OUT, 0];
      at(end, low, p); at(end, low, q); at(end, top, q); at(end, top, p); t.quad();
      t.setNormal(0, 1, 0); at(a, top, o0); at(b, top, o1); at(b, top, 0); at(a, top, 0); t.quad();
      t.setNormal(0, -1, 0); at(b, low, o1); at(a, low, o0); at(a, low, 0); at(b, low, 0); t.quad();
      const floors = Math.max(1, Math.round((top - low) / 2.9)), fh = (top - low) / floors, m = long / 2; // a tall window on each floor
      for (let f = 0; f < floors; f++) {
        const y0 = low + f * fh + 0.35, y1 = y0 + fh - 0.75;
        paint(BLACK); face.flat(m - 0.72, m + 0.72, y0, y1, 0.03);
        face.pane(m - 0.65, m - 0.03, y0 + 0.07, y1 - 0.07, 0.045); face.pane(m + 0.03, m + 0.65, y0 + 0.07, y1 - 0.07, 0.045);
      }
    }
  },
};
