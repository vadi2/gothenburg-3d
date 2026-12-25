// The wall above the eaves where a lower wing joins a higher one, for looks with `closes`: the outline has no wall there, and without this one looks into the open roof.
import { LAMELLA, WOOD } from './styles.js';
import { roofAt } from './roofs.js';
import { inside } from './shapes.js';
import { coversAt } from './wings.js';

const BACK = 0.06; // m: this far inside the end of the wing
const REACH = 0.75; // m past the end: is the house still there? An outer wall up to here goes up to the roof by itself (wingsAt in wings.js), one further out ends at the eaves
const STEP = 1.6; // m: how far from the end an outer wall may stand that takes over beside this one
const NO_PLINTH = 0.5, NO_BAND = 9; // m: the shader paints a plinth on the lowest 0.42 m of a wall, and a white band and windows below the eaves it is told of; the wall starts above the one, and the others are out of reach

/** `outer`: the outline; `yE`: height of the eaves; `col`: the colour of the walls. */
export function closeGables(t, wings, outer, yE, style, seed, col) {
  t.setColor(col); t.setFac((style === WOOD ? WOOD : LAMELLA) | (15 << 4), seed, 1, 0);
  for (const w of wings) for (const s of [-1, 1]) {
    const at = (v, u = w.hl - BACK) => [w.cx + s * (w.ax * u - w.ay * v), w.cy + s * (w.ay * u + w.ax * v)]; // v: to the right as one looks at the gable
    const up = roofAt(w.planes, ...at(0));
    if (up < 0.3 || wings.some((o) => o !== w && coversAt([o], ...at(0), -0.25) && roofAt(o.planes, ...at(0)) > up - 0.1)) continue; // hipped, or it ends under the other roof
    const cuts = [-w.hw, 0, w.hw], corners = [];
    for (let i = 0; i < outer.length; i += 2) {
      const x = outer[i] - w.cx, y = outer[i + 1] - w.cy, v = s * (y * w.ax - x * w.ay), u = s * (x * w.ax + y * w.ay);
      if (Math.abs(v) < w.hw) { cuts.push(v); if (Math.abs(u - w.hl) < STEP) corners.push([v, u]); }
    }
    cuts.sort((p, q) => p - q);
    const corner = (v, top, u = w.hl - BACK) => { const [x, y] = at(v, u), h = top ? Math.max(0, roofAt(w.planes, x, y) - 0.03) : 0; t.vert(x, yE + h, -y, v + w.hw, h + NO_PLINTH, 2 * w.hw, h + NO_BAND); };
    const open = cuts.map((v, i) => i + 1 < cuts.length && cuts[i + 1] - v > 0.02 && inside(outer, ...at((v + cuts[i + 1]) / 2, w.hl + REACH)));
    for (let i = 0; i + 1 < cuts.length; i++) {
      if (!open[i]) continue;
      const v0 = cuts[i], v1 = cuts[i + 1];
      t.setNormal(s * w.ax, 0, -s * w.ay);
      corner(v0); corner(v1); corner(v1, true); corner(v0, true); t.quad();
      for (const [v, gone, way] of [[v0, i > 0 && !open[i - 1], -1], [v1, i + 2 < cuts.length && !open[i + 1], 1]]) {
        const wall = gone && corners.find((c) => Math.abs(c[0] - v) < 0.1)?.[1]; // the outer wall that takes over stands a step further out or in: the side of that step
        if (!wall) continue;
        const end = w.hl - BACK, f = wall > end ? -way : way, most = Math.max(wall, end), least = Math.min(wall, end); // it looks towards f * v
        const [near, far] = f > 0 ? [most, least] : [least, most];
        t.setNormal(-s * f * w.ay, 0, -s * f * w.ax);
        corner(v, false, near); corner(v, false, far); corner(v, true, far); corner(v, true, near); t.quad();
      }
    }
  }
}
