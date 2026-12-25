// The wall above the eaves where a lower wing joins a higher one, for looks with `closes`: the outline has no wall there, and without this one looks into the open roof.
import { LAMELLA, WOOD } from './styles.js';
import { roofAt } from './roofs.js';
import { coversAt } from './wings.js';

const BACK = 0.06; // m: this far inside the end of the wing, so behind the gable where there is one
const NO_BAND = 9; // m: the shader paints a white band and windows below the eaves it is told of; these are out of reach

/** `yE`: height of the eaves; `col`: the colour of the walls. */
export function closeGables(t, wings, yE, style, seed, col) {
  t.setColor(col); t.setFac((style === WOOD ? WOOD : LAMELLA) | (15 << 4), seed, 1, 0);
  for (const w of wings) for (const s of [-1, 1]) {
    const at = (v) => { const u = s * (w.hl - BACK); return [w.cx + w.ax * u - w.ay * v, w.cy + w.ay * u + w.ax * v]; };
    const top = at(0), up = roofAt(w.planes, ...top);
    if (up < 0.3 || wings.some((o) => o !== w && coversAt([o], ...top, -0.25) && roofAt(o.planes, ...top) > up - 0.1)) continue; // hipped, or it ends under the other roof
    const v = s * (w.hw - 0.02), [a, b] = [at(-v), at(v)];
    t.setNormal(s * w.ax, 0, -s * w.ay);
    const start = t.nv;
    for (const [[x, y], h, along] of [[a, 0, 0], [b, 0, 2 * w.hw], [top, up - 0.03, w.hw]]) t.vert(x, yE + h, -y, along, h, 2 * w.hw, h + NO_BAND);
    t.tri(start, start + 1, start + 2);
  }
}
