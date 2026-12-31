// The fronts of halls that trams and trains drive into, drawn with the pens of wall-art.js: a gate where each track meets the wall. docs/reference/depots.md
import { hash01 } from '../../core/geo.js';

const FRAME = '#50565a', STEEL = '#84898b', GLASS = ['#30383d', '#363f44', '#3d474c'], LINE = 0.012; // half the width of a joint, m
const DOOR = [0.5, 2.1]; // half the width and the height of a door for people

export const DEPOT = {
  /** A smooth wall in slabs of `slab` metres with a folding gate over every track. `tracks`: where they meet the walls of this house, [x east, z south]; a wall without any gets `slits`: every so many metres
   * a pair of tall narrow windows, or stays as it is. `hex`: the gates' colour, `w`, `h`: their size at most, `bricks`: the wall is of brick, `ends`: the colour of the strip on both outer corners of a long side without tracks. */
  trackGates({ paint, plaster, brick, quad, flat, pane, box }, { tracks, wall, bricks, hex, w = 3.8, h = 5.2, slab = 6, slits, ends }, { ax, ay, ux, uy, L, foot, eaves, ground, turns }) {
    const gates = [];
    for (const [x, z] of tracks) {
      const dx = x - ax, dy = -z - ay, u = dx * ux + dy * uy;
      if (Math.abs(dx * uy - dy * ux) < 1 && u > 1.5 && u < L - 1.5) gates.push({ u });
    }
    gates.sort((a, b) => a.u - b.u);
    if (!gates.length && !slits) {
      if (ends && L > 60) { paint(ends); [[0, 4.5], [L - 4.5, L]].forEach(([a, b], i) => { if (turns[i]) box(a, b, foot, eaves - 0.2, 0.5); }); }
      return;
    }
    gates.forEach((g, i) => { // no wider than leaves half a metre of wall beside the next one
      g.half = Math.min(w, g.u - (gates[i - 1]?.u ?? -9) - 0.5, (gates[i + 1]?.u ?? L + 9) - g.u - 0.5, 2 * g.u - 0.6, 2 * (L - g.u) - 0.6) / 2;
      g.y0 = ground(g.u / L); g.y1 = Math.min(g.y0 + h, eaves - 0.6);
    });
    (bricks ? brick : plaster)(wall); flat(0, L, foot, eaves, 0.02);
    paint('#8b8e8c');
    if (!bricks) for (let k = 1, n = Math.round(L / slab); k < n; k++) {
      const u = (k * L) / n, g = gates.find((q) => Math.abs(q.u - u) < q.half + 0.3);
      flat(u - LINE, u + LINE, g ? g.y1 + 0.3 : foot, eaves, 0.025);
    }
    if (!gates.length) {
      for (let k = 0, n = Math.floor(L / slits); k < n; k++) for (const s of [-0.9, 0.9]) {
        const m = ((k + 0.5) * L) / n + s, y0 = ground(m / L) + 1.1, y1 = eaves - 1.6;
        paint(FRAME); flat(m - 0.42, m + 0.42, y0 - 0.07, y1 + 0.07, 0.03); pane(m - 0.35, m + 0.35, y0, y1, 0.04);
        paint(FRAME); for (let y = y0 + 1.3; y < y1 - 0.5; y += 1.3) flat(m - 0.35, m + 0.35, y - 0.03, y + 0.03, 0.05);
      }
      return;
    }
    for (const { u, half, y0, y1 } of gates) {
      const a = u - half, b = u + half, leaf = (2 * half) / 4, row = (y1 - y0) / 6;
      paint(hex); flat(a, b, y0 - 0.4, y1, 0.03);
      for (let i = 0; i < 4; i++) for (let k = 2; k < 5; k++) { // three rows of glass, as in most such gates; behind them the dark hall, the sky a little in some
        paint(GLASS[Math.floor(hash01(u * 3 + i * 7 + k * 13) * GLASS.length)]); flat(a + i * leaf + 0.13, a + (i + 1) * leaf - 0.13, y0 + k * row + 0.06, y0 + (k + 1) * row - 0.06, 0.04);
      }
      paint('#2c3033'); for (let i = 1; i < 4; i++) flat(a + i * leaf - 0.02, a + i * leaf + 0.02, y0, y1, 0.045);
      paint('#33373a'); flat(a, b, y0 - 0.4, y0 + 0.1, 0.045); // the rubber at the foot
      paint(FRAME); box(a - 0.14, a, y0 - 0.4, y1 + 0.14, 0.1); box(b, b + 0.14, y0 - 0.4, y1 + 0.14, 0.1); box(a, b, y1, y1 + 0.14, 0.1);
      if (y1 + 0.78 > eaves - 0.4) continue; // no room for a signal under the eaves
      paint('#2c3033'); box(u - 0.13, u + 0.13, y1 + 0.3, y1 + 0.78, 0.22);
      paint('#5fae6b'); flat(u - 0.07, u + 0.07, y1 + 0.38, y1 + 0.52, 0.23);
    }
    paint('#8f8f8a'); // the plinth, between the gates
    for (let i = 0; i <= gates.length; i++) {
      const p = gates[i - 1], q = gates[i], a = p ? p.u + p.half + 0.14 : 0, b = q ? q.u - q.half - 0.14 : L;
      if (b > a) quad([[a, foot], [b, foot], [b, ground(b / L) + 0.45], [a, ground(a / L) + 0.45]], 0.028);
    }
    // A door for people in the widest piece of wall between two gates.
    let best = null;
    for (let i = 1; i < gates.length; i++) { const p = gates[i - 1], q = gates[i], gap = q.u - q.half - p.u - p.half; if (gap > 2 && gap > (best?.gap ?? 0)) best = { gap, u: (p.u + p.half + q.u - q.half) / 2 }; }
    if (!best) return;
    const m = best.u, y = ground(m / L);
    paint(FRAME); flat(m - DOOR[0] - 0.07, m + DOOR[0] + 0.07, y - 0.3, y + DOOR[1] + 0.07, 0.03);
    paint(STEEL); flat(m - DOOR[0], m + DOOR[0], y, y + DOOR[1], 0.04);
    paint('#e9e6da'); box(m - 0.15, m + 0.15, y + DOOR[1] + 0.3, y + DOOR[1] + 0.42, 0.2); // the lamp over it
  },
};
