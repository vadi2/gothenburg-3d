// Pieces of front for the works south-west of Grimmered, drawn with the pens of wall-art.js. No photo shows these walls: what each firm has, and its colours, are a guess (docs/reference/grimmered.md).
import { hash01 } from '../../core/geo.js';

const GATES = ['#8f9698', '#b9bdbb', '#5b6f80', '#7b4038', '#c9cbc7'], FRAME = '#50565a';

/** `look` with a front of `units` on the walls of 20 m and more that face one of `sides`: [east, north], and the numbers of the firms to leave out, the first at the left end as seen from outside.
 * The house gets no other door (`shut`): its own gate would stand behind them. */
export const units = (look, ...sides) => ({ ...look, shut: 1, art: sides.map(([east, north, ...without]) => ({ kind: 'units', to: [east, north], min: 20, without })) });

const EVERY = 12.5; // m, a firm

export const WORKS = {
  /** A long hall let out in parts of about EVERY metres: for each firm a folding gate, some two, beside them its door under a small roof, and a low window, all below the row of windows that the wall has. */
  units({ ux, uy, paint, flat, pane, box }, { without }, { ax, ay, L, ground }) {
    const n = Math.max(1, Math.round(L / EVERY)), W = L / n, wide = 3.4, high = 3.2;
    for (let i = 0; i < n; i++) {
      if (without.includes(i)) continue;
      const pick = (k) => hash01(Math.round(ax + ux * i * W) * 7 + Math.round(ay + uy * i * W) * 13 + k * 101), leaf = GATES[Math.floor(pick(1) * GATES.length)];
      const at = (u) => i * W + u, foot = (u) => ground(at(u) / L) - 0.05, gates = pick(2) < 0.35 ? [0.7, 4.7] : [0.7];
      for (const u of gates) {
        const y = foot(u + wide / 2);
        paint(FRAME); flat(at(u - 0.12), at(u + wide + 0.12), y, y + high + 0.12, 0.03);
        paint(leaf); flat(at(u), at(u + wide), y, y + high, 0.05);
        paint(FRAME); for (let k = 1; k < 5; k++) flat(at(u), at(u + wide), y + (high * k) / 5, y + (high * k) / 5 + 0.025, 0.06);
        pane(at(u + 0.5), at(u + wide - 0.5), y + (high * 2) / 5 + 0.12, y + (high * 3) / 5 - 0.08, 0.065);
      }
      const door = gates.at(-1) + wide + 0.9, y = foot(door + 0.5);
      paint(FRAME); flat(at(door - 0.08), at(door + 1.08), y, y + 2.2, 0.03); box(at(door - 0.3), at(door + 1.3), y + 2.4, y + 2.5, 0.9);
      paint(leaf); flat(at(door), at(door + 1), y, y + 2.1, 0.05);
      pane(at(door + 0.2), at(door + 0.8), y + 1, y + 1.9, 0.06);
      const w0 = door + 1.7, w1 = Math.min(W - 0.6, w0 + 3);
      if (w1 - w0 > 1) { paint(FRAME); flat(at(w0 - 0.08), at(w1 + 0.08), y + 0.82, y + 2.18, 0.03); pane(at(w0), at(w1), y + 0.9, y + 2.1, 0.05); }
    }
  },
};
