// A round corner tower drawn whole, for Wijkska huset at Lilla Torget: grooved floors, tall arched windows, an iron balcony round it and a roof like a flat hat.
import { MODERN } from '../styles.js';

export const HAMNKANAL = {
  /** `c`: its middle, [east, north], `r` its radius; 16 flat sides, windows on the odd ones: `rows` of { y: sill, h, w, arch }; `grooves`: [from, to] in `line`; `ledges`: [y, height, out];
   * `balcony`: height of its floor; `top`: where the brim starts, `brim` metres wide, under a low cone of `sheet`. */
  rotunda({ t, at: put, ux, uy, nx, ny, paint }, { c, r, wall, line, frame, iron, sheet, rows, grooves, ledges, balcony, top, brim }, { ax, ay, cap }) {
    const n = 16, step = (2 * Math.PI) / n, dx = c[0] - ax, dy = c[1] - ay, u0 = dx * ux + dy * uy, o0 = dx * nx + dy * ny;
    let room = null; // [sill, height, half the width] while glass is drawn: it shows a room, and has to know where in the window it is, as `pane` in wall-art.js
    const seen = (s, y) => (room ? [1.5 + (1.2 * s) / room[2], 0.6 + (1.8 * (y - room[0])) / room[1], 3, 3] : []);
    // The side whose middle looks towards angle `a` (0 east, a quarter turn north); `s` metres along it to the left, seen from outside to the right.
    const way = (a) => { const x = Math.cos(a), y = Math.sin(a); return { u: x * ux + y * uy, o: x * nx + y * ny, tu: -y * ux + x * uy, to: -y * nx + x * ny, x, y }; };
    const flat = (a, s0, s1, y0, y1, d) => { const w = way(a); t.setNormal(w.x, 0, -w.y); for (const [s, y] of [[s0, y0], [s1, y0], [s1, y1], [s0, y1]]) put(u0 + w.u * d + w.tu * s, y, o0 + w.o * d + w.to * s, ...seen(s, y)); t.quad(); };
    // All the way round between two circles; `v`: how far it looks up, `inner`: seen from inside.
    const round = (r0, y0, r1, y1, v = 0, inner) => {
      for (let i = 0; i < n; i++) {
        const a = (i + 0.5) * step, w = way(a), h = Math.sqrt(1 - v * v) * (inner ? -1 : 1), p = way(a - step / 2), q = way(a + step / 2), k = Math.cos(step / 2);
        t.setNormal(w.x * h, v, -w.y * h);
        const z = [[p, r0, y0], [q, r0, y0], [q, r1, y1], [p, r1, y1]]; for (const [g, d, y] of inner ? z.reverse() : z) put(u0 + (g.u * d) / k, y, o0 + (g.o * d) / k); t.quad();
      }
    };
    const band = (y, h, d) => { round(r + d, y, r + d, y + h); round(r + d, y + h, r, y + h, 1); round(r, y, r + d, y, -1); };
    paint(wall); round(r, -1, r, top);
    for (const [y, h, d] of ledges) band(y, h, d);
    paint(line); for (let y = grooves[0]; y < grooves[1]; y += 0.62) round(r + 0.01, y, r + 0.01, y + 0.04);
    const glass = () => { t.setColor(cap.set('#3a4144')); t.setFac(MODERN, 200, 1, 0); };
    for (const { y, h, w, arch } of rows) for (let i = 0; i < 8; i++) {
      const a = (2 * i + 0.5) * step, b = w / 2, y1 = y + h;
      const pane = (e, d) => {
        flat(a, -b - e, b + e, y - e, arch ? y1 : y1 + e, d);
        if (!arch) return;
        const g = way(a), P = (k) => [Math.cos((k * Math.PI) / 8) * (b + e), y1 + Math.sin((k * Math.PI) / 8) * (b + e)]; t.setNormal(g.x, 0, -g.y);
        for (let k = 0; k < 4; k++) { for (const [s, v] of [P(8 - k), P(k), P(k + 1), P(7 - k)]) put(u0 + g.u * d + g.tu * s, v, o0 + g.o * d + g.to * s, ...seen(s, v)); t.quad(); }
      };
      paint(wall); pane(0.2, r + 0.03); paint(frame); pane(0.02, r + 0.045); glass(); room = [y, h + (arch ? b : 0), b]; pane(-0.08, r + 0.06); room = null;
      paint(frame); flat(a, -0.035, 0.035, y, arch ? y1 + b - 0.05 : y1, r + 0.075); for (const v of [0.4, 0.8]) flat(a, -b, b, y + h * v - 0.03, y + h * v + 0.03, r + 0.08);
      paint(wall); flat(a, -b - 0.2, b + 0.2, y - 0.2, y - 0.06, r + 0.09);
    }
    const R = r + 0.95; paint(iron); round(r, balcony - 0.14, R, balcony - 0.14, -1); round(R, balcony - 0.14, R, balcony); round(R, balcony, r, balcony, 1);
    for (const [y, h] of [[0.12, 0.05], [0.95, 0.06]]) { round(R, balcony + y, R, balcony + y + h); round(R - 0.04, balcony + y, R - 0.04, balcony + y + h, 0, 1); round(R, balcony + y + h, R - 0.04, balcony + y + h, 1); }
    for (let i = 0; i < n; i++) for (let k = -2; k <= 2; k++) { const s = (k * R * step) / 5; flat((i + 0.5) * step, s - 0.02, s + 0.02, balcony, balcony + 0.95, R - 0.01); }
    // The brim, pale below and copper on top, and the knob.
    paint(wall); round(r, top - 0.5, r + 0.15, top - 0.25, -0.5); round(r + 0.15, top - 0.25, r + brim, top + 0.1, -0.95); round(r + brim, top + 0.1, r + brim + 0.06, top + 0.32, -0.2);
    paint(sheet); round(r + brim + 0.06, top + 0.32, 0.25, top + 1.3, 0.97); round(0.25, top + 1.3, 0.12, top + 1.9, 0.2); round(0.12, top + 1.9, 0.01, top + 2.3, 0.3);
  },
  /** A little house of glass standing on the ridge, `back` metres in from the wall: `w` wide and deep, `y` to `y + h` above the eaves, under a pointed cap. */
  lantern({ t, at: put, ux, uy, nx, ny, paint }, { hex, glass, m, back, w, y, h, tip }, { eaves }) {
    const y0 = eaves + y, y1 = y0 + h, q = w / 2;
    for (const [du, dn] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) {
      const at = (s, d, v) => put(m + du * d + dn * s, v, -back + dn * d - du * s), face = (s0, s1, y2, y3, d) => { t.setNormal(ux * du + nx * dn, 0, -(uy * du + ny * dn)); at(s0, d, y2); at(s1, d, y2); at(s1, d, y3); at(s0, d, y3); t.quad(); };
      paint(hex); face(-q, q, y0, y1, q); paint(glass); for (const s of [-0.25, 0.25]) face((s - 0.18) * w, (s + 0.18) * w, y1 - 1.15, y1 - 0.2, q + 0.02);
      const k = Math.hypot(tip, q + 0.2), c = tip / k; paint(hex); t.setNormal((ux * du + nx * dn) * c, (q + 0.2) / k, -(uy * du + ny * dn) * c); at(-q - 0.2, q + 0.2, y1); at(q + 0.2, q + 0.2, y1); at(0.02, 0.02, y1 + tip); at(-0.02, 0.02, y1 + tip); t.quad();
    }
    t.setNormal(0, -1, 0); for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) put(m + a * (q + 0.2), y1, -back + b * (q + 0.2)); t.quad();
  },
};
