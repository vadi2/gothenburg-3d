// The south fronts of the three white houses in a row at Eriksberg: the kind `gallery` of wall-art.js.

const DEEP = 1.5, POST = 0.3, HOME = 6.8, BAY = 3.4; // metres: how far the frame stands out, its uprights, from one screen between homes to the next, from window to window

/** A white frame before the wall, with a balcony from end to end on every floor. The wall behind it is new too, in `wood`; `closed`: a stretch of it, from and to as parts of the length, that is shut up to the frame. */
export function gallery({ paint, flat, pane, box }, { frame, wood, rail, closed }, { L, eaves, floors, foot, base, gates }) {
  const fh = eaves / floors, [c0, c1] = closed.map((s) => s * L), bays = Math.round(L / BAY), bw = L / bays;
  /** Where the wall begins at `u`: over a passage at the top of its opening. */
  const from = (u) => Math.max(foot, ...gates.filter((o) => o[0] * L < u && u < o[1] * L).map((o) => o[3] - base));
  const cuts = [0, ...gates.flatMap((o) => [o[0] * L, o[1] * L]), L].map((u) => Math.min(L, Math.max(0, u))).sort((a, b) => a - b);
  paint(wood); for (let i = 1; i < cuts.length; i++) if (cuts[i] > cuts[i - 1]) flat(cuts[i - 1], cuts[i], from((cuts[i - 1] + cuts[i]) / 2), eaves, 0.03);
  for (let k = 0; k < floors; k++) for (let i = 0; i < bays; i++) {
    const m = (i + 0.5) * bw;
    if ((m > c0 - 1.2 && m < c1 + 1.2) || Math.max(from(m - 1.1), from(m + 1.1)) > k * fh + 0.15) continue;
    pane(m - 1.1, m + 1.1, k * fh + 0.15, k * fh + 2.35, 0.05);
  }
  for (let k = 1; k < floors; k++) {
    const y = k * fh;
    paint(frame); box(0, L, y - 0.2, y + 0.05, DEEP);
    paint(rail); box(POST, L - POST, y + 0.05, y + 1.05, DEEP - 0.06, DEEP - 0.12);
  }
  paint(frame);
  box(0, L, eaves - 0.25, eaves, DEEP);
  for (const u of [0, L - POST]) box(u, u + POST, foot, eaves, DEEP);
  box(c0, c1, foot, eaves, DEEP - 0.02);
  const homes = Math.round(L / HOME);
  for (let i = 1; i < homes; i++) box((i * L) / homes - 0.05, (i * L) / homes + 0.05, foot, eaves, DEEP - 0.15);
}
