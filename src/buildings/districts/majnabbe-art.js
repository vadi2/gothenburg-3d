// The ferry terminal at Majnabbe, drawn with the pens of wall-art.js: docs/reference/majnabbe.md.
import { hash01 } from '../../core/geo.js';

const PANEL = '#5a5b5c', JOINT = '#464748', FRAME = '#232527', SHUT = '#3b3c40', TEAL = '#436669', TINTS = ['#43656a', '#507a80', '#618b91', '#38535a'], GREY = '#7d8b94', EDGE = '#b9bab5';

export const MAJNABBE = {
  /** Dark panels with rows of windows, each [from, to: metres up, width, metres from one to the next, one in so many behind a shutter: 0 for none]; `edge`: a pale one along the roof,
   * `gate`: [metres from the start of the wall, width, height] of a roller door. */
  terminalPanels({ paint, flat, pane, box }, { rows, edge, gate }, { L, foot, eaves }) {
    paint(PANEL); flat(0, L, foot, eaves, 0.02);
    paint(JOINT); for (let y = Math.max(0, foot) + 1.25; y < eaves - 0.3; y += 1.25) flat(0, L, y, y + 0.025, 0.028);
    if (edge) { paint(EDGE); box(0, L, eaves - 0.3, eaves + 0.02, 0.12); }
    for (const [y0, y1, w, every, shut] of rows) {
      const n = Math.floor(L / every), step = L / n;
      for (let i = 0; i < n; i++) {
        const a = (i + 0.5) * step - w / 2, b = a + w;
        if (gate && b > gate[0] - 0.3 && a < gate[0] + gate[1] + 0.3 && y0 < gate[2]) continue;
        paint(FRAME); flat(a - 0.08, b + 0.08, y0 - 0.08, y1 + 0.08, 0.04);
        if (shut && i % shut) { paint(SHUT); flat(a, b, y0, y1, 0.055); continue; }
        pane(a, b, y0, y1, 0.055); paint(FRAME); flat((a + b) / 2 - 0.04, (a + b) / 2 + 0.04, y0, y1, 0.07);
      }
    }
    if (gate) {
      const [a, w, h] = gate;
      paint(FRAME); flat(a - 0.12, a + w + 0.12, foot, h + 0.12, 0.05); paint(GREY); flat(a, a + w, foot, h, 0.065);
      paint(FRAME); for (let y = 0.5; y < h; y += 0.5) flat(a, a + w, y, y + 0.03, 0.075);
    }
  },
  /** Glass between dark bars, from `from` to `upto` metres up, or to the roof: panes `wide` by `high` metres, more than half of them blue-green, the others mirror the sky; `door`: metres from the start of the wall to a glazed way in. */
  terminalGlass({ paint, flat, pane, box }, { from = 0, upto, wide, high, door, roof = 0.6 }, { L, foot, eaves }) {
    const top = upto ?? eaves - roof, n = Math.max(1, Math.round(L / wide)), m = Math.max(1, Math.round((top - from) / high));
    for (let i = 0; i < n; i++) {
      const a = (i * L) / n, b = ((i + 1) * L) / n;
      pane(a, b, from || foot, top, 0.05);
      for (let k = 0; k < m; k++) if (hash01(i * 31 + k * 7 + L) < 0.6) { paint(TINTS[Math.floor(hash01(i * 13 + k * 17) * 4)]); flat(a, b, from + (k * (top - from)) / m, from + ((k + 1) * (top - from)) / m, 0.06); }
    }
    if (upto === undefined) { paint(TEAL); flat(0, L, top, eaves, 0.05); }
    paint(FRAME);
    for (let k = 0; k <= m; k++) { const y = from + (k * (top - from)) / m; box(0, L, y - 0.035, y + 0.035, 0.1, 0.05); }
    for (let i = 0; i <= n; i++) { const u = Math.min(L - 0.04, Math.max(0.04, (i * L) / n)); flat(u - 0.04, u + 0.04, from || foot, top, 0.09); }
    if (door !== undefined) { paint(FRAME); box(door - 1.5, door + 1.5, 2.6, 2.85, 1.4); flat(door - 1.2, door + 1.2, foot, 2.6, 0.11); for (const s of [-1.1, 0.05]) pane(door + s, door + s + 1.05, 0.1, 2.5, 0.12); }
  },
  /** A balcony on posts along the wall, its floor `y` metres up and its posts on the roof below at `low`. */
  terminalTerrace({ paint, box }, { y, low }, { L }) {
    const out = 2.6;
    paint(FRAME); box(-0.6, L + 0.6, y - 0.35, y, out);
    for (let i = 0; i <= 6; i++) { const u = 0.2 + (i * (L - 0.4)) / 6; box(u - 0.09, u + 0.09, low, y - 0.35, out - 0.5, out - 0.68); }
    for (const h of [0.35, 0.65, 1]) box(-0.6, L + 0.6, y + h, y + h + 0.045, out, out - 0.045);
    for (let i = 0; i <= 14; i++) { const u = -0.55 + (i * (L + 1.1)) / 14; box(u - 0.02, u + 0.02, y, y + 1, out, out - 0.04); }
  },
};
