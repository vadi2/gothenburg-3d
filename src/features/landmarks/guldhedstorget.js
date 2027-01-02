// Guldhedstorget's former restaurant of 1945: one floor of roughcast under a steep slate roof that reaches out over an open veranda, six pointed
// dormers, a low wall of natural stone towards the square, flat-roofed kitchens behind, and a small six-sided pavilion with a flared roof and a spire.
// From the city museum's text and its photo of 1946; plan, roofs and dormers read off the city's aerial photos of 2015 to 2025. Heights are scaled in
// the old photo. Guesses: the back of the hall, the walls and windows of the kitchens, the size of the chimneys, the inside of the veranda. See docs/reference/norra-guldheden.md.
import { paint } from '../../core/landmark-kit.js';
import { row } from '../../yards/linnegatan-west-gardens.js';
import { LIT, UNLIT, edges, lid, rect } from './facade.js';

const RENDER = paint('#ddd3bd', 'ochre'), SMOOTH = paint('#cfc3a8', 'ochre'), SLATE = paint('#6d7276', 'slate'), DARK = paint('#4a4e50', 'slate'), STONE = paint('#8f897d', 'rubble'), FLAGS = paint('#8d877b', 'paving');
const VERDIGRIS = paint('#b7d3c4', 'copper'), WHITE = paint('#e6e4dc', 0), OAK = paint('#5d4330', 'wood'), BOARDS = paint('#7d5f45', 'wood'), FELT = paint('#6e604c', 0), MOSS = paint('#746950', 0), IRON = paint('#2b2e2f', 0);

const PLAN = [[43.5, -0.1], [30.2, -0.1], [30.2, -11.4], [0, -11.4], [0.4, -15.3], [0.6, -17.6], [5.6, -17.9], [5.5, -20], [19.6, -21], [19.5, -22.2], [30.3, -22.9], [30.8, -20.2], [36.1, -20.9], [36.4, -17.9], [37, -17.9], [38.7, -7.3], [43.6, -8]]; // what lies behind and beside the hall
const LONG = 30, EAVE = 2.9, RIDGE = 8.2, FRONT = 0.7, TOP = -7.6, BACK = -11.8, BACK_EAVE = 5.2, WALL = -3.1; // the hall: along the square; z of the eaves, ridge and back eaves; z of the wall behind the veranda
const PAVILION = [-3.9, -9.6], R = 3.7;

export default [
  { name: 'Guldhedstorget, restaurant', at: [35, 1960], origin: [16.7, 1953], heading: -31, door: [5.5, 0], fine: true, build: restaurant,
    solids: [rect(9, 29.8, 1.9, 2.4)], hedges: [row([9.2, 2.9], [27, 2.9], { h: 0.85, wide: 0.8 })] },
];

function restaurant(p, f, drop) {
  const slope = (RIDGE - EAVE) / (FRONT - TOP), at = (z) => EAVE + (FRONT - z) * slope; // height of the front slope
  // The hall behind the veranda.
  for (const { a, b, n } of edges(rect(0, LONG, BACK, WALL))) {
    const top = n[1] > 0.5 ? at(WALL) : BACK_EAVE;
    f.quad(RENDER, [a[0], -drop, a[1]], [b[0], -drop, b[1]], [b[0], top, b[1]], [a[0], top, a[1]], [n[0], 0, n[1]]);
  }
  for (const [x, s] of [[0, -1], [LONG, 1]]) { // the gables, down to the veranda's end
    f.quad(RENDER, [x, BACK_EAVE - 0.01, BACK], [x, BACK_EAVE - 0.01, WALL], [x, at(WALL), WALL], [x, RIDGE, TOP], [s, 0, 0]);
    f.tri(RENDER, [x, BACK_EAVE - 0.01, BACK], [x, RIDGE, TOP], [x, BACK_EAVE - 0.01, TOP], [s, 0, 0]);
    f.walls(rect(x - 0.2, x + 0.2, WALL, -0.2), -drop, EAVE + 0.3, STONE);
    f.quad(RENDER, [x, EAVE, WALL], [x, EAVE, 0], [x, at(0), 0], [x, at(WALL), WALL], [s, 0, 0]);
    f.window(x, -7.4, s, 0, 4.7, 1.1, 1.7, { frame: WHITE, fw: 0.1, arch: true, bars: [1, 2] });
  }
  // The roof: a thin body, slate above and boards below.
  const X0 = -0.45, X1 = LONG + 0.45, T = 0.16, up = [0, 1, slope], back = (RIDGE - BACK_EAVE) / (TOP - BACK);
  f.quad(SLATE, [X0, EAVE + T, FRONT], [X1, EAVE + T, FRONT], [X1, RIDGE + T, TOP], [X0, RIDGE + T, TOP], up);
  f.quad(BOARDS, [X0, EAVE, FRONT], [X1, EAVE, FRONT], [X1, at(WALL), WALL], [X0, at(WALL), WALL], [0, -1, -slope]);
  f.quad(SLATE, [X0, BACK_EAVE - 0.3 * back + T, BACK - 0.3], [X1, BACK_EAVE - 0.3 * back + T, BACK - 0.3], [X1, RIDGE + T, TOP], [X0, RIDGE + T, TOP], [0, 1, -back]);
  f.quad(WHITE, [X0, EAVE - 0.04, FRONT], [X1, EAVE - 0.04, FRONT], [X1, EAVE + T, FRONT], [X0, EAVE + T, FRONT], [0, 0, 1]);
  for (const [x, s] of [[X0, -1], [X1, 1]]) for (const [z0, y0, y1] of [[FRONT, EAVE, RIDGE], [BACK - 0.3, BACK_EAVE - 0.3 * back, RIDGE]]) f.quad(WHITE, [x, y0 - 0.05, z0], [x, y0 + T, z0], [x, y1 + T, TOP], [x, y1 - 0.05, TOP], [s, 0, 0]);
  p.limb([X0, RIDGE + T, TOP], [X1, RIDGE + T, TOP], 0.09, 0.09, DARK, 6);
  // Six pointed dormers of pale copper, 4 m apart.
  for (let i = 0; i < 6; i++) {
    const x = 7.5 + i * 4.02, z = -3.4, y = at(z) + T, w = 0.75, h = 1.55, tip = z - h / slope;
    f.tri(VERDIGRIS, [x - w, y, z], [x + w, y, z], [x, y + h, z], [0, 0, 1]);
    f.tri(UNLIT, [x - w * 0.52, y + 0.16, z + 0.03], [x + w * 0.52, y + 0.16, z + 0.03], [x, y + h * 0.72, z + 0.03], [0, 0, 1]);
    for (const s of [-1, 1]) f.tri(VERDIGRIS, [x + s * (w + 0.06), y - 0.03, z + 0.12], [x, y + h + 0.05, z + 0.12], [x, y + h + 0.05, tip], [s * h, w, 0]);
  }
  // Chimneys at the ridge.
  f.chimney(1, TOP + 0.3, RIDGE - 1, RIDGE + 1.1, 0.9, 0.7, WHITE); f.chimney(10.2, TOP - 1, RIDGE - 2, RIDGE + 0.9, 0.7, 0.7, paint('#96604f', 'brick')); f.chimney(LONG - 1, TOP + 0.3, RIDGE - 1, RIDGE + 1.1, 0.9, 0.7, WHITE);

  // The veranda: flags on the floor, pillars of flat stones, glass and the oak door behind.
  p.prism(rect(-0.2, LONG + 0.2, WALL, 1.9), -drop, 0.12, FLAGS);
  p.bare([-0.2, WALL], [LONG + 0.2, WALL], [LONG + 0.2, 4], [-0.2, 4]);
  for (let i = 0; i <= 7; i++) { const x = 0.35 + i * ((LONG - 0.7) / 7); f.walls(rect(x - 0.28, x + 0.28, -0.3, 0.26), 0, EAVE + 0.35, STONE); }
  f.walls(rect(0, LONG, -0.1, 0.1), EAVE - 0.05, EAVE + 0.25, OAK); f.quad(OAK, [0, EAVE - 0.05, -0.1], [LONG, EAVE - 0.05, -0.1], [LONG, EAVE - 0.05, 0.1], [0, EAVE - 0.05, 0.1], [0, -1, 0]);
  const glass = { frame: OAK, bar: OAK, fw: 0.1, out: 0.05, depth: 0.15, lit: 0.8 };
  for (let i = 0; i < 7; i++) {
    const x = 0.35 + (i + 0.5) * ((LONG - 0.7) / 7);
    if (i === 1) f.window(x, WALL, 0, 1, 0.12, 1.7, 2.4, { ...glass, glass: OAK, planks: true, fw: 0.25, bars: [1, 0], frame: STONE });
    else f.window(x, WALL, 0, 1, 0.75, 2.9, 1.8, { ...glass, bars: [3, 0] });
  }
  // Half round steps to the door, then the low wall; the hedge before it: `hedges`.
  for (const [r, y] of [[2.1, -0.18], [1.7, -0.12]]) p.cyl(r, r, 0.6, 24, FLAGS, 6.4, y, 1.9);
  p.prism(rect(9, 29.8, 1.9, 2.4), -drop, 0.95, STONE); p.prism(rect(8.95, 29.85, 1.84, 2.46), 0.95, 1.05, FLAGS);

  // Kitchens and stores behind, and the passage to the house of flats: flat roofs, the middle a metre higher.
  const low = 3.9;
  f.walls(PLAN, -drop, low, RENDER); f.band(PLAN, low - 0.2, low + 0.12, 0.08, FELT); p.prism(PLAN, low - 0.3, low, FELT);
  const high = rect(6.8, 28, -17.3, -12.4);
  f.walls(high, low, low + 1.2, RENDER); f.band(high, low + 1, low + 1.25, 0.1, FELT); p.prism(high, low + 0.9, low + 1.2, MOSS);
  for (let i = 0; i < 3; i++) p.cyl(0.35, 0.5, 0.35, 10, UNLIT, 23 + i * 1.7, low + 0.15, -19.4);
  edges(PLAN).forEach((e, i) => { if (e.len > 3.5 && ![1, 2, 3].includes(i)) f.row(e, Math.max(1, Math.round(e.len / 3.2)), i ? 1.2 : 0.7, i ? 1.1 : 2.2, i ? 1.3 : 2.2, { frame: WHITE, fw: 0.09, bars: [i ? 1 : 2, 0], glass: i ? undefined : LIT }); });

  pavilion(p, f, drop);
}

/** Six sides, boards towards the square and render with smooth slanting bands on the others; the roof flares out at its foot. */
function pavilion(p, f, drop) {
  const [cx, cz] = PAVILION, ring = (r) => Array.from({ length: 6 }, (_, i) => { const a = (i / 6) * Math.PI * 2; return [cx + Math.cos(a) * r, cz + Math.sin(a) * r]; }), plan = ring(R), H = 3.1;
  edges(plan).forEach((e) => {
    const front = e.n[1] > 0.3, P = (t, y, d = 0.02) => [e.a[0] + (e.b[0] - e.a[0]) * t + e.n[0] * d, y, e.a[1] + (e.b[1] - e.a[1]) * t + e.n[1] * d];
    f.quad(front ? BOARDS : RENDER, P(0, -drop, 0), P(1, -drop, 0), P(1, H, 0), P(0, H, 0), [e.n[0], 0, e.n[1]]);
    if (front) f.window((e.a[0] + e.b[0]) / 2, (e.a[1] + e.b[1]) / 2, ...e.n, 0.9, 2, 1.5, { frame: WHITE, fw: 0.09, bars: [2, 0] });
    else for (const t of [0.08, 0.38, 0.68]) f.quad(SMOOTH, P(t, 0.4), P(t + 0.09, 0.4), P(t + 0.24, H - 0.2), P(t + 0.15, H - 0.2), [e.n[0], 0, e.n[1]]);
  });
  const steps = [[R + 0.75, H - 0.1], [R - 0.3, H + 0.75], [R * 0.55, H + 2.2], [0.12, H + 4.3]];
  lid(f, ring(R + 0.75), [cx, cz], H - 0.12, BOARDS);
  for (let k = 0; k < 3; k++) f.slope(ring(steps[k][0]), ring(steps[k + 1][0]), steps[k][1], steps[k + 1][1], k ? DARK : SLATE);
  const Y = H + 4.3;
  p.limb([cx, Y - 0.2, cz], [cx, Y + 1.9, cz], 0.06, 0.025, IRON, 6); p.ball(0.13, IRON, cx, Y + 0.15, cz);
  for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2, b = ((i + 1) / 10) * Math.PI * 2, q = (t) => [cx + Math.cos(t) * 0.5, Y + 0.75, cz + Math.sin(t) * 0.5]; p.limb(q(a), q(b), 0.02, 0.02, IRON, 4); if (i % 2 === 0) p.limb(q(a), [q(a)[0], Y + 1.05, q(a)[2]], 0.035, 0.02, IRON, 4); }
}
