// The fronts and the wheel of the violet-brown office house at Södra Vägen and Storgatan, see violet-office.js. Measures in metres, read off a photo; the canopy's are the city's base map's.
import { hash01 } from '../../core/geo.js';

const CORNER = [447.9, -574.2], WHEEL = [449.6, -587.5]; // [east, north]
const SHEET = '#7c6d70', JOINT = '#45363a', DARK = '#29262a', EDGE = '#6f9181', SIGN = '#c4bfb2';
const CANOPY = [3.8, 4.05, 2.05], MEZZANINE = [4.15, 5.5], STOREYS = 6, TOP = 1.15, PITCH = 1.46;

export const VIOLET = {
  /** A whole street front, from the pavement up. `door`: metres from the street corner to a wooden entrance. */
  violetBands({ paint, flat, pane, box }, { door }, { ax, ay, ux, uy, L, foot, eaves }) {
    const first = Math.hypot(ax - CORNER[0], ay - CORNER[1]) < 3, n = Math.round(L / PITCH), s = L / n, m = door && (first ? door : L - door);
    // The shop floor: large panes between slim posts, pale signs above.
    paint(SHEET); flat(0, L, foot, 0.4, 0.05); paint(DARK); flat(0, L, 0.4, 2.95, 0.05); paint(SIGN); box(0, L, 2.95, 3.55, 0.12); paint(DARK); flat(0, L, 3.55, CANOPY[0], 0.05);
    const wide = Math.round(L / 2.3), w = L / wide;
    for (let i = 0; i < wide; i++) if (!m || Math.abs((i + 0.5) * w - m) > w * 0.6) pane(i * w + 0.07, (i + 1) * w - 0.07, 0.46, 2.88, 0.07);
    if (m) { paint('#8d5a34'); flat(m - 1.4, m + 1.4, foot, 2.95, 0.08); for (const k of [-1, 0, 1]) pane(m + k * 0.92 - 0.36, m + k * 0.92 + 0.36, 0.3, 2.25, 0.1); pane(m - 1.28, m + 1.28, 2.4, 2.85, 0.1); }
    const past = CANOPY[2] * 0.8, a = first ? -past : 0, b = first ? L : L + past; // on to where it meets that of the other street
    paint(EDGE); box(a, b, CANOPY[0], CANOPY[1], CANOPY[2]);
    // The low band of larger panes on the canopy, then six storeys.
    paint(DARK); flat(0, L, CANOPY[1], MEZZANINE[1], 0.05); for (let i = 0; i < n; i++) pane(i * s + 0.06, (i + 1) * s - 0.06, MEZZANINE[0], MEZZANINE[1] - 0.07, 0.07);
    const h = (eaves - TOP - MEZZANINE[1]) / STOREYS, glass = h * 0.54;
    for (let k = 0; k < STOREYS; k++) {
      const y0 = MEZZANINE[1] + k * h, y1 = y0 + h - glass, y2 = y0 + h, turn = Math.floor(hash01(k * 7.7 + ax) * 3);
      paint(SHEET); flat(0, L, y0, y1, 0.06); paint(JOINT); flat(0, L, (y0 + y1) / 2 - 0.012, (y0 + y1) / 2 + 0.012, 0.07); for (let i = 1; i < n; i++) flat(i * s - 0.012, i * s + 0.012, y0, y1, 0.07);
      paint(DARK); flat(0, L, y1, y2, 0.05);
      for (let i = 0; i < n; i++) { const l = i * s + 0.24, r = (i + 1) * s - 0.24; if ((i + turn) % 3) pane(l, r, y1 + 0.1, y2 - 0.1, 0.07); else { const q = y2 - glass * 0.38; pane(l, r, y1 + 0.1, q - 0.05, 0.07); pane(l, r, q + 0.05, y2 - 0.1, 0.07); } } // every third has a pane of its own to open at the top
    }
    paint(SHEET); flat(0, L, eaves - TOP, eaves, 0.06); paint(JOINT); flat(0, L, eaves - TOP / 2 - 0.012, eaves - TOP / 2 + 0.012, 0.07); for (let i = 1; i < n; i++) flat(i * s - 0.012, i * s + 0.012, eaves - TOP, eaves, 0.07);
  },
  /** The wheel on the roof: a ring of white boards on spokes and a mast. */
  signWheel({ t, at, nx, ny, paint }, a, { ax, ay, ux, uy, eaves }) {
    const u0 = (WHEEL[0] - ax) * ux + (WHEEL[1] - ay) * uy, d0 = (WHEEL[0] - ax) * nx + (WHEEL[1] - ay) * ny, N = 12, R = 2.1, y0 = eaves + 1.9, y1 = eaves + 3.1;
    const P = (k, r) => [u0 + Math.cos((k / N) * Math.PI * 2) * r, d0 + Math.sin((k / N) * Math.PI * 2) * r], put = (q) => { for (const [u, y, d] of q) at(u, y, d); t.quad(); };
    const out = (k, s) => { const c = Math.cos((k / N) * Math.PI * 2) * s, o = Math.sin((k / N) * Math.PI * 2) * s; t.setNormal(ux * c + nx * o, 0, -(uy * c + ny * o)); };
    const wall = (k0, k1, r, low, high) => { const [p, q] = [P(k0, r), P(k1, r)], f = [[p[0], low, p[1]], [q[0], low, q[1]], [q[0], high, q[1]], [p[0], high, p[1]]]; out((k0 + k1) / 2, 1); put(f.slice().reverse()); return f; };
    paint('#d6d8da'); for (let k = 0; k < N; k++) { const f = wall(k, k + 1, R, y0, y1); out(k + 0.5, -1); put(f); }
    paint('#8b9093'); for (let k = 0; k < N; k += 3) wall(k, k + 3, 0.12, eaves - 0.3, y0 + 0.5); // the mast
    for (let k = 0; k < N; k += 2) { const [e, i] = [P(k, R), P(k, 0.1)], [cu, cd] = [Math.sin((k / N) * Math.PI * 2) * 0.05, -Math.cos((k / N) * Math.PI * 2) * 0.05], q = [[i[0] - cu, y0 + 0.4, i[1] - cd], [e[0] - cu, y0 + 0.05, e[1] - cd], [e[0] + cu, y0 + 0.05, e[1] + cd], [i[0] + cu, y0 + 0.4, i[1] + cd]]; t.setNormal(0, 1, 0); put(q); t.setNormal(0, -1, 0); put(q.slice().reverse()); }
  },
};
