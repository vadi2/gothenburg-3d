// Pieces of front for ./drottninggatan.js, drawn with the pens of wall-art.js: flat pillars between the windows and a railing on top of a wall.
export const MOATSIDE = {
  /** Flat pillars `w` wide with a foot and a head, from `from` to `top` metres up, `out` off the wall; `at`: their middles, half a pillar at either end of the wall. */
  posts({ paint, box }, { hex, at, w, from, top, out = 0.16 }, { L }) {
    paint(hex);
    for (const m of at) { const a = Math.max(0, m - w / 2), b = Math.min(L, m + w / 2); box(a, b, from, top, out); box(Math.max(0, a - 0.07), Math.min(L, b + 0.07), top - 0.35, top, out + 0.08); box(Math.max(0, a - 0.05), Math.min(L, b + 0.05), from, from + 0.3, out + 0.05); }
  },
  /** Boxes of glass before the wall, `w` wide and `h` high, one at each of `at` on every one of `heights` (their middles). */
  glassed({ paint, box, pane, cheek }, { at, w, h, heights, frame, out }) {
    for (const m of at) for (const y of heights) {
      const a = m - w / 2, b = m + w / 2, y0 = y - h / 2, y1 = y + h / 2;
      paint(frame); box(a, b, y0, y1, out); for (const [c, d] of [[a + 0.06, m - 0.03], [m + 0.03, b - 0.06]]) pane(c, d, y0 + 0.1, y1 - 0.1, out + 0.015);
      for (const s of [-1, 1]) cheek(s < 0 ? a : b, s, y0 + 0.1, y1 - 0.1, 0.05, out - 0.05);
    }
  },
  /** Gates and doors flat in the wall, from the ground up to `h` metres; `at`: [from, to]. */
  openings({ paint, flat }, { hex, at, h }, { foot }) { paint(hex); for (const [a, b] of at) flat(a, b, foot, h, 0.05); },
  /** A block of stone in the wall, `h` high and `side` wider than the gate on either side, with a round-arched gate `w` wide in it at `m`; `spring`: where its arch begins. */
  stonegate({ paint, box, flat, quad, pane }, { hex, stone, m, w, h, side, spring }, { foot, L, base, gates }) {
    const gate = gates.find((o) => o[0] * L < m && o[1] * L > m), hole = gate ? [gate[0] * L, gate[1] * L, gate[3] - base] : [m, m, spring]; // the passage through the house, cut as a square hole
    const r = w / 2, a = m - r, b = m + r, P = (i) => [m - Math.cos((i / 10) * Math.PI) * r, spring + Math.sin((i / 10) * Math.PI) * r];
    paint(stone); box(a - side, a, foot, h, 0.2); box(b, b + side, foot, h, 0.2); box(a - side - 0.1, b + side + 0.1, h, h + 0.25, 0.35);
    for (let i = 0; i < 10; i++) quad([P(i), P(i + 1), [P(i + 1)[0], h], [P(i)[0], h]], 0.2);
    // Dark wood beside it and glass over it fill the arch, before the frame that extrude.js puts round every passage.
    paint(hex); flat(a, hole[0], foot, spring, 0.08); flat(hole[1], b, foot, spring, 0.08);
    const Y = (u) => spring + Math.sqrt(Math.max(0, r * r - (u - m) ** 2)), U = Array.from({ length: 21 }, (_, i) => a + (w * i) / 20);
    for (let i = 0; i < 20; i++) { const mid = (U[i] + U[i + 1]) / 2, low = mid > hole[0] && mid < hole[1] ? Math.max(spring, hole[2]) : spring, c = Y(U[i]), d = Y(U[i + 1]); if (Math.max(c, d) > low) quad([[U[i], low], [U[i + 1], low], [U[i + 1], Math.max(low, d)], [U[i], Math.max(low, c)]], 0.08); }
    pane(m - r * 0.55, m + r * 0.55, Math.max(spring, hole[2]) + 0.12, spring + r * 0.78, 0.09);
  },
  /** A thin iron railing at the edge of the roof, seen from both sides. */
  toprail({ paint, box, flat, back }, { hex, h = 1 }, { L, eaves }) {
    paint(hex); box(0, L, eaves + h - 0.05, eaves + h, 0.05); back([[L, eaves + h - 0.05], [0, eaves + h - 0.05], [0, eaves + h], [L, eaves + h]], 0);
    for (let u = 0.15; u < L; u += 0.3) { const a = u - 0.015, b = u + 0.015; flat(a, b, eaves, eaves + h, 0.03); back([[b, eaves], [a, eaves], [a, eaves + h], [b, eaves + h]], 0.02); }
  },
};
