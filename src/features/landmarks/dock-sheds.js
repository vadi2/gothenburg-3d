// The red boat sheds along the old dry dock at Lindholmen: 24 at the foot of the rock on the east side, 14 on the west side, each with a white-edged gable towards the water.
// Places: the city's base map; roofs: its aerial photo of 2025; fronts: a photo from the west side of the dock (docs/reference/lindholmen-dock-slipway.md).
import { paint } from '../../core/landmark-kit.js';
import { at, edges } from './facade.js';
import { DOWN, along, field, range } from './boards.js';

const RED = paint('#8f4a42', 0), SEAM = paint('#7a3f39', 0), WHITE = paint('#e2ded4', 0), DOOR = paint('#40322e', 'wood'), ROOF = paint('#4b4e51', 'roofing');
const EAVE = 2, RIDGE = 3.05, ORIGIN = [-2096, 369]; // metres above the quay; x east, z south
// Each row: its front along the dock from its first corner to its last, how many sheds, how deep (+ = to the left of that line).
const ROWS = [
  [[-2086.3, 323.2], [-2089.3, 337.5], 6, 3.25], [[-2090.4, 341.5], [-2092.9, 354.3], 5, 3.25], [[-2095.2, 363.4], [-2097.9, 375.5], 5, 3.4], [[-2099.1, 382.9], [-2103.4, 402.8], 8, 3.2],
  [[-2133.8, 374.6], [-2136.4, 388.7], 6, -3.75], ...range(4).map((i) => [...[i, i + 1].map((k) => [-2139.7 - 2.425 * k, 391 + 4.275 * k]), 2, -3.7]), // the last eight in steps up the slope
].map(([a, b, n, deep]) => {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / len, (b[1] - a[1]) / len], v = [u[1] * deep, -u[0] * deep], o = [a[0] - ORIGIN[0], a[1] - ORIGIN[1]];
  return { n, w: len / n, ring: [[0, 0], [len, 0], [len, 1], [0, 1]].map(([t, d]) => [o[0] + u[0] * t + v[0] * d, o[1] + u[1] * t + v[1] * d]) };
});
const middles = ROWS.flatMap(({ n, ring: [a, b, c, d] }) => range(n).map((i) => [0, 1].map((k) => ORIGIN[k] + ((a[k] + d[k]) * (n - i - 0.5) + (b[k] + c[k]) * (i + 0.5)) / (2 * n))));

function build(p, f) {
  for (const { n, w, ring } of ROWS) {
    const [front, end, back, start] = edges(ring), P = along(front), deep = end.len, y = Math.max(0, ([0.1, 0.5, 0.9].reduce((sum, k) => sum + p.ground(...at(front, k * front.len, 0.3)), 0)) / 3), eave = y + EAVE, top = y + RIDGE;
    for (const e of [end, start]) field(f, along(e), RED, 0, deep, -0.8, eave);
    for (const e of [front, back]) field(f, along(e), RED, 0, front.len, -0.8, eave);
    for (const i of range(n)) {
      const t = i * w, m = t + w / 2, over = 0.25;
      f.tri(RED, P(t, eave, 0), P(t + w, eave, 0), P(m, top, 0), P.n); f.tri(RED, P(t, eave, -deep), P(t + w, eave, -deep), P(m, top, -deep), P.n.map((v) => -v));
      for (const s of [t, t + w]) {
        const S = (d, h = 0) => P(s, eave + h, d), M = (d, h = 0) => P(m, top + h, d), side = P.u.map((v) => v * (s === t ? -0.4 : 0.4));
        f.quad(ROOF, S(over, 0.1), M(over, 0.1), M(-deep - over, 0.1), S(-deep - over, 0.1), [side[0], 1, side[2]]);
        f.quad(WHITE, S(over, -0.12), M(over, -0.12), M(over, 0.1), S(over, 0.1), P.n); f.quad(WHITE, S(-deep - over, -0.12), M(-deep - over, -0.12), M(-deep - over, 0.1), S(-deep - over, 0.1), P.n.map((v) => -v));
        f.quad(WHITE, S(0, -0.12), M(0, -0.12), M(over, -0.12), S(over, -0.12), DOWN); f.quad(WHITE, S(-deep, -0.12), M(-deep, -0.12), M(-deep - over, -0.12), S(-deep - over, -0.12), DOWN);
      }
      field(f, P, WHITE, m - 0.55, m + 0.55, y, y + 2.03, 0.015); field(f, P, DOOR, m - 0.47, m + 0.47, y + 0.02, y + 1.95, 0.03);
      for (const s of [t + 0.05, t + 0.35, t + w - 0.35, t + w - 0.05]) field(f, P, SEAM, s - 0.02, s + 0.02, y, eave, 0.03);
    }
    for (const [e, s] of [[front, 0], [front, front.len]]) { const Q = along(e), o = s ? s + 0.03 : -0.03, u = Q.u.map((v) => v * (s ? 1 : -1)); f.quad(WHITE, Q(o, eave - 0.12, 0.25), Q(o, eave - 0.12, -deep - 0.25), Q(o, eave + 0.1, -deep - 0.25), Q(o, eave + 0.1, 0.25), u); }
  }
}

const [first, ...others] = [middles[11], ...middles.filter((_, i) => i !== 11)];
export default [{ name: 'Boat sheds by the old dry dock, Lindholmen', at: first, gone: others, origin: ORIGIN, heading: 0, door: [-6, 0], open: true, tall: 3, solids: ROWS.map(({ ring }) => ring), build }];
