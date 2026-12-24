// The cranes on Ringön: at the shipyard with the floating docks a harbour crane of 1960 and two tower cranes, and at the boatyard further west
// an old yellow one that lifts leisure boats. Which they are, their sizes and shapes: "Hamn- och varvskranar i Västra Götalands län" (Västarvet
// 2018); where they stand and the way their jibs point: the city's aerial photo of 2025. See docs/reference/shipyard-cranes.md.
// Frame as in shipyard-cranes.js: u along the rails (above the slewing ring: the way the jib points), v across, y up.
import { DROP } from '../core/low-water.js';
import { parts, rect } from './shipyard-cranes.js';

const BLUE = '#42608c', YELLOW = '#c09a40', STEEL = '#55504b', PALE = '#b9b7ae', CREAM = '#cfc79c', WHITE = '#dcdbd2', TURQUOISE = '#86aeb0', CONCRETE = '#a39e94', GREY = '#6f7c86', WHEEL = '#4a3a32';
const PANE = { hex: '#3f5a68', g: 1, lit: 0 };

/** `rail` and `way`: the direction of the rails and of the jib, radians counter-clockwise from east; `luff`: how steeply the jib stands. */
const crane = (c, build) => ({ ...c, slew: c.way - c.rail, build });
export const RINGON_CRANES = [
  crane({ name: 'Ringön, crane of 1960', e: 548.3, n: 1372, rail: 0.56, way: 2.27, luff: 0.75, jib: '#b2604c', legs: '#8d4656', gauge: 6 }, harbourCrane),
  crane({ name: 'Ringön, tower crane', e: 557.5, n: 1421, rail: -1.03, way: 0.94, luff: 0.85, jib: '#b0543d', legs: '#9c4a38', gauge: 4.6 }, towerCrane),
  crane({ name: 'Ringön, boatyard crane', e: 102.3, n: 1070.8, rail: 0.72, way: 0.93, luff: 0.9, jib: '#c4a03c', legs: TURQUOISE }, boatCrane),
];
const DOCK_WALL = 10.3; // m from the water to the top of the large dock's wall (floating-docks.js)
const ON_DOCK = { e: 582.9, n: 1357, rail: 1.754, way: -0.05, slew: -0.05 - 1.754, luff: 0.64, jib: '#42699a', legs: CREAM };

/** Builder for one of them; `tips` collects where the red lamps go, as in shipyard-cranes.js. */
export const ringonCrane = (c, tips) => (s, _ring, ground) => {
  const cos = Math.cos(c.rail), sin = Math.sin(c.rail), world = ([u, v]) => [c.e + u * cos - v * sin, c.n + u * sin + v * cos], h = (u, v) => ground(...world([u, v]));
  s.finish([BLUE, YELLOW, WHITE, c.jib, c.legs], 0.6); s.finish([STEEL, WHEEL], 0.7);
  s.at(c.e, c.n, c.rail);
  if (c.gauge) for (const v of [-c.gauge / 2, c.gauge / 2]) for (let u = -32; u < 32; u += 4) { // rails, flush with the quay, as far as it is level
    const a = h(u, v), b = h(u + 4, v);
    if (Math.abs(a - h(0, v)) < 0.3 && Math.abs(b - h(0, v)) < 0.3) s.quad([u, v - 0.09, a + 0.05], [u + 4, v - 0.09, b + 0.05], [u + 4, v + 0.09, b + 0.05], [u, v + 0.09, a + 0.05], STEEL);
  }
  const t = parts(s, c, h), feet = c.build(s, c, t, 0);
  for (const [u, , y] of t.tips) tips.push([c.e + u * Math.cos(c.way), y, c.n + u * Math.sin(c.way)]);
  if (c.build === harbourCrane) { // and the end of the jib on the dock beside it: ships.js draws that one, without lamps
    const { e, n, way, luff } = ON_DOCK, u = 30 * Math.cos(luff) - 0.9;
    tips.push([e + u * Math.cos(way), DOCK_WALL + 14.3 + 30 * Math.sin(luff) - DROP, n + u * Math.sin(way)]);
  }
  return feet.map((r) => r.map(world));
};

/** The jib: its foot, a point along it, and the outline of the framework there. */
function boom(c, t, foot, L) {
  const d = [Math.cos(c.luff), Math.sin(c.luff)], P = (q, up = 0) => [foot[0] + d[0] * L * q - d[1] * up, foot[1] + d[1] * L * q + d[0] * up];
  return { P, cut: (q, deep, wide) => t.across(P(q), d, deep, wide) };
}

/** Kampnagel, Hamburg 1960, from the yard at Lindholmen, here since 1990. Gauge 6 m, 20 tons at 18 m, 8 tons at 30 m, lifts 41 m; its counterweight sits on a rocker. */
function harbourCrane(s, c, t) {
  const X = 4, Y = c.gauge / 2, RING = 17, LEGS = c.legs, JIB = c.jib, leg = (u, v, y) => { const q = (y - 1.9) / (RING - 2.5); return [u * (1 - 0.68 * q), v * (1 - 0.57 * q)]; };
  for (const u of [-X, X]) for (const v of [-Y, Y]) {
    t.bogie(u, v);
    t.hull(rect(u, v, 0.42, 0.4).map((p) => [...p, 1.9]), rect(...leg(u, v, RING - 0.6), 0.5, 0.5).map((p) => [...p, RING - 0.6]), LEGS);
  }
  { // the frame that ties the legs halfway up, and the cone below the slewing ring
    const [x, y] = leg(X, Y, 10);
    for (const v of [-y, y]) s.box(-x, x, v - 0.25, v + 0.25, 9.5, 10.3, LEGS);
    for (const u of [-x, x]) s.box(u - 0.25, u + 0.25, -y, y, 9.5, 10.3, LEGS);
    t.hull(rect(0, 0, 0.45, 0.45).map((p) => [...p, 11.2]), rect(0, 0, 1.3, 1.3).map((p) => [...p, RING - 0.6]), LEGS);
    s.railing(rect(0, 0, x, y), 10.3, 1.05, PALE, 1.8);
    t.ladder([X * 0.6, Y + 0.55, 2.6], [x * 0.6, y + 0.4, 10.6]); t.ladder([0.9, 0, 10.3], [1.6, 0, RING - 0.8]);
  }
  s.prism(t.disc(2.2), RING - 0.7, RING, LEGS, STEEL, STEEL); s.prism(t.disc(3, 12), RING - 0.8, RING - 0.7, STEEL, STEEL, STEEL); s.railing(t.disc(2.95, 12), RING - 0.7, 1.05, PALE, 3);

  t.turn();
  const y0 = RING + 0.5, L = 33, foot = [2.2, 19];
  s.prism(rect(-0.8, 0, 5.4, 2.3), RING, y0, STEEL, STEEL, STEEL);
  t.house([[-6.1, -2.3], [-1.1, -2.3], [-1.1, 2.3], [-6.1, 2.3]], y0, 21.5, BLUE, 19.4);
  t.cab(1.3, 4.6, -2.5, -0.95, y0, 20.4, BLUE); s.box(-1.1, 1.3, -2.3, -1.1, y0, 20.4, BLUE); s.box(-1.1, 2.4, 1.1, 2.3, y0, 20.1, BLUE);
  // The yellow mast, and on top of it the rocker: the counterweight behind, in front a rod that carries the jib.
  t.hull(rect(0, 0, 1.1, 0.95).map((p) => [...p, y0]), rect(0, 0, 0.8, 0.8).map((p) => [...p, 29.6]), YELLOW);
  s.box(-0.9, 1.3, -0.95, 0.95, 28.6, 29.5, YELLOW); s.box(-1.1, 1.5, -1.3, 1.3, 27.4, 27.55, STEEL); s.railing(rect(0.2, 0, 1.3, 1.3), 27.55, 1, PALE, 1.3);
  const { P, cut } = boom(c, t, foot, L), q = P(7.1 / L, 0.7), pin = [-0.2, 30.4], ARM = 3.8, ROD = 8.1;
  const dx = q[0] - pin[0], dy = q[1] - pin[1], far = Math.hypot(dx, dy), turn = Math.atan2(dy, dx) + Math.acos(Math.min(1, (ARM * ARM + far * far - ROD * ROD) / (2 * ARM * far)));
  const at = (r, a) => [pin[0] + r * Math.cos(turn + a), pin[1] + r * Math.sin(turn + a)], nose = at(ARM, 0), tail = at(6.8, 2.95);
  t.girder([[...nose, 0.6, 1.1], [...pin, 1.5, 1.3], [...tail, 1.9, 1.7]], YELLOW);
  s.beam([pin[0], -1, pin[1]], [pin[0], 1, pin[1]], 0.45, 0.45, STEEL, 12, true);
  for (const v of [-0.6, 0.6]) { t.bar([nose[0], v, nose[1]], [q[0], v, q[1]], 0.13, 0.13, YELLOW); t.bar([-0.9, v, 25.3], [-4.6, v * 2.4, 21.5], 0.14, 0.14, YELLOW); }
  t.lattice(cut(0, 0.5, 1.9), cut(0.2, 1.7, 1.7), 4, JIB, 0.13, 0.06); t.lattice(cut(0.2, 1.7, 1.7), cut(0.94, 1, 1.1), 15, JIB, 0.12, 0.055);
  t.hull(cut(0.94, 1.1, 1.2), cut(1, 1, 1), JIB);
  for (const k of [0.95, 1]) { const p = P(k, 0.4); s.beam([p[0], -0.5, p[1]], [p[0], 0.5, p[1]], 0.45, 0.45, JIB, 12, true); }
  const tip = P(1);
  for (const v of [-0.45, -0.15, 0.15, 0.45]) s.rope([0.8, v, 29.7], [P(0.96, 0.9)[0], v, P(0.96, 0.9)[1]]);
  t.hook(tip[0] - 0.4, tip[1] - 0.4, 15, 0.9);
  t.tips.push([tip[0], 0, tip[1] + 1], [pin[0], 0, pin[1] + 1.6]);
  return [-X, X].flatMap((u) => [-Y, Y].map((v) => rect(u, v, 2.7, 0.55)));
}

/** Liebherr 45A/55 of 1964, once on the city's building sites. The jib is 30 m long; how high it stands is measured in a photo. */
function towerCrane(s, c, t) {
  const Y = c.gauge / 2, HIGH = 20, APEX = 27.6, RED = c.jib;
  for (const v of [-Y, Y]) {
    s.box(-2.9, 2.9, v - 0.2, v + 0.2, 0.55, 1.05, c.legs);
    for (const u of [-2.4, 2.4]) s.beam([u, v - 0.14, 0.38], [u, v + 0.14, 0.38], 0.36, 0.36, WHEEL, 10, true);
  }
  for (const u of [-2.4, 2.4]) s.box(u - 0.18, u + 0.18, -Y, Y, 0.75, 1.1, c.legs);
  for (const d of [-1, 1]) s.box(-1.9, 1.9, d * 1.55 - 0.55, d * 1.55 + 0.55, 1.1, 2.3, CONCRETE); // ballast
  for (const u of [-2.4, 2.4]) for (const v of [-Y, Y]) t.bar([u, v, 1.05], [Math.sign(u) * 0.7, Math.sign(v) * 0.7, 4.6], 0.1, 0.1, c.legs);
  t.lattice(rect(0, 0, 0.75, 0.75).map((p) => [...p, 1.05]), rect(0, 0, 0.75, 0.75).map((p) => [...p, HIGH - 0.5]), 15, RED, 0.1, 0.045);
  t.ladder([0, 0, 1.2], [0, 0, HIGH - 0.8]);
  t.turn();
  s.prism(t.disc(1.1, 10), HIGH - 0.5, HIGH, STEEL, STEEL, STEEL);
  t.cab(0.7, 2, -1.75, -0.75, HIGH - 2.1, HIGH - 0.1, RED);
  t.lattice(rect(0, 0, 0.7, 0.7).map((p) => [...p, HIGH]), rect(-0.1, 0, 0.12, 0.2).map((p) => [...p, APEX]), 6, RED, 0.09, 0.045);
  s.box(-1.8, -0.7, -0.6, 0.6, HIGH + 0.1, HIGH + 1.2, RED); // winch
  for (const v of [-0.4, 0.4]) { t.bar([-0.6, v, HIGH + 0.2], [-4.4, v * 0.5, HIGH - 0.2], 0.09, 0.08, RED); s.rope([-0.1, v * 0.3, APEX], [-4.4, v * 0.5, HIGH - 0.1]); }
  s.beam([-4.4, -0.35, HIGH - 0.2], [-4.4, 0.35, HIGH - 0.2], 0.3, 0.3, RED, 10, true);
  slimJib(s, c, t, [0.9, HIGH + 0.2], [-0.1, APEX], 12);
  t.tips.push([-0.1, 0, APEX + 0.4]);
  return [rect(0, 0, 3, Y + 0.3)];
}

/** Raimondi LR 60, with a portal made by the yard: it rides on the side wall of the large dock. `top` = the height of that wall. */
export function dockCrane(s, top) {
  const c = ON_DOCK, t = parts(s, c, () => top), W = 1.2, HIGH = top + 13;
  s.finish([c.jib, CREAM, GREY], 0.6);
  s.at(c.e, c.n, c.rail);
  for (const v of [-W, W]) { s.box(-1.9, 1.9, v - 0.14, v + 0.14, top + 0.25, top + 0.6, GREY); for (const u of [-1.4, 1.4]) s.box(u - 0.16, u + 0.16, v - 0.14, v + 0.14, top + 0.1, top + 2.5, GREY); }
  s.box(-1.7, 1.7, -W - 0.2, W + 0.2, top + 2.5, top + 4.7, GREY, STEEL, STEEL);
  t.lattice(rect(0, 0, 0.6, 0.6).map((p) => [...p, top + 4.7]), rect(0, 0, 0.6, 0.6).map((p) => [...p, HIGH - 0.5]), 8, CREAM, 0.09, 0.045);
  t.ladder([0, 0, top + 4.8], [0, 0, HIGH - 0.6]);
  t.turn();
  s.prism(t.disc(0.95, 10), HIGH - 0.5, HIGH, STEEL, STEEL, STEEL);
  s.box(-5.4, 1, -0.7, 0.7, HIGH, HIGH + 0.45, CREAM); s.railing(rect(-2.2, 0, 3.2, 0.7), HIGH + 0.45, 1, PALE, 1.6);
  s.box(-5.9, -4.7, -0.9, 0.9, HIGH - 0.9, HIGH + 1.3, CONCRETE); s.box(-4.2, -3, -0.55, 0.55, HIGH + 0.45, HIGH + 1.5, CREAM); // counterweight and winch
  t.cab(0.2, 1.5, -1.8, -0.75, HIGH - 0.3, HIGH + 1.7, CREAM);
  const apex = [-5, HIGH + 7.9];
  for (const v of [-0.55, 0.55]) { t.bar([-1.6, v, HIGH + 0.4], [apex[0], v * 0.4, apex[1]], 0.09, 0.08, c.jib); t.bar([-3.4, v, HIGH + 0.4], [apex[0], v * 0.4, apex[1]], 0.09, 0.08, c.jib); }
  for (const q of [0.3, 0.55, 0.8]) s.beam([-1.6 + (apex[0] + 1.6) * q, 0, HIGH + 0.4 + 7.5 * q], [-3.4 + (apex[0] + 3.4) * q, 0, HIGH + 0.4 + 7.5 * q], 0.05, 0.05, c.jib, 4);
  slimJib(s, c, t, [-0.9, HIGH + 0.7], apex, 11);
}

/** The 30 m jib of a tower crane, on ropes from the peak behind it. */
function slimJib(s, c, t, foot, peak, drop) {
  const { P, cut } = boom(c, t, foot, 30), tip = P(1);
  t.lattice(cut(0, 0.25, 0.9), cut(0.12, 0.85, 0.85), 4, c.jib, 0.075, 0.04); t.lattice(cut(0.12, 0.85, 0.85), cut(0.9, 0.75, 0.75), 24, c.jib, 0.07, 0.035); t.lattice(cut(0.9, 0.75, 0.75), cut(1, 0.2, 0.3), 3, c.jib, 0.06, 0.035);
  for (const v of [-0.25, 0.25]) { s.rope([peak[0], v, peak[1]], [P(0.9, 0.4)[0], v, P(0.9, 0.4)[1]]); s.rope([peak[0], v * 0.4, peak[1]], [tip[0], v * 0.4, tip[1]]); }
  s.beam([tip[0], -0.2, tip[1]], [tip[0], 0.2, tip[1]], 0.3, 0.3, c.jib, 10, true);
  t.hook(tip[0], tip[1] - 0.2, drop, 0.5);
  t.tips.push([tip[0], 0, tip[1] + 0.6]);
}

/** The boatyard's crane: maker unknown, no later than the 1950s, from the yard at Lindholmen. Gauge 7 m, 20 tons; on concrete blocks instead of rails. */
function boatCrane(s, c, t) {
  const X = 3.5, RING = 12.4, LEVELS = [0.9, 6.6, RING - 0.5], LEGS = c.legs, JIB = c.jib;
  const corner = (i, y) => { const q = 1 - (0.16 * (y - 0.9)) / (RING - 1.4), [a, b] = [[1, 1], [-1, 1], [-1, -1], [1, -1]][i % 4]; return [a * X * q, b * X * q, y]; };
  for (let i = 0; i < 4; i++) {
    const [u, v] = corner(i, 0.9);
    s.box(u - 0.6, u + 0.6, v - 0.6, v + 0.6, -0.3, 0.9, CONCRETE);
    t.bar(corner(i, 0.9), corner(i, RING - 0.5), 0.22, 0.2, LEGS);
    for (let l = 1; l < 3; l++) {
      t.bar(corner(i, LEVELS[l]), corner(i + 1, LEVELS[l]), 0.15, 0.15, LEGS);
      if (l === 2) { t.bar(corner(i, LEVELS[1]), corner(i + 1, LEVELS[2]), 0.09, 0.09, LEGS); t.bar(corner(i + 1, LEVELS[1]), corner(i, LEVELS[2]), 0.09, 0.09, LEGS); } else for (const [a, b, k] of [[i, i + 1, 0.3], [i + 1, i, 0.3]]) { // knees, with room for a boat below
        const p = corner(a, LEVELS[1]), q = corner(b, LEVELS[1]); t.bar(corner(a, 3.6), [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k, LEVELS[1]], 0.09, 0.09, LEGS);
      }
    }
  }
  const deck = rect(0, 0, 3.6, 3.6); s.prism(deck, RING - 0.5, RING - 0.3, LEGS, STEEL, STEEL); s.railing(deck, RING - 0.3, 1.05, LEGS, 1.8);
  t.ladder([X + 0.35, 1.6, 0.6], [X * 0.84 + 0.35, 1.6, RING + 0.6]);
  s.prism(t.disc(1.9), RING - 0.3, RING + 0.4, STEEL, STEEL, STEEL);
  t.turn();
  s.prism(rect(-0.6, 0, 3.9, 1.9), RING + 0.4, RING + 0.7, STEEL, STEEL, STEEL);
  t.house([[-4.4, -2], [-0.2, -2], [-0.2, 2], [-4.4, 2]], RING + 0.7, RING + 4.1, WHITE, RING + 2);
  t.cab(1, 2.9, -2.2, -0.95, RING + 0.7, RING + 3, WHITE);
  // The jib and the tie above it carry a short pointed frame between them, which keeps the hook level while they rise.
  const L = 17, { P, cut } = boom(c, t, [2.7, RING + 1], L), knee = P(1), top = [0, RING + 7.6], back = [knee[0] - 1, knee[1] + 1.5], tip = [knee[0] + 6.3, knee[1] - 2.6];
  for (const v of [-1, 1]) { t.bar([2.7, v, RING + 0.7], [top[0], v * 0.75, top[1]], 0.15, 0.13, JIB); t.bar([-1.4, v, RING + 0.7], [top[0], v * 0.75, top[1]], 0.15, 0.13, JIB); t.bar([2, v * 0.94, RING + 2.6], [-1, v * 0.94, RING + 2.6], 0.09, 0.09, JIB); }
  t.lattice(cut(0, 0.4, 2.2), cut(0.25, 1.3, 1.8), 3, JIB, 0.12, 0.06); t.lattice(cut(0.25, 1.3, 1.8), cut(1, 0.5, 1.2), 8, JIB, 0.11, 0.055);
  t.lattice(t.across(top, [back[0] - top[0], back[1] - top[1]], 0.4, 1.4), t.across(back, [back[0] - top[0], back[1] - top[1]], 0.35, 1), 9, JIB, 0.08, 0.045);
  t.flyJib(knee, back, tip, 4, 1.2);
  t.girder([[0.8, top[1] + 0.2, 0.6, 1.5], [-3, top[1] - 0.4, 0.8, 1.5]], JIB); s.beam([-3.4, -0.9, top[1] - 0.5], [-3.4, 0.9, top[1] - 0.5], 0.75, 0.75, JIB, 14, true); // counterweight
  for (const v of [-0.3, 0.3]) s.rope([-1.5, v, RING + 4.1], [back[0], v, back[1]]);
  t.hook(tip[0], tip[1] - 0.4, 12, 0.7);
  return [0, 1, 2, 3].map((i) => rect(...corner(i, 0.9).slice(0, 2), 0.7, 0.7));
}
