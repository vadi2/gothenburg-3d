// Östra kapellet in Östra kyrkogården, 1861-62: a Greek cross of plaster under slate, a stepped gable on every arm, and the low houses of 1955 and
// 2004 on both sides. Plan, heights and look are the city museum's report 2019:05 (measured drawings of 1892, 1955 and 2019, photos), which was only looked
// at; docs/reference/harlanda.md says what is a guess. Along x runs west to east; the door is in the west (-x), y = 0 is the path before its steps.
import { paint } from '../../core/landmark-kit.js';
import { foot } from './harlanda-prison.js';
import { at, edges, rect } from './facade.js';
import { buttress } from './masonry.js';

const PLASTER = paint('#a3987a', 'ochre'), STONE = paint('#a8968a', 'granite'), SLATE = paint('#59616c', 'slate'), SHEET = paint('#4b403a', 'copper');
const LEAD = paint('#b4bac0', 0), IRON = paint('#26292b', 0), OAK = paint('#3d2f27', 'wood'), PINE = paint('#8f5528', 'wood'), WHITE = paint('#e4e1d6', 0), AMBER = paint('#8c6a40', 'paneLit');

const FLOOR = 0.9, LONG = 7.15, HALF = 4.1, EAVE = FLOOR + 6, RIDGE = FLOOR + 11.7;
const GABLE = [[4.35, 7], [3.7, 7.9], [3, 9], [2.4, 10], [1.8, 10.9], [1.15, 12], [0.5, 13]]; // half the width and the top over the floor of each step
const SOUTH = rect(-3.5, 3.5, LONG, 14.8), NORTH = rect(-3.9, 3.8, -14.8, -LONG), COLD = [rect(3.8, 9.7, -14.8, -8.1), rect(9.7, 16.6, -15.7, -7.3)];
const STEPS = 3.05;
const CROSS = [[-HALF, -LONG], [HALF, -LONG], [HALF, -HALF], [LONG, -HALF], [LONG, HALF], [HALF, HALF], [HALF, LONG], [-HALF, LONG], [-HALF, HALF], [-LONG, HALF], [-LONG, -HALF], [-HALF, -HALF]];

// To ride into besides the walls: the pair of buttresses at both corners of every arm, and the cheeks of the front steps.
const box = (x, z, w, d) => rect(x - w / 2, x + w / 2, z - d / 2, z + d / 2);
const CORNERS = [-1, 1].flatMap((i) => [-1, 1].flatMap((j) => [box(i * (LONG - 0.17), j * (HALF - 0.12), 1.85, 1.75), box(i * (HALF - 0.12), j * (LONG - 0.17), 1.75, 1.85)]));
const CHEEKS = [-STEPS, STEPS].map((z) => box(-LONG - 1.15, z, 2.3, 0.5));

export default [{
  name: 'Östra kapellet', at: [2412.6, -885.5], origin: [2412.63, -885.53], heading: 5.5, door: [-9.6, 0],
  solids: [CROSS, SOUTH, NORTH, ...COLD, ...CORNERS, ...CHEEKS], build,
}];

function build(p, f, drop, ground) {
  const low = foot(p.grow(CROSS, 1), ground);
  f.walls(CROSS, low, EAVE, PLASTER); f.band(CROSS, low, FLOOR, 0.12, STONE); f.band(CROSS, FLOOR + 1.8, FLOOR + 1.95, 0.08, STONE);
  for (const e of edges(CROSS)) { const [x, z] = at(e, e.len / 2); if (Math.max(Math.abs(x), Math.abs(z)) < LONG) f.block(x, z, ...e.n, e.len, EAVE - 0.25, EAVE, 0.14, PLASTER); } // not across the windows in the gables
  for (const [nx, nz] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) { roof(p, f, nx, nz); gable(p, f, nx, nz, low); }
  west(p, f, ground);
  // Tall pointed windows in the other three arms; two of them look out over the low houses.
  for (const [nx, nz, y, w, h] of [[1, 0, 2.6, 1.5, 4.6], [0, -1, 3.9, 1.6, 3.6], [0, 1, 3.9, 1.6, 3.6]]) f.window(nx * LONG, nz * LONG, nx, nz, FLOOR + y, w, h, { point: true, frame: STONE, fw: 0.22, out: 0.06, depth: 0.25, bar: IRON, bars: [1, 3], thick: 0.05, lit: 0.7 });
  annexes(p, f, ground);
}

/** Two slopes of one arm, from its gable to the valleys where the four roofs meet. */
function roof(p, f, nx, nz) {
  const P = (a, u, y) => [nx * a - nz * u, y, nz * a + nx * u], over = 0.2, k = (RIDGE - EAVE) / HALF, h = HALF + over, y = EAVE - over * k + 0.1, end = LONG - 0.3;
  for (const s of [-1, 1]) {
    f.quad(SLATE, P(end, s * h, y), P(h, s * h, y), P(0, 0, RIDGE + 0.1), P(end, 0, RIDGE + 0.1), [-nz * s, 1 / k, nx * s]);
    const [a, b] = [P(h, s * h, y + 0.06), P(0, 0, RIDGE + 0.16)]; if (s * (nx + nz) > 0) p.limb(a, b, 0.09, 0.09, LEAD, 4);
    p.limb(P(end, s * (h + 0.05), y - 0.02), P(h, s * (h + 0.05), y - 0.02), 0.08, 0.08, IRON, 5);
  }
  p.limb(P(end, 0, RIDGE + 0.13), P(0, 0, RIDGE + 0.13), 0.08, 0.08, LEAD, 5);
}

/** Stepped gable with a weathered cap on every step, upright ribs on its face, and a pair of buttresses with a small gable and a cross at each corner. */
function gable(p, f, nx, nz, low) {
  const thick = 0.6, mid = LONG - thick / 2, P = (a, u) => [nx * a - nz * u, nz * a + nx * u], V = (a, u, y) => { const [x, z] = P(a, u); return [x, y, z]; };
  const box = (w, y0, y1, d, a, u, hex) => { const [x, z] = P(a, u); p.box(nx ? d : w, y1 - y0, nx ? w : d, hex, x, (y0 + y1) / 2, z); };
  GABLE.forEach(([half, top], i) => {
    const y0 = i ? FLOOR + GABLE[i - 1][1] : EAVE, y1 = FLOOR + top, inner = GABLE[i + 1]?.[0] ?? 0;
    // The face is a wall of its own, so that the windows are cut into it; the body begins behind their glass.
    f.quad(PLASTER, V(LONG, -half, y0), V(LONG, half, y0), V(LONG, half, y1), V(LONG, -half, y1), [nx, 0, nz]);
    box(half * 2, y0, y1, thick / 2, LONG - thick * 0.75, 0, PLASTER);
    for (const s of [-1, 1]) {
      f.quad(PLASTER, V(LONG, s * half, y0), V(LONG - thick / 2, s * half, y0), V(LONG - thick / 2, s * half, y1), V(LONG, s * half, y1), [-nz * s, 0, nx * s]);
      box(half - inner + 0.12, y1 - 0.02, y1 + 0.14, thick + 0.24, mid, s * ((half + inner) / 2 + 0.06), STONE);
      if (i) box(0.24, FLOOR + (i < 4 ? 3.4 : 8.6), y1 - 0.02, 0.18, LONG + 0.1, s * (half - 0.13), PLASTER);
    }
  });
  for (const s of [-1, 1]) {
    const [x, z] = P(LONG, s * (HALF - 0.5)), [u, v] = P(LONG - 0.55, s * HALF);
    const stages = [[FLOOR + 1.9, 0.75], [FLOOR + 4.6, 0.5]];
    buttress(f, x, z, nx, nz, 0.95, low, stages, PLASTER, STONE); buttress(f, u, v, -nz * s, nx * s, 1.05, low, stages, PLASTER, STONE);
    // The pinnacle: a square pier under four small gables.
    const [cx, cz] = P(LONG - 0.3, s * (HALF + 0.05)), h = 0.5, y0 = FLOOR + 4.6, y1 = FLOOR + 6.1, tip = FLOOR + 7.1, pier = rect(cx - h, cx + h, cz - h, cz + h);
    f.walls(pier, y0, y1, PLASTER); f.quad(PLASTER, ...pier.map(([a, b]) => [a, y0, b]), [0, -1, 0]);
    for (const e of edges(pier)) {
      const m = at(e, e.len / 2), N = [e.n[0], 0, e.n[1]];
      f.tri(PLASTER, [e.a[0], y1, e.a[1]], [e.b[0], y1, e.b[1]], [m[0], tip, m[1]], N); f.window(...m, ...e.n, y0 + 0.4, 0.3, 1.5, { point: true, glass: PLASTER, frame: PLASTER, fw: 0.05, out: 0.02, depth: 0.1, bars: [0, 0], door: false });
      for (const [q, w] of [[e.a, 1], [e.b, -1]]) f.tri(STONE, [q[0], y1, q[1]], [m[0], tip, m[1]], [cx, tip, cz], [e.n[1] * w, 1, -e.n[0] * w]);
    }
    p.limb([cx, tip - 0.1, cz], [cx, tip + 0.75, cz], 0.035, 0.03, IRON, 5); p.limb([cx - 0.2 * Math.abs(nz), tip + 0.5, cz - 0.2 * Math.abs(nx)], [cx + 0.2 * Math.abs(nz), tip + 0.5, cz + 0.2 * Math.abs(nx)], 0.03, 0.03, IRON, 5);
  }
}

/** The front: five steps between cheeks of granite, the pointed doorway, the rose window; a cellar door in the corner beside it. */
function west(p, f, ground) {
  f.window(-LONG, 0, -1, 0, FLOOR, 1.9, 4.2, { point: true, door: true, glass: OAK, bar: OAK, frame: STONE, fw: 0.45, out: 0.12, depth: 0.4, bars: [1, 0], lit: 0 });
  p.steps(-LONG, 0, -1, 0, STEPS * 2 - 0.6, FLOOR, 1);
  for (const s of [-1, 1]) {
    p.box(2.3, FLOOR + 0.9, 0.5, STONE, -LONG - 1.15, FLOOR / 2 - 0.45, s * STEPS);
    const z = s * 1.3, up = -LONG - 0.3, down = -LONG - 2.1; // the handrail on its two posts
    for (const [a, b] of [[[up, FLOOR + 0.95, z], [down, 1, z]], [[up, FLOOR, z], [up, FLOOR + 0.95, z]], [[down, 0, z], [down, 1, z]]]) p.limb(a, b, 0.03, 0.03, IRON, 5);
  }
  const y = FLOOR + 6.2;
  p.disc(1.25, STONE, -LONG, y, 0, -1, 0, 0.06); p.disc(1.05, IRON, -LONG, y, 0, -1, 0, 0.09); p.disc(0.24, AMBER, -LONG, y, 0, -1, 0, 0.12);
  for (let i = 0; i < 8; i++) { const a = ((i + 0.5) * Math.PI) / 4; p.disc(0.25, AMBER, -LONG, y + Math.sin(a) * 0.7, Math.cos(a) * 0.7, -1, 0, 0.12); }
  const g = ground(-HALF - 0.5, -5.4); f.block(-HALF, -5.4, -1, 0, 1.3, g - 0.3, g + 2.1, 0.08, STONE); f.block(-HALF, -5.4, -1, 0, 0.9, g, g + 1.85, 0.12, IRON);
}

/** The low houses of 1955 and 2004: plaster, small arched windows and a wooden door towards the path, flat gables under brown sheet. */
function annexes(p, f, ground) {
  const T = FLOOR + 2.75, small = { arch: true, frame: PLASTER, fw: 0.08, out: 0.04, depth: 0.14, bar: WHITE, bars: [0, 0], lit: 0.7 };
  for (const ring of [SOUTH, NORTH, ...COLD]) { const y = foot(ring, ground); f.walls(ring, y, T, PLASTER); f.band(ring, y, FLOOR - 0.1, 0.05, STONE); }
  sheet(f, 0, 3.7, LONG - 0.1, 14.8, T, 1); sheet(f, 0, 3.9, -LONG + 0.1, -14.8, T, 1); sheet(f, -11.45, 3.6, 0, 9.9, T, 0); sheet(f, -11.5, 4.2, 9.8, 16.6, T, 0);
  for (const [x, zs] of [[-3.5, [8.6, 11.6, 12.5, 13.5]], [-3.9, [-13.4, -12.4, -11.3, -8.7]]]) for (const z of zs) f.window(x, z, -1, 0, FLOOR + 1.05, 0.5, 0.8, small);
  for (const [x, z] of [[-3.5, 9.9], [-3.9, -10]]) { f.window(x, z, -1, 0, FLOOR - 0.1, 0.95, 2.15, { arch: true, door: true, glass: PINE, frame: PLASTER, fw: 0.1, out: 0.05, depth: 0.15 }); p.steps(x, z, -1, 0, 1.6, FLOOR - 0.1, 0.8); }
  for (const x of [-1.15, 0, 1.15]) f.window(x, 14.8, 0, 1, FLOOR + 0.75, 0.95, 1.7, { frame: STONE, fw: 0.08, out: 0.05, depth: 0.14, bar: WHITE, bars: [1, 2], sill: 0.12, lit: 0.7 });
  f.window(1, -14.8, 0, -1, FLOOR - 0.1, 1.4, 2.1, { door: true, glass: PINE, frame: PLASTER, fw: 0.08, out: 0.04, depth: 0.12 });
  p.box(0.6, 1.1, 0.6, PLASTER, 0.9, T + 1.2, -12); p.box(0.6, 0.9, 0.6, PLASTER, 0.8, T + 1.2, 9);
}

/** A flat gable roof of sheet over a low house, from `a0` to `a1` along its ridge: x for the cold rooms, z for the others. */
function sheet(f, mid, half, a0, a1, y, alongZ) {
  const over = 0.45, h = half + over, k = 0.26, s = Math.sign(a1 - a0), b = a1 + s * over, P = (a, u, v) => (alongZ ? [mid + u, v, a] : [a, v, mid + u]), low = y - over * k + 0.05, top = y + half * k + 0.05, d = 0.18;
  const N = alongZ ? [0, 0, s] : [s, 0, 0];
  f.tri(PLASTER, P(a1, -half, y - 0.02), P(a1, half, y - 0.02), P(a1, 0, top - 0.05), N);
  for (const q of [-1, 1]) {
    const up = alongZ ? [q * k, 1, 0] : [0, 1, q * k], out = alongZ ? [q, 0, 0] : [0, 0, q];
    f.quad(SHEET, P(a0, q * h, low + d), P(b, q * h, low + d), P(b, 0, top + d), P(a0, 0, top + d), up);
    f.quad(SHEET, P(a0, q * h, low), P(b, q * h, low), P(b, q * h, low + d), P(a0, q * h, low + d), out);
    f.quad(SHEET, P(b, q * h, low), P(b, 0, top), P(b, 0, top + d), P(b, q * h, low + d), N);
    f.quad(SHEET, P(a0, q * h, low), P(b, q * h, low), P(b, q * half, y + 0.05), P(a0, q * half, y + 0.05), [0, -1, 0]);
  }
}
