// "Tratten", the funnel, boiler house at Norra Dragspelsgatan by the tram stop Marconigatan: a chimney of brick under a shell of pale aluminium that hangs like an upturned funnel over the boilers, on eight slanting legs of concrete that stand
// against a round wall. Where it stands, the size of shell, legs and wall: the city's aerial photo of 2025; its 56 m: OpenStreetMap, and the shadow in that photo is as long as that; the curve: the shadow and photos (looked at only).
// Guesses: the glass under the shell, the height of the wall, the gate. docs/reference/jarnbrott.md
import { paint } from '../core/landmark-kit.js';
import { beam } from '../features/landmarks/facade.js';

const SHELL = paint('#c3c5c1', 'smooth'), SEAM = paint('#a4a8a6', 'smooth'), LEG = paint('#9c998f', 0), WALL = paint('#a5a197', 0), COPING = paint('#8b887f', 0), GLASS = paint('#34424a', 'pane'), POST = paint('#5c6265', 0), SOOT = paint('#2f3032', 0), GATE = paint('#4d5a55', 0), FLOOR = paint('#77756e', 0);
const CURVE = [[11.5, 6.2], [11.55, 6.6], [9.3, 7.8], [7.3, 9.2], [5.6, 11.2], [4.4, 13.6], [3.55, 17], [2.95, 22], [2.45, 29], [2.05, 38], [1.75, 47], [1.65, 52], [1.85, 55.6], [1.85, 56], [1.5, 56], [1.45, 54]]; // r, height
const LEGS = Array.from({ length: 8 }, (_, i) => 1.73 + (i * Math.PI) / 4), OUT = 18.3, IN = 17.9, HIGH = 2.6; // the last three: the round wall
const on = (r, a) => [Math.cos(a) * r, Math.sin(a) * r], circle = (r, n) => Array.from({ length: n }, (_, i) => on(r, (i * 2 * Math.PI) / n));
const GATE_AT = Math.PI * 1.25, HALF = 0.11; // where in the wall, to the street in the north-west
const arc = (r0, r1, a0, a1, n) => [...Array.from({ length: n + 1 }, (_, i) => on(r1, a0 + ((a1 - a0) * i) / n)), ...Array.from({ length: n + 1 }, (_, i) => on(r0, a1 - ((a1 - a0) * i) / n))];

/** `house`: the middle of the outline in far-houses.json that it stands for; `at`, `turn`: its own x and z of 0, degrees counter-clockwise; `solids`: what stops the rider, `high` m.
 * build's `ground`: the height of the ground at its x and z, m; the solids stand at 0 on average. */
export default { name: 'tratten', house: [-2895.8, 5662.8], at: [-2896.7, 5662], turn: 0, solids: [circle(OUT, 24)], high: 56, build };

function build(p, f, ground) {
  const foot = -4;
  const ring = Array.from({ length: 48 }, (_, i) => [GATE_AT + HALF + ((2 * Math.PI - 2 * HALF) * i) / 48, GATE_AT + HALF + ((2 * Math.PI - 2 * HALF) * (i + 1)) / 48]);
  for (const [a, b] of ring) { f.walls(arc(IN, OUT, a, b, 1), foot, HIGH, WALL); p.prism(arc(IN - 0.08, OUT + 0.08, a, b, 1), HIGH, HIGH + 0.12, COPING, COPING); }
  const sill = ground(...on(OUT, GATE_AT)) + 0.05;
  f.walls(arc(IN + 0.1, OUT - 0.1, GATE_AT - HALF, GATE_AT + HALF, 1), foot, sill, WALL); f.walls(arc(IN + 0.1, OUT - 0.1, GATE_AT - HALF, GATE_AT + HALF, 1), sill, HIGH - 0.3, GATE);
  // The real floor is level, cut into the hill; the ground of the game is not cut, so the floor lies on it
  for (let r = 8; r < IN; r += 1.1) for (let i = 0; i < 48; i++) {
    const [a, b] = [i, i + 1].map((k) => (k * Math.PI) / 24), up = ([x, z]) => [x, ground(x, z) + 0.06, z], out = Math.min(r + 1.1, IN);
    f.quad(FLOOR, up(on(r, a)), up(on(r, b)), up(on(out, b)), up(on(out, a)), [0, 1, 0]);
  }

  p.cyl(9.2, 9.2, 7, 32, GLASS, 0, 3.5, 0);
  for (const [x, z] of circle(9.3, 32)) p.box(0.14, 6.6, 0.14, POST, x, 3.3, z);
  p.cyl(9.35, 9.35, 0.9, 32, WALL, 0, 0.45, 0);

  p.lathe(CURVE, 48, SHELL, 0, 0, 0);
  p.lathe([[0.01, 6.9], [11.4, 6.25]], 48, SEAM, 0, 0, 0); p.cyl(1.5, 1.5, 0.1, 16, SOOT, 0, 54, 0);
  for (let i = 0; i < 48; i++) { // the seams between its sheets, from the edge up into the neck
    const a = (i * Math.PI) / 24;
    for (let k = 1; k < 7; k++) { const [r0, y0] = CURVE[k], [r1, y1] = CURVE[k + 1], [x0, z0] = on(r0 + 0.02, a), [x1, z1] = on(r1 + 0.02, a); if (k < 5 || i % 2 === 0) p.limb([x0, y0 + 0.02, z0], [x1, y1 + 0.02, z1], 0.035, 0.035, SEAM, 4); }
  }
  for (const a of LEGS) { const [x0, z0] = on(8.4, a), [x1, z1] = on(IN - 0.1, a); beam(p, [x0, 7.3, z0], [x1, HIGH - 0.5, z1], 1.05, LEG); }
}
