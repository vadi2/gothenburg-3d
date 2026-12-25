// The south fronts of the three white houses in a row at Eriksberg: the kind `gallery` of wall-art.js.

const DEEP = 1.5, POST = 0.3, HOME = 6.8, BAY = 3.4; // metres: how far the frame stands out, its uprights, from one screen between homes to the next, from window to window

/** A white frame before the wall, with a balcony from end to end on every floor. The wall behind it is new too, in `wood`; `closed`: a stretch of it, from and to as parts of the length, that is shut up to the frame. */
export function gallery({ t, at, paint, flat, pane, box }, { frame, wood, rail, closed }, { L, eaves, floors }) {
  const fh = eaves / floors, [c0, c1] = closed.map((s) => s * L), bays = Math.round(L / BAY), bw = L / bays;
  paint(wood); flat(0, L, 0, eaves, 0.03);
  for (let k = 0; k < floors; k++) for (let i = 0; i < bays; i++) {
    const m = (i + 0.5) * bw;
    if (m > c0 - 1.2 && m < c1 + 1.2) continue;
    pane(m - 1.1, m + 1.1, k * fh + 0.15, k * fh + 2.35, 0.05);
  }
  for (let k = 1; k < floors; k++) {
    const y = k * fh;
    paint(frame); box(0, L, y - 0.2, y + 0.05, DEEP);
    t.setNormal(0, -1, 0); at(0, y - 0.2, 0); at(L, y - 0.2, 0); at(L, y - 0.2, DEEP); at(0, y - 0.2, DEEP); t.quad();
    paint(rail); box(POST, L - POST, y + 0.05, y + 1.05, DEEP - 0.06, DEEP - 0.12);
  }
  paint(frame);
  box(0, L, eaves - 0.25, eaves + 0.3, DEEP);
  for (const u of [0, L - POST]) box(u, u + POST, 0, eaves, DEEP);
  box(c0, c1, 0, eaves, DEEP - 0.02);
  const homes = Math.round(L / HOME);
  for (let i = 1; i < homes; i++) box((i * L) / homes - 0.05, (i * L) / homes + 0.05, 0, eaves, DEEP - 0.15);
}
