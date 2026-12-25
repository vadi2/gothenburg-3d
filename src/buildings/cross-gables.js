// The middle of a villa's front that stands out a little and goes on up past the eaves, under a gable of its own: `b.raised`, a list of
// { x, y: the middle of its front, dx, dy: the way it looks, w: width, deep: how far it stands out, up: its own eaves above those of the house }.
// The plan and the walls up to the eaves are the house's, here comes what stands above them. Plain geometry, metres, x east and y north.
import { drawAttic } from './gables.js';
import { roofAt } from './roofs.js';
import { DORMER, PLAIN } from './styles.js';

const HANG = 0.3, BOARD = 0.18, STEEP = 0.9, LOW = 0.35, PAIR = 0.75; // m: eaves; board along the gable; rise per metre and least rise of its roof; from its middle to each of two windows
const [W, H] = DORMER;

/** Where along a wall from ax, ay, dx, dy long, gables rise straight from it: [[from, to], …] as shares of its length. No eaves run there. */
export function risesFrom(list, ax, ay, dx, dy) {
  const L = Math.hypot(dx, dy);
  return list.filter((g) => !g.deep && (g.dx * dy - g.dy * dx) / L > 0.9 && Math.abs((g.x - ax) * dy - (g.y - ay) * dx) / L < 0.2).map((g) => {
    const s = ((g.x - ax) * dx + (g.y - ay) * dy) / L / L, half = g.w / 2 / L;
    return [Math.max(0, s - half), Math.min(1, s + half)];
  });
}

/** `main`: the main ridge with its planes; `fac` and `trim`: set the colour and the material for the wall, the roof and the boards. */
export function raisedGables(t, list, main, { yE, eaves, seed, col, wall, tiles, boards }) {
  for (const { x, y, dx, dy, w, deep, up } of list) {
    const h = w / 2, at = (u, d) => [x - dy * u - dx * d, y + dx * u - dy * d]; // u along the front, d into the house
    const rise = Math.max(LOW, Math.min(h * STEEP, main.rise - up)), slope = rise / h, long = Math.hypot(1, slope);
    const reach = (z) => { let d = deep, was = -1; for (; d < deep + 8; d += 0.05) { const on = roofAt(main.planes, ...at(0, d)); if (on >= z || on < was) break; was = on; } return d; };
    const cheek = reach(up), ridge = reach(up + rise);
    const put = (u, d, z, a, b, c = 0, e = 0) => { const [px, py] = at(u, d); t.vert(px, yE + z, -py, a, b, c, e); };
    const face = (across, high, out) => t.setNormal(-dy * across + dx * out, high, -(dx * across + dy * out));
    const crown = eaves + 9; // no moulding under this roof
    wall();
    face(0, 0, 1);
    put(-h, 0, 0, 0, eaves, w, crown); put(h, 0, 0, w, eaves, w, crown); put(h, 0, up, w, eaves + up, w, crown); put(-h, 0, up, 0, eaves + up, w, crown); t.quad();
    const tip = t.nv;
    put(-h, 0, up, 0, eaves + up, w, crown); put(h, 0, up, w, eaves + up, w, crown); put(0, 0, up + rise, h, eaves + up + rise, w, crown); t.tri(tip, tip + 1, tip + 2);
    for (const e of [-1, 1]) {
      const [a, b] = e > 0 ? [0, cheek] : [cheek, 0];
      face(e, 0, 0);
      put(h * e, a, 0, a, eaves, cheek, crown); put(h * e, b, 0, b, eaves, cheek, crown); put(h * e, b, up, b, eaves + up, cheek, crown); put(h * e, a, up, a, eaves + up, cheek, crown); t.quad();
    }
    if (Math.abs(dx * main.ax + dy * main.ay) > 0.9 && main.planes.length === 2) { // it stands before the end of the main roof, which needs a wall of its own
      const u = (main.cy - y) * dx - (main.cx - x) * dy, foot = t.nv;
      face(0, 0, 1);
      put(u - main.hw, deep, 0, 0, eaves, w, crown); put(u + main.hw, deep, 0, 2 * main.hw, eaves, w, crown); put(u, deep, main.rise, main.hw, eaves + main.rise, w, crown); t.tri(foot, foot + 1, foot + 2);
    }
    // Two windows side by side where they fit, else one, which may start a little below the eaves.
    const room = (u) => up + (h - u - W / 2) * slope - H - 0.3, two = w > 3.2 && room(PAIR) > 0, free = room(two ? PAIR : 0);
    if (free > -0.4) drawAttic(t, (two ? [-PAIR, PAIR] : [0]).map((u) => [...at(u, -0.04), dx, dy]), yE + Math.min(free, 0.8), col, seed);
    const foot = up - HANG * slope, side = (h + HANG) * long;
    for (const e of [-1, 1]) {
      const [a, b] = e > 0 ? [-HANG, ridge] : [ridge, -HANG], u = (h + HANG) * e;
      tiles();
      face((e * slope) / long, 1 / long, 0);
      put(u, a, foot, a * e, 0); put(u, b, foot, b * e, 0); put(0, b, up + rise, b * e, side); put(0, a, up + rise, a * e, side); t.quad();
      boards();
      face(0, -1, 0);
      put(u, b, foot - 0.02, 0, 0); put(u, a, foot - 0.02, 0, 0); put(0, a, up + rise - 0.02, 0, 0); put(0, b, up + rise - 0.02, 0, 0); t.quad();
      face(0, 0, 1);
      const ends = [[u, foot], [0, up + rise]], [p, q] = e > 0 ? ends.reverse() : ends;
      put(p[0], -HANG, p[1] - BOARD, 0, 0); put(q[0], -HANG, q[1] - BOARD, 1, 0); put(q[0], -HANG, q[1], 1, 1); put(p[0], -HANG, p[1], 0, 1); t.quad();
    }
  }
}
