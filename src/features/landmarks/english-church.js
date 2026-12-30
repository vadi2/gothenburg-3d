// The English church at Hvitfeldtsplatsen (Adolf Wilhelm Edelsvärd, 1855-57): one nave of yellow brick with buttresses, pointed windows in sandstone, a five-sided chancel, pale grey sheet on
// the roof (the city's aerial photos of 2021 and 2025), a bell-cote over the west gable and a turret on each of its corners. Outline and eaves: the city's base map. The rest is read off two photographs, from the north-east and the north-west.
// Guesses: the south side is as the north side, the depth of the porch, the tracery. The wall and hedge round the churchyard are left out. See docs/reference/otterhallan.md.
// Local frame: x along the nave to the east, z south, from the middle of the west front. Heights are metres above the sea; Y() takes them to the model's own.
import { paint } from '../../core/landmark-kit.js';
import { along, ledge, range } from './boards.js';
import { at, edges } from './facade.js';
import { corbels } from './masonry.js';

const BRICK = paint('#9c917a', 'brick'), SAND = paint('#a98672', 'step'), CAP = paint('#6f665c', 'step'), SOCLE = paint('#8a7d6a', 'granite'), COPPER = paint('#7fae9d', 'copper'), SHEET = paint('#aeb8ba', 'roofing'), RIB = paint('#98a2a5', 0), LEAD = paint('#56605f', 0);
const GLASS = paint('#4a575d', 'pane'), DARK = paint('#1f2224', 0), OAK = paint('#5b3a2a', 'wood'), IRON = paint('#2c2e2f', 0), STONE = paint('#bdb3a0', 'step');
const SEA = 7.85, Y = (s) => s - SEA, EAVE = Y(17), RIDGE = Y(20.8), W = 5.3, NAVE = 18, R = W;
const APSE = range(6).map((i) => { const a = ((-90 + 36 * i) * Math.PI) / 180; return [NAVE + R * Math.cos(a), R * Math.sin(a)]; });
const RING = [[0, -W], ...APSE, [0, W]];
const pointed = { point: true, frame: SAND, bar: STONE, glass: GLASS, fw: 0.28, out: 0.07, depth: 0.3 };

/** A buttress against the wall at (x, z), in two steps, each under a sloping stone. */
function buttress(f, x, z, n, foot, w = 0.75, top = 7.7) {
  f.block(x, z, ...n, w, foot, 3.3, 0.95, BRICK); f.block(x, z, ...n, w, 3.3, top, 0.55, BRICK);
  const P = (u, y, d) => [x + n[1] * u + n[0] * d, y, z - n[0] * u + n[1] * d];
  for (const [y, d0, d1, h] of [[3.3, 0.5, 1.02, 0.55], [top, 0, 0.62, 0.7]]) {
    f.quad(CAP, P(-w / 2 - 0.05, y, d1), P(w / 2 + 0.05, y, d1), P(w / 2 + 0.05, y + h, d0), P(-w / 2 - 0.05, y + h, d0), [n[0], 0.8, n[1]]);
    for (const s of [-1, 1]) f.tri(CAP, P(s * (w / 2 + 0.05), y, d1), P(s * (w / 2 + 0.05), y + h, d0), P(s * (w / 2 + 0.05), y, d0), [n[1] * s, 0, -n[0] * s]);
  }
}

/** Four gables round a square shaft, an eight-sided spire of copper and what stands on its tip. */
function crown(p, f, x, z, r, y, gable, spire, cross) {
  const q = [[-r, -r], [r, -r], [r, r], [-r, r]].map(([a, b]) => [x + a, z + b]), top = y + gable, V = ([a, b], h) => [a, h, b];
  for (const e of edges(q)) {
    const m = at(e, e.len / 2, 0.1), c = [x, top, z];
    f.tri(BRICK, V(e.a, y), V(e.b, y), V(at(e, e.len / 2), top), [e.n[0], 0, e.n[1]]);
    for (const [k, s] of [[e.a, -1], [e.b, 1]]) { // two slopes behind each gable, with a dark edge of stone in front
      const u = [(e.b[0] - e.a[0]) / e.len, (e.b[1] - e.a[1]) / e.len], o = [k[0] + e.n[0] * 0.1 + u[0] * s * 0.1, k[1] + e.n[1] * 0.1 + u[1] * s * 0.1];
      f.quad(LEAD, V(o, y - 0.06), V(m, top + 0.1), c, V([k[0] - e.n[0] * r, k[1] - e.n[1] * r], y + 0.02), [u[0] * s, 0.8, u[1] * s]);
      f.quad(CAP, V(o, y - 0.28), V(m, top - 0.14), V(m, top + 0.1), V(o, y - 0.06), [e.n[0], 0, e.n[1]]);
    }
  }
  const oct = (k) => range(8).map((i) => [x + k * Math.cos(((i + 0.5) * Math.PI) / 4), z + k * Math.sin(((i + 0.5) * Math.PI) / 4)]);
  f.slope(oct(r * 0.62), oct(0.07), top - gable * 0.35, top + spire, COPPER);
  if (cross) {
    p.limb([x, top + spire - 0.2, z], [x, top + spire + 1.3, z], 0.05, 0.04, IRON, 5); p.limb([x, top + spire + 0.85, z - 0.33], [x, top + spire + 0.85, z + 0.33], 0.04, 0.04, IRON, 5); p.ball(0.14, IRON, x, top + spire, z);
  } else p.ball(0.13, COPPER, x, top + spire + 0.08, z);
}

/** The cross on the gable or over the chancel. */
const cross = (p, x, z, y, h) => { p.limb([x, y, z], [x, y + h, z], 0.05, 0.05, IRON, 5); p.limb([x, y + h * 0.66, z - h * 0.24], [x, y + h * 0.66, z + h * 0.24], 0.05, 0.05, IRON, 5); };

function build(p, f, drop) {
  const foot = -drop, E = edges(RING), side = E.find((e) => e.n[1] < -0.99), south = E.find((e) => e.n[1] > 0.99), west = E.find((e) => e.n[0] < -0.99);
  f.walls(RING, foot, EAVE, BRICK); f.band(RING, 0.62, 0.78, 0.08, CAP);

  for (const e of [side, south]) {
    const X = (x) => (e.n[1] < 0 ? x - e.a[0] : e.a[0] - x), t = (x) => Math.abs(X(x));
    for (const x of [4.1, 9.1, 14.1]) { f.window(...at(e, t(x)), ...e.n, 2.35, 1.75, 5.7, { ...pointed, bars: [1, 3] }); f.block(...at(e, t(x)), ...e.n, 2.3, 2.1, 2.3, 0.2, CAP); }
    for (const x of [1.6, 6.6, 11.6, 16.6]) buttress(f, ...at(e, t(x)), e.n, foot);
  }
  const chancel = E.filter((e) => e !== side && e !== south && e !== west);
  chancel.forEach((e) => { const m = at(e, e.len / 2); f.window(...m, ...e.n, 2.45, 1.85, 5.5, { ...pointed, bars: [1, 2] }); f.block(...m, ...e.n, 2.4, 2.2, 2.4, 0.2, CAP); });
  APSE.forEach(([x, z]) => { const l = Math.hypot(x - NAVE, z), n = [(x - NAVE) / l, z / l]; buttress(f, x - n[0] * 0.15, z - n[1] * 0.15, n, foot, 0.65, 7.4); });
  for (const e of [side, south, ...chancel]) { corbels(f, e, EAVE - 0.38, BRICK, { pitch: 0.45, w: 0.2, h: 0.5, d: 0.16 }); ledge(f, along(e), BRICK, 0, e.len, EAVE - 0.4, EAVE - 0.2, 0.2); }

  // The roof: two slopes, and five that meet over the chancel. The west gable stands a little above it.
  const o = 0.32, k = (W + o) / W, y = EAVE - (o * (RIDGE - EAVE)) / W, V = ([a, b], h) => [a, h, b], tip = [NAVE, RIDGE, 0], big = APSE.map(([x, z]) => [NAVE + (x - NAVE) * k, z * k]);
  for (const s of [-1, 1]) f.quad(SHEET, [0.3, y, s * (W + o)], [NAVE, y, s * (W + o)], tip, [0.3, RIDGE, 0], [0, W, s * (RIDGE - EAVE)]);
  big.slice(1).forEach((b, i) => { const a = big[i]; f.tri(SHEET, V(a, y), V(b, y), tip, [(a[0] + b[0]) / 2 - NAVE, 4, (a[1] + b[1]) / 2]); });
  for (const e of edges([[0.3, -W - o], ...big, [0.3, W + o]])) if (e.n[0] > -0.9) ledge(f, along(e), SHEET, 0, e.len, y - 0.14, y + 0.02, 0.03, -o); // gutter
  for (let i = 1; i < 23; i++) for (const s of [-1, 1]) p.limb([0.4 + i * 0.77, y + 0.03, s * (W + o)], [0.4 + i * 0.77, RIDGE + 0.03, 0], 0.025, 0.025, RIB, 3); // the folds of the sheet
  p.limb([0.2, RIDGE + 0.03, 0], [NAVE, RIDGE + 0.03, 0], 0.07, 0.07, RIB, 4); cross(p, NAVE, 0, RIDGE - 0.1, 1.6);

  // West front.
  const G = RIDGE + 0.35, top = (z) => EAVE + 0.35 + ((G - EAVE - 0.35) * (W - Math.abs(z))) / W, N = [-1, 0, 0], E1 = [1, 0, 0];
  f.tri(BRICK, [0, EAVE, -W], [0, EAVE, W], [0, G, 0], N); f.tri(BRICK, [0.45, EAVE, -W], [0.45, EAVE, W], [0.45, G, 0], E1);
  for (const s of [-1, 1]) f.quad(BRICK, [0, EAVE, 0], [0, EAVE, s * W], [0, EAVE + 0.35, s * W], [0, G, 0], N), f.quad(BRICK, [0.45, EAVE, 0], [0.45, EAVE, s * W], [0.45, EAVE + 0.35, s * W], [0.45, G, 0], E1), f.quad(CAP, [-0.12, top(W), s * W], [0.5, top(W), s * W], [0.5, G + 0.04, 0], [-0.12, G + 0.04, 0], [0, 1, s * 0.7]), f.quad(CAP, [-0.12, top(W) - 0.2, s * W], [-0.12, top(W), s * W], [-0.12, G + 0.04, 0], [-0.12, G - 0.16, 0], N), f.quad(CAP, [-0.12, top(W) - 0.2, s * W], [0, top(W) - 0.2, s * W], [0, G - 0.16, 0], [-0.12, G - 0.16, 0], [0, -1, 0]);
  for (let z = -4.2; z < 4.4; z += 0.6) if (Math.abs(z) > 0.2) f.block(0, z, -1, 0, 0.26, top(z) - 1.15, top(z) - 0.28, 0.14, BRICK); // the frieze climbs with the gable
  f.window(0, 0, -1, 0, 5.2, 2.5, 5.3, { ...pointed, bars: [2, 3], fw: 0.36 });
  f.block(0, 0, -1, 0, 3.3, foot, 0.12, 1.3, SOCLE);
  f.window(0, 0, -1, 0, 0.12, 1.9, 3.9, { ...pointed, glass: OAK, bar: OAK, door: true, panels: 0, bars: [1, 2], fw: 0.62, out: 0.34 });
  for (const z of [-2.05, 2.05]) buttress(f, 0, z, [-1, 0], foot, 0.75, 7.2);
  // Turrets on the corners: a square shaft that grows out of two buttresses.
  for (const s of [-1, 1]) {
    const z = s * (W - 0.15), x = 0.35, q = 0.62, ring = [[x - q, z - q], [x + q, z - q], [x + q, z + q], [x - q, z + q]];
    f.walls(ring, foot, EAVE + 2.5, BRICK); f.band(ring, EAVE + 0.1, EAVE + 0.35, 0.08, CAP); buttress(f, x - q, z, [-1, 0], foot, 0.8); buttress(f, x, z + s * q, [0, s], foot, 0.8);
    crown(p, f, x, z, q, EAVE + 2.5, 0.85, 1.9, false);
  }
  // The bell-cote over the gable: two pointed openings on every side.
  const b = 1.15, x = 1.05, bell = [[x - b, -b], [x + b, -b], [x + b, b], [x - b, b]], floor = RIDGE + 0.55, high = RIDGE + 3.1;
  f.walls(bell, RIDGE - 1.6, high, BRICK); f.band(bell, floor - 0.12, floor + 0.08, 0.1, CAP);
  for (const e of edges(bell)) for (const t of [-0.5, 0.5]) f.window(...at(e, e.len / 2 + t), ...e.n, floor + 0.3, 0.6, 2.2, { ...pointed, glass: DARK, lit: false, bars: [0, 0], fw: 0.1, out: 0.05 });
  crown(p, f, x, 0, b, high, 1.6, 3.6, true);
}

export default [{ name: 'English church', at: [-297, 568.5], origin: [-308.45, 571.25], heading: 12.9, sea: SEA - 0.15, door: [-2, 0], hall: true, build }];
