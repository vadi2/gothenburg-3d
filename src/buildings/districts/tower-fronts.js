// A front whose windows and balconies stand where a photo shows them, not one in every bay: the kind `front` of wall-art.js, for the towers of Norra Guldheden.
import { LAMELLA, F_BRICK } from '../styles.js';

const CLOSED = LAMELLA | (15 << 4), CLEAR = 0.6, DOOR = 1; // CLEAR: metres between the ground and the floor of the lowest balcony; DOOR: how far its door reaches

/**
 * The whole wall anew, in its own colour and `brick` if it has that. All places are parts of its length; with `inner` they are counted from the corner where it meets another
 * part of the house. `panes`: [[from, to], …], a row of windows up each; `stacks`: the same for balconies, `out` metres deep behind a closed front in `rail`, between side walls in `side`.
 * `only`: the wall keeps the windows it has, and gets the balconies alone, each from the edge of one of its bays to another.
 */
export function front({ t, at, paint, flat, pane, box, nx, ny }, { panes = [], stacks = [], out, rail, side, brick, inner, only }, { L, eaves, floors, bays, gates, base, col, cap, seed, ground, deep, turns }) {
  const fh = eaves / floors, shade = cap.copy(col).multiplyScalar(0.55).getHex(), turn = inner && turns[1];
  const place = ([a, b]) => (only ? [Math.round(a * bays) * (L / bays), Math.max(Math.round(a * bays) + 1, Math.round(b * bays)) * (L / bays)] : turn ? [(1 - b) * L, (1 - a) * L] : [a * L, b * L]);
  /** From `a` to `b` in the material of the wall, with one row of windows up its middle or none; a gateway in it stays open. */
  const strip = (a, b, windows, n = 0) => {
    if (b - a < 0.01) return;
    const off = 0.02, y0 = Math.max(0, ...gates.filter((o) => o[1] * L > a && o[0] * L < b).map((o) => o[3] - base));
    t.setFac(windows ? LAMELLA : CLOSED, only ? seed : (seed + n * 37) & 255, floors, brick ? F_BRICK : 0); t.setNormal(nx, 0, -ny);
    const [u0, u1, W] = windows ? [0, b - a, b - a] : [a, b, L];
    deep(a / L); at(a, y0, off, u0, y0, W, eaves); deep(b / L); at(b, y0, off, u1, y0, W, eaves); at(b, eaves, off, u1, eaves, W, eaves); deep(a / L); at(a, eaves, off, u0, eaves, W, eaves);
    t.quad();
  };
  const parts = [...panes.map((p) => [...place(p), false]), ...stacks.map((p) => [...place(p), true])].sort((p, q) => p[0] - q[0]);
  let u = 0;
  t.setColor(col);
  for (const [n, [a, b, balconies]] of parts.entries()) {
    if (!only) strip(u, a, false);
    u = b;
    if (!balconies) { strip(a, b, true, n + 1); continue; }
    // In the shade behind the balconies: a door on the left, the window beside it.
    t.setColor(cap.set(shade)); strip(a, a + DOOR, false); strip(a + DOOR, b, true, n + 1); t.setColor(col);
  }
  if (!only) strip(u, L, false);
  for (const [a, b, balconies] of parts) {
    if (!balconies) continue;
    let low = Math.max(1, Math.ceil((Math.max(ground(a / L), ground(b / L)) + CLEAR) / fh));
    while (gates.some((o) => o[1] * L > a && o[0] * L < b && o[3] - base > low * fh)) low++;
    if (low >= floors) continue;
    t.setDepth(0);
    for (let k = low; k < floors; k++) {
      const y = k * fh;
      paint('#d9d6cd'); flat(a + 0.18, a + DOOR - 0.02, y, y + 2.12, 0.03); pane(a + 0.26, a + DOOR - 0.1, y + 0.1, y + 2.04, 0.04);
      paint(rail); box(a, b, y - 0.16, y + 1.02, out);
      paint(shade); t.setNormal(0, 1, 0); at(a, y, out - 0.08); at(b, y, out - 0.08); at(b, y, 0.02); at(a, y, 0.02); t.quad();
    }
    if (side) { paint(side); for (const s of [a, b - 0.08]) box(s, s + 0.08, low * fh, eaves - 0.1, out - 0.02); }
  }
}
