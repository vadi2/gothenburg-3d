// The carved wooden house of 1905 at the corner of Ånäsvägen and Ejdergatan in Olskroken, drawn with the pens of wall-art.js: docs/reference/margarine-works.md.
import { tools } from './wall-art.js';

const BOARDS = '#b39a68', JOINT = '#8f7a4e', WORN = '#94805c', TRIM = '#bfa673', SASH = '#3a2b22', SHEET = '#3d3d3c', ZINC = '#8b8c8a';
const GROUND = 0.4; // part of the wall that is the plastered ground floor

/** The two floors of level boards on a wall `L` long: windows at `at` (metres), `w` wide, those of the lower floor under small pediments; teeth, belts and brackets. */
function upperFloors({ paint, flat, quad, pane, box }, L, eaves, at, w) {
  const g = eaves * GROUND, storey = (eaves - g) / 2;
  paint(BOARDS); flat(0, L, g, eaves, 0.03);
  paint(JOINT); for (let y = g + 0.5; y < eaves - 0.3; y += 0.3) flat(0, L, y, y + 0.025, 0.034);
  paint(WORN); for (let s = 0.7; s + 1 < L; s += 3.7) for (let k = 0; k < 3; k++) flat(s + k * 0.3, s + 1.1 + ((k * 7) % 5) * 0.2, g + 0.53 + k * 0.3, g + 0.8 + k * 0.3, 0.037); // paint gone under the windows
  paint(TRIM);
  for (const y of [g, g + storey - 0.05]) box(0, L, y, y + 0.16, 0.12);
  box(0, L, eaves - 0.3, eaves - 0.14, 0.14);
  for (let s = 0.15; s + 0.12 < L; s += 0.36) flat(s, s + 0.14, g - 0.16, g, 0.1);
  for (const m of at) for (const k of [0, 1]) {
    const y0 = g + k * storey + 0.72, y1 = y0 + 1.62, a = m - w / 2, b = m + w / 2;
    paint(TRIM); flat(a - 0.13, b + 0.13, y0 - 0.1, y1 + 0.13, 0.06); box(a - 0.2, b + 0.2, y0 - 0.16, y0 - 0.08, 0.14);
    if (!k) { box(a - 0.2, b + 0.2, y1 + 0.13, y1 + 0.2, 0.16); quad([[a - 0.2, y1 + 0.2], [b + 0.2, y1 + 0.2], [m, y1 + 0.46], [m, y1 + 0.46]], 0.12); }
    paint(SASH); flat(a, b, y0, y1, 0.07); pane(a + 0.07, b - 0.07, y0 + 0.07, y1 - 0.07, 0.08);
    paint(SASH); flat(m - 0.04, m + 0.04, y0, y1, 0.09); flat(a, b, y1 - 0.5, y1 - 0.43, 0.09);
  }
}

export const ANAS = {
  /** A street front with a window about every `every` metres; `corner`: a point [east, north], nothing within `clear` metres of it, where the bay stands. */
  carvedFront(pens, { corner, clear, every }, { ax, ay, L, eaves }) {
    const n = Math.round(L / every), at = [];
    for (let i = 0; i < n; i++) { const m = ((i + 0.5) * L) / n; if (Math.hypot(ax + pens.ux * m - corner[0], ay + pens.uy * m - corner[1]) > clear) at.push(m); }
    upperFloors(pens, L, eaves, at, 1.02);
  },
  /** The bay over two floors round the cut corner. `plan`: its corners [east, north], first and last on the walls, counted the way the walls run; `inner`: those of its roof further in. On top a blunt pyramid of grey sheet. */
  cornerBay(pens, { plan, inner, spire: [side, top, up] }, w) {
    const { t, paint } = pens, { base, cap, eaves } = w, g = eaves * GROUND, end = plan.at(-1), run = (end[0] - plan[0][0]) * pens.ux + (end[1] - plan[0][1]) * pens.uy > 0 ? 1 : -1;
    const P = run > 0 ? plan : [...plan].reverse(), I = run > 0 ? inner : [...inner].reverse();
    const point = ([x, y], h) => t.vert(x, base + h, -y, 1, 1, 2, 9);
    /** Four corners [place, height] in the order of the walls, seen from outside or from below. */
    const sheet = (p) => { const [a, b, , d] = p.map(([[x, y], h]) => [x, h, -y]), u = b.map((v, i) => v - a[i]), v = d.map((e, i) => e - a[i]), n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], k = Math.hypot(...n) || 1; t.setNormal(n[0] / k, n[1] / k, n[2] / k); for (const [q, h] of p) point(q, h); t.quad(); };
    const mid = P.reduce((s, p) => [s[0] + p[0] / P.length, s[1] + p[1] / P.length], [0, 0]);
    for (let i = 0; i + 1 < P.length; i++) {
      const [a, b] = [P[i], P[i + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), face = tools(t, { ax: a[0], ay: a[1], ux: (b[0] - a[0]) / L, uy: (b[1] - a[1]) / L, base, cap, L, eaves });
      upperFloors(face, L, eaves, L > 3 ? [L / 2] : [], i === (P.length - 2) / 2 ? 1.6 : 0.95);
      paint(TRIM); sheet([[b, g], [a, g], [mid, g], [mid, g]]);
      paint(SHEET); sheet([[a, eaves], [b, eaves], [I[i + 1], eaves + 1.5], [I[i], eaves + 1.5]]);
    }
    // The spire, square, one side along the cut corner.
    const u = [pens.ux, pens.uy], n = [pens.nx, pens.ny], m = [w.ax + (u[0] * w.L) / 2, w.ay + (u[1] * w.L) / 2], ring = (r, back) => [[-r, r], [r, r], [r, -r], [-r, -r]].map(([s, o]) => [m[0] + u[0] * s + n[0] * (o - back), m[1] + u[1] * s + n[1] * (o - back)]);
    const low = ring(side / 2, 1), high = ring(top / 2, 1), y0 = eaves + 0.3;
    paint(ZINC);
    for (let i = 0; i < 4; i++) { const k = (i + 1) % 4; sheet([[low[i], y0], [low[k], y0], [high[k], y0 + up], [high[i], y0 + up]]); }
    sheet([[high[0], y0 + up], [high[1], y0 + up], [high[2], y0 + up], [high[3], y0 + up]]);
  },
};
