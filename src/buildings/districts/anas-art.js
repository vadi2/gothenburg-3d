// The carved wooden house of 1905 at the corner of Ånäsvägen and Ejdergatan in Olskroken, drawn with the pens of wall-art.js: docs/reference/margarine-works.md.
import { ROOF_METAL } from '../styles.js';
import { tools } from './wall-art.js';

const BOARDS = '#b39a68', JOINT = '#8f7a4e', WORN = '#94805c', TRIM = '#bfa673', SASH = '#3a2b22', SHEET = '#44484b', ZINC = '#8b8c8a';
const GROUND = 1 / 3; // part of the wall that is the plastered ground floor: the lowest of three, as the shader draws it
const BELT = 0.68;    // m: the belt of upright boards between the ground floor and the windows above
// The roof across a wall, [metres out from it, metres above the eaves]: the steep lower part, then nearly level, back to the slope that the house has from the map.
const EAVES = 0.55, KNEE = [-0.55, 1.8], BACK = [-4, 2.55], BAY_EAVES = 0.45;

/** The two floors of level boards on a wall `L` long: windows at `at` (metres), `w` wide, those of the lower floor under small pediments; belts, and a row of teeth under the lower one. */
function upperFloors({ paint, flat, quad, pane, box }, L, eaves, at, w) {
  const g = eaves * GROUND, storey = (eaves - g) / 2;
  paint(BOARDS); flat(0, L, g - 0.2, eaves, 0.03);
  paint(JOINT); for (let y = g + BELT + 0.3; y < eaves - 0.3; y += 0.22) flat(0, L, y, y + 0.025, 0.034);
  for (let s = 0.15; s < L; s += 0.3) flat(s, s + 0.04, g + 0.16, g + BELT, 0.034);
  paint(WORN); for (let s = 0.7; s + 1.9 < L; s += 3.7) for (let k = 0; k < 3; k++) flat(s + k * 0.3, s + 1.1 + ((k * 7) % 5) * 0.2, g + BELT + 0.03 + k * 0.3, g + BELT + 0.3 + k * 0.3, 0.037); // bare wood in patches
  paint(TRIM);
  for (const y of [g, g + BELT - 0.06, g + storey - 0.05]) box(0, L, y, y + (y === g ? 0.16 : 0.1), 0.12);
  box(0, L, eaves - 0.3, eaves - 0.14, 0.14);
  for (let s = 0.15; s + 0.12 < L; s += 0.36) flat(s, s + 0.14, g - 0.16, g, 0.1);
  for (const m of at) for (const k of [0, 1]) {
    const y0 = g + k * storey + 0.8, y1 = y0 + 1.62, a = m - w / 2, b = m + w / 2;
    paint(TRIM); flat(a - 0.13, b + 0.13, y0 - 0.1, y1 + 0.13, 0.06); box(a - 0.2, b + 0.2, y0 - 0.16, y0 - 0.08, 0.14);
    if (!k) { box(a - 0.2, b + 0.2, y1 + 0.13, y1 + 0.2, 0.16); quad([[a - 0.2, y1 + 0.2], [b + 0.2, y1 + 0.2], [m, y1 + 0.4], [m, y1 + 0.4]], 0.12); }
    paint(SASH); flat(a, b, y0, y1, 0.07); pane(a + 0.07, b - 0.07, y0 + 0.07, y1 - 0.07, 0.08);
    paint(SASH); for (const x of w > 1.5 ? [m - w / 6, m + w / 6] : [m]) flat(x - 0.04, x + 0.04, y0, y1, 0.09);
    flat(a, b, y1 - 0.5, y1 - 0.43, 0.09);
  }
}

/** From `a` to `b`, [east, north]: how far, and the unit vector that way. */
const way = (a, b) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]); return { L, u: [(b[0] - a[0]) / L, (b[1] - a[1]) / L] }; };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

/** Where the lines `d` metres out from the walls along `ring` ([east, north], walls on its left) meet, and its two ends moved out as far. */
export function offset(ring, d) {
  const ways = ring.slice(1).map((b, i) => way(ring[i], b).u);
  return ring.map(([x, y], i) => {
    const [a, b] = [ways[i - 1] ?? ways[i], ways[i] ?? ways[i - 1]], k = d / (1 + a[0] * b[0] + a[1] * b[1]);
    return [x + (a[1] + b[1]) * k, y - (a[0] + b[0]) * k];
  });
}

/** Sheet metal in the colour `hex`, a face anywhere, and a whole bay, for the wall that the pens stand on. */
export function joinery({ t, paint }, { base, cap, eaves }) {
  const g = eaves * GROUND, metal = (hex) => { t.setColor(cap.set(hex)); t.setFac(ROOF_METAL, 7, 0, 0); };
  /** A face through corners [[east, north], height], seen from the side that `see` points to: [east, north, up]. */
  const sheet = (p, see) => {
    const [a, b, , d] = p.map(([[x, y], h]) => [x, h, -y]), u = b.map((v, i) => v - a[i]), v = d.map((e, i) => e - a[i]), n = cross(u, v), across = cross(n, u);
    const l = Math.hypot(...n) || 1, k = l * (dot(n, [see[0], see[2], -see[1]]) < 0 ? -1 : 1), W = Math.hypot(...u) || 1;
    const c = p.map(([[x, y], h]) => { // its seams run square to the first edge
      const q = [x - a[0], h - a[1], -y - a[2]];
      return [x, base + h, -y, dot(q, u) / W, dot(q, across) / (l * W)];
    });
    t.setNormal(n[0] / k, n[1] / k, n[2] / k);
    for (const q of k < 0 ? c.reverse() : c) t.vert(...q, 0, 0);
    t.quad();
  };
  /** The walls of a bay along `plan`, four corners from the house out and back to it, with `at` for the windows of each side, `w` wide; its underside and its eaves. Returns the edge of those. */
  const bay = (plan, at, w, see) => {
    for (let i = 0; i < 3; i++) {
      const [a, b] = [plan[i], plan[i + 1]], { L, u } = way(a, b), face = tools(t, { ax: a[0], ay: a[1], ux: u[0], uy: u[1], base, cap, L, eaves });
      face.paint(BOARDS); face.flat(0, L, g, eaves, 0); // no wall of the house stands behind it
      upperFloors(face, L, eaves, at(L, i), w[i]);
      face.paint(TRIM); for (const x of [0, L - 0.1]) face.flat(x, x + 0.1, g + BELT, eaves, 0.05);
    }
    sheet(plan.map((p) => [p, g]), [0, 0, -1]);
    const lip = offset(plan, BAY_EAVES);
    for (let i = 0; i < 3; i++) {
      paint(TRIM); sheet([[plan[i], eaves - 0.02], [plan[i + 1], eaves - 0.02], [lip[i + 1], eaves - 0.02], [lip[i], eaves - 0.02]], [0, 0, -1]);
      metal(SHEET); sheet([[lip[i], eaves - 0.04], [lip[i + 1], eaves - 0.04], [lip[i + 1], eaves + 0.14], [lip[i], eaves + 0.14]], see);
    }
    return lip;
  };
  return { metal, sheet, bay };
}

export const ANAS = {
  /** A street front with windows at `at`, metres from the corner of the street. `end`: the wall ends at that corner, or it begins there. */
  carvedFront(pens, { at, end }, { L, eaves }) {
    upperFloors(pens, L, eaves, at.map((s) => (end ? L - s : s)), 0.98);
  },
  /** A bay on such a front, `from` and `to` metres from the corner and `out` deep, on brackets, under its part of `bulgingRoof`. With its own wall, or the shops do not see it (overhangs.js). */
  streetBay(pens, { from, to, at, out, end }, w) {
    const { paint, ux, uy, nx, ny } = pens, { eaves } = w, { metal, sheet, bay } = joinery(pens, w), g = eaves * GROUND, L = to - from, see = [nx, ny, 1];
    const P = (s, d) => { const u = end ? w.L - s : s; return [w.ax + ux * u + nx * d, w.ay + uy * u + ny * d]; }, along = (q) => (end ? [-ux * q, -uy * q] : [ux * q, uy * q]);
    const plan = [P(from, 0), P(from, out), P(to, out), P(to, 0)];
    bay(end ? plan.reverse() : plan, (_, k) => (k === 1 ? at.map((s) => (end ? to - s : s - from)) : []), [0.5, 0.98, 0.5], see);
    // Over it the steep part of the roof swells out, narrower on top, with pale edges.
    const o = out + BAY_EAVES, y0 = eaves + 0.14, y1 = eaves + KNEE[1] + 0.06, low = [from - BAY_EAVES, to + BAY_EAVES], high = [from + 0.3, to - 0.3], lid = -1.4, y2 = eaves + KNEE[1] + ((KNEE[0] - lid) / (KNEE[0] - BACK[0])) * (BACK[1] - KNEE[1]);
    metal(SHEET);
    sheet([[P(low[0], o), y0], [P(low[1], o), y0], [P(high[1], -0.15), y1], [P(high[0], -0.15), y1]], see);
    sheet([[P(high[0], -0.15), y1], [P(high[1], -0.15), y1], [P(high[1], lid), y2], [P(high[0], lid), y2]], [0, 0, 1]);
    for (const k of [0, 1]) {
      const q = k ? 1 : -1;
      metal(SHEET); sheet([[P(low[k], o), y0], [P(low[k] + q * 0.1, 0), y0], [P(high[k], -0.75), y1], [P(high[k], -0.15), y1]], [...along(q), 1]);
      metal(ZINC); sheet([[P(low[k], o + 0.02), y0], [P(low[k] - q * 0.14, o + 0.02), y0], [P(high[k] - q * 0.14, -0.13), y1], [P(high[k], -0.13), y1]], see);
    }
    paint(TRIM); // carved brackets under its two ends and its middle
    for (const s of [from + 0.12, from + L / 2, to - 0.12]) {
      for (const q of [-1, 1]) sheet([[P(s + q * 0.06, 0), g - 0.75], [P(s + q * 0.06, out - 0.05), g], [P(s + q * 0.06, 0), g], [P(s + q * 0.06, 0), g]], [...along(q), 0]);
      sheet([[P(s - 0.06, 0), g - 0.75], [P(s + 0.06, 0), g - 0.75], [P(s + 0.06, out - 0.05), g], [P(s - 0.06, out - 0.05), g]], [nx, ny, -1]);
    }
  },
  /**
   * The bay on the wall that cuts the corner, and the roof along all three walls. `ring`: [east, north] of the walls from joint to joint, this one in the middle.
   * `corner`: its bay, [half its width at the wall, and in front, how far out]. `strips`: [wall in the ring, metres from the corner] of the fire walls, under pale sheet.
   * `spire`: a blunt pyramid of grey sheet, its side below and on top, and its height.
   */
  bulgingRoof(pens, { ring, corner: [wide, front, deep], strips, spire: [side, top, up] }, w) {
    const { paint, box } = pens, { eaves, foot } = w, { metal, sheet, bay } = joinery(pens, w), middle = ring.length / 2;
    /** Wall `i` of the ring: a point `s` metres from the corner and `d` out, and the way out. */
    const wall = (i) => {
      const [a, b] = [ring[i], ring[i + 1]], { L, u } = way(a, b), n = [u[1], -u[0]], back = i < middle - 1, o = back ? b : a, q = back ? -1 : 1;
      return { L, n, at: (s, d) => [o[0] + u[0] * q * s + n[0] * d, o[1] + u[1] * q * s + n[1] * d] };
    };
    // From the house's own eaves out, up the gutter, up the steep part, and back.
    const lines = [[0.4, -0.22], [EAVES, -0.22], [EAVES, 0.05], KNEE, BACK].map(([d, y]) => offset(ring, d).map((p) => [p, eaves + y]));
    metal(SHEET);
    for (let k = 0; k < 4; k++) for (let i = 0; i + 1 < ring.length; i++) sheet([lines[k][i], lines[k][i + 1], lines[k + 1][i + 1], lines[k + 1][i]], k ? [...wall(i).n, 1] : [0, 0, -1]);
    for (const e of [0, ring.length - 1]) for (const q of [1, -1]) { // its ends, over the lower roofs of the neighbours
      const { u } = e ? way(ring[e - 1], ring[e]) : way(ring[0], ring[1]);
      sheet([lines[2][e], lines[3][e], lines[4][e], [lines[4][e][0], eaves + 0.05]], [u[0] * q, u[1] * q, 0]);
    }
    metal(ZINC);
    for (const [i, s] of strips) {
      const { at, n } = wall(i);
      for (const [[d, y], [e, z]] of [[[EAVES, 0.05], KNEE], [KNEE, BACK]]) sheet([[at(s - 0.17, d + 0.08), eaves + y + 0.08], [at(s + 0.17, d + 0.08), eaves + y + 0.08], [at(s + 0.17, e + 0.08), eaves + z + 0.08], [at(s - 0.17, e + 0.08), eaves + z + 0.08]], [...n, 1]);
    }
    // The bay on the corner, and the spire that stands on it.
    const { at: P, n, L } = wall(middle - 1), m = L / 2, see = [...n, 1];
    upperFloors(pens, L, eaves, [], 0);
    const lip = bay([P(m - wide, 0), P(m - front, deep), P(m + front, deep), P(m + wide, 0)], (l) => [l / 2], [0.42, 1.65, 0.42], see);
    const knee = [P(m - wide, -0.3), P(m - front, 0), P(m + front, 0), P(m + wide, -0.3)], y0 = eaves + 0.14, y1 = eaves + 1.3;
    metal(SHEET); for (let i = 0; i < 3; i++) sheet([[lip[i], y0], [lip[i + 1], y0], [knee[i + 1], y1], [knee[i], y1]], see);
    sheet(knee.map((p) => [p, y1]), [0, 0, 1]);
    const square = (r) => [[-r, r], [r, r], [r, -r], [-r, -r]].map(([s, o]) => P(m + s, o + deep + 0.12 - side / 2)), low = square(side / 2), high = square(top / 2), y = eaves + 0.3;
    metal(ZINC);
    for (let i = 0; i < 4; i++) { const k = (i + 1) % 4, c = [0, 1].map((j) => low[i][j] + low[k][j] - low[0][j] - low[2][j]); sheet([[low[i], y], [low[k], y], [high[k], y + up], [high[i], y + up]], [...c, 0.1]); }
    sheet(high.map((p) => [p, y + up]), [0, 0, 1]);
    paint(SASH); for (const s of [0.12, L - 0.22]) box(s, s + 0.1, foot, eaves, 0.13); // downpipes where it meets the streets
  },
};
