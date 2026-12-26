// What stands out from the fronts of kvarteret Renen on Ånäsvägen in Olskroken, drawn with the pens of wall-art.js: docs/reference/olskroken-gardahallen.md, where it is told what is a guess.
import { arch, behind, fan } from './svangatan-art.js';

const WHITE = '#e2ded2', JOINT = '#b9b4a6', TRIM = '#ece8dc', DOOR = '#4a3729', STONE = '#a39e92';

/** Where the points `spots`, [metres east, metres north], lie along this wall, moved to the middle of the nearest window or, with `off` 0, midway between two: metres from its start. Those of other walls fall out. */
const along = ({ ux, uy, nx, ny }, spots, { ax, ay, L, bays }, off = 0.5) => spots.filter(([x, y]) => Math.abs((x - ax) * nx + (y - ay) * ny) < 1.5).map(([x, y]) => (x - ax) * ux + (y - ay) * uy).filter((s) => s > 0 && s < L)
  .map((s) => ((Math.round((s / L) * bays - off) + off) * L) / bays);

/** A balcony with a front of upright boards over `m`, `h` metres to each side, its floor at `y`. */
function balcony({ paint, flat, box }, m, h, y, out) {
  paint(TRIM); box(m - h - 0.05, m + h + 0.05, y - 0.2, y, out + 0.05);
  paint(WHITE); box(m - h, m + h, y, y + 0.95, out, out - 0.06);
  for (const e of [-1, 1]) box(m + e * (h - 0.03) - 0.03, m + e * (h - 0.03) + 0.03, y, y + 0.95, out - 0.06, 0);
  paint(JOINT); for (let u = m - h + 0.13; u < m + h - 0.05; u += 0.13) flat(u, u + 0.02, y + 0.06, y + 0.88, out + 0.006);
  paint(TRIM); box(m - h - 0.05, m + h + 0.05, y + 0.95, y + 1.03, out + 0.04, out - 0.1);
}

/** The door to a balcony at `y` with a window on each side of it, on boards that hide the windows of the wall. */
function way({ paint, flat, pane }, m, h, y, wall) {
  paint(wall); flat(m - h, m + h, y, y + 2.75, 0.03);
  paint(JOINT); for (let u = m - h + 0.1; u < m + h; u += 0.16) flat(u, u + 0.015, y, y + 2.75, 0.036);
  paint(TRIM); flat(m - 0.95, m + 0.95, y, y + 2.2, 0.05);
  pane(m - 0.38, m + 0.38, y + 0.5, y + 2.1, 0.065); for (const e of [-1, 1]) pane(m + e * 0.67 - 0.2, m + e * 0.67 + 0.2, y + 0.75, y + 2.1, 0.065);
}

export const RENEN = {
  /** Two balconies of carved wood one over the other at each of the `spots`, between white posts under a small gable roof in the colour `sheet`, with an arch in it. `wall`: the colour of the boards behind them. */
  carved(pens, { spots, wall, sheet }, w) {
    const { paint, box, quad, at, t, nx, ny } = pens, { eaves, floors } = w, g = eaves / floors, h = 1.3, out = 1.25;
    for (const m of along(pens, spots, w)) {
      for (const k of [1, 2]) { way(pens, m, h, k * g + 0.1, wall); balcony(pens, m, h, k * g + 0.1, out); }
      const foot = eaves - 0.45, top = eaves + 0.75, roofline = (u) => top - (Math.abs(u - m) / (h + 0.25)) * (top - foot);
      paint(TRIM); for (const e of [-1, 1]) {
        const u = m + e * (h - 0.06);
        box(u - 0.06, u + 0.06, g - 0.75, foot + 0.1, out + 0.02, out - 0.1); // posts, down past the lower floor
        for (const y of [g - 0.1, 2 * g - 0.1]) { t.setNormal(pens.ux * e, 0, -pens.uy * e); const p = [[0, y - 0.9], [out, y], [out, y], [0, y - 0.05]]; for (const [d, z] of e > 0 ? [p[1], p[0], p[3], p[2]].reverse() : p) at(u, z, d); t.quad(); } // brackets
      }
      // the gable over them: boards with an arch cut out, and a carved ring in it
      const line = arch(m, foot - 0.3, h - 0.12, 12), front = out + 0.04;
      paint(WHITE); for (let i = 0; i + 1 < line.length; i++) {
        const [a, b] = [line[i], line[i + 1]], y = (p) => Math.min(p[1], roofline(p[0]) - 0.22);
        quad([[a[0], y(a)], [a[0], roofline(a[0])], [b[0], roofline(b[0])], [b[0], y(b)]], front);
      }
      const ends = [[m + h + 0.25, foot], [m, top], [m - h - 0.25, foot]];
      paint(TRIM); for (const e of [0, 1]) { const [a, b] = [ends[e], ends[e + 1]]; quad([[a[0], a[1] - 0.16], [a[0], a[1] + 0.04], [b[0], b[1] + 0.04], [b[0], b[1] - 0.16]], front + 0.16); }
      const roof = ends.map(([u, y]) => [u, y + 0.04]);
      paint(sheet); behind(pens, roof, front + 0.17, -1.6); paint(WHITE); behind(pens, roof.slice().reverse(), front + 0.15, -1.6); // from above, and from below
    }
  },
  /** Small gables over the windows of floor `k`, `bays` counts them from the start of the wall; `y`: how far above that floor. */
  pediments({ paint, quad, box }, { at: bays, k, y: up }, { L, eaves, floors, bays: n }) {
    const y = (k * eaves) / floors + up;
    for (const i of bays) {
      const m = ((i - 0.5) * L) / n;
      paint(TRIM); box(m - 0.85, m + 0.85, y, y + 0.09, 0.2); quad([[m - 0.85, y + 0.09], [m + 0.85, y + 0.09], [m, y + 0.5], [m, y + 0.5]], 0.12);
    }
  },
  /** Two plain balconies at each of the `spots`, over a gateway under an arch. */
  gatewayBalconies(pens, { spots, wall }, w) {
    const { paint, quad } = pens, g = w.eaves / w.floors, h = 1.55;
    for (const m of along(pens, spots, w, 0)) { // two windows make room for them
      for (const k of [1, 2]) {
        way(pens, m, 2.1, k * g + 0.1, wall); balcony(pens, m, h, k * g + 0.1, 1.2);
        paint(DOOR); for (const e of [-1, 1]) for (const s of [0, 1]) quad([[m + e * (h - 0.35), k * g - 0.8], [m + e * (h - 0.35) + 0.1, k * g - 0.8], [m + e * (h - 0.35) + 0.1, k * g - 0.1], [m + e * (h - 0.35), k * g - 0.1]], 0.05 + s * 0.05);
      }
      gateway(pens, m, 1.05, w);
    }
  },
  /** A door under an arch of stone at each of the `spots`. */
  archedDoor(pens, { spots }, w) { for (const m of along(pens, spots, w)) gateway(pens, m, 0.8, w); },
};

/** A gateway of `r` metres to each side of `m` under a round arch, closed with doors of wood. */
function gateway({ paint, flat, quad, pane }, m, r, { L, ground }) {
  const y = ground(m / L), spring = y + 1.75;
  for (const [hex, q, out] of [[STONE, r + 0.22, 0.05], [DOOR, r, 0.07]]) { paint(hex); flat(m - q, m + q, y - 0.1, spring, out); fan(quad, m, spring, arch(m, spring, q), out); }
  for (const e of [-1, 1]) pane(m + e * r * 0.5 - 0.22, m + e * r * 0.5 + 0.22, y + 1.05, spring + 0.1, 0.085);
  paint(STONE); flat(m - 0.02, m + 0.02, y, spring + r, 0.09);
}
