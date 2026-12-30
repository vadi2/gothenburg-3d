// Kunskapsgatan at Lindholmen: a double door of blue-green steel under a flat arch in the blasted rock on its west side, a rusty pipe beside it,
// and steel netting over the rock south of it. After a photo in the city's study of the tram tunnel (docs/reference/stigbergstorget.md); how far north
// it lies is read off the aerial photo of 2025, where the rock has a deep notch there. The photo's second door is left out: nothing shows where it is.
import { createSites, paint } from '../core/landmark-kit.js';
import { facade } from './landmarks/facade.js';

const AT = [-2001.7, 330], ROT = (95 * Math.PI) / 180; // +x runs north along the foot of the rock, +z out to the street
const ROCK = ['#7b7b79', '#727270', '#838381', '#777775'].map((c) => paint(c, 'ochre')), DOOR = paint('#4b5d63', 0), SEAM = paint('#2c363a', 0), FRAME = paint('#77756d', 0), PIPE = paint('#6f4630', 0), WIRE = paint('#a3a6a5', 0);
const WIDE = 2, SPRING = 2.8, CROWN = 3.3, LONG = 5.5, OVER = 1.1, SIDE = 1.6; // m: half the door, its height at the sides and in the middle, half the piece of rock round it, how much higher that is than the door, and how high at its ends

export default {
  name: 'lindholmen-tunnel-door',
  order: 13, // after the ground, before the plants
  async init(ctx) {
    const { site } = await createSites(ctx, 'lindholmen-tunnel-door');
    const cos = Math.cos(ROT), sin = Math.sin(ROT), world = (x, z) => [AT[0] + x * cos + z * sin, AT[1] - x * sin + z * cos];
    const foot = ctx.heightAt(...AT), ground = (x, z) => ctx.heightAt(...world(x, z)) - foot;
    site('lindholmen-tunnel-door', ...AT, ROT, [...AT], (p) => { const f = facade(p); rock(f, ground); door(p, f); net(f, (x, z) => ground(x, z) - (ctx.sunkAt?.(...world(x, z)) ?? 0)); f.done(); });
    ctx.addCollider(Float64Array.from([[-LONG + 1, 0.2], [LONG - 1, 0.2], [LONG - 1, -3], [-LONG + 1, -3]].flatMap((q) => world(...q))), 'landmark');
  },
};

const rough = (i, j) => Math.sin(i * 12.7 + j * 4.3) * 0.5 + Math.sin(i * 5.1 - j * 9.7) * 0.5;

/** The rock round the door: it juts out of the cut face behind it, and runs out into that at both ends. */
function rock(f, ground) {
  const us = [-LONG, -4.4, -3.4, -2.6, -WIDE, -0.7, 0.7, WIDE, 2.6, 3.4, 4.4, LONG], back = -4;
  const spot = (i, j) => {
    const x = us[i], end = i === 0 || i === us.length - 1, side = Math.abs(x) <= WIDE, crest = Math.min(ground(x, back) + 0.05, CROWN + OVER - Math.max(0, Math.abs(x) - WIDE) * 0.7);
    if (end) { const z = back * (j / 5); return [x, Math.min(ground(x, z), SIDE) - 0.08, z]; }
    const lift = (1 - ((Math.abs(x) - 1) / LONG) ** 2) * 0.25;
    const row = side ? [[-0.4, 0], [SPRING, 0], [CROWN, 0], [CROWN + 0.55, -0.15]][j] : [[-0.4, 0], [1.3, -0.05], [2.7, -0.2], [3.5, -0.45]][j];
    if (row) return [x + (side || j === 0 ? 0 : rough(i, j) * 0.18), row[0] + (side && j < 3 ? 0 : lift + rough(j, i) * 0.12) - (side ? 0 : Math.max(0, Math.abs(x) - 3) * 0.5 * (j > 1)), row[1] + (side && j < 3 ? 0 : rough(i + 3, j) * 0.14)];
    return j === 4 ? [x, crest - 0.1 + rough(i, 9) * 0.1, back + 1.2] : [x, crest, back];
  };
  for (let i = 0; i + 1 < us.length; i++) for (let j = 0; j < 5; j++) {
    if (j < 2 && us[i] >= -WIDE && us[i + 1] <= WIDE) continue; // the door
    const [a, b, c, d] = [spot(i, j), spot(i + 1, j), spot(i + 1, j + 1), spot(i, j + 1)], out = [0, j > 2 ? 1 : 0.3, j > 2 ? 0.3 : 1], hex = ROCK[(i * 3 + j * 5) % 4];
    f.tri(hex, a, b, c, out); f.tri(ROCK[(i + j * 3 + 1) % 4], a, c, d, out);
  }
}

function door(p, f) {
  const deep = -0.35, n = 10, arch = Array.from({ length: n + 1 }, (_, i) => { const x = -WIDE + (2 * WIDE * i) / n; return [x, SPRING + (CROWN - SPRING) * (1 - (x / WIDE) ** 2)]; });
  // The leaves up to the arch, the reveal round them and a frame of concrete on the rock.
  for (let i = 0; i < n; i++) {
    const [[x0, y0], [x1, y1]] = [arch[i], arch[i + 1]];
    f.quad(DOOR, [x0, -0.1, deep], [x1, -0.1, deep], [x1, y1, deep], [x0, y0, deep], [0, 0, 1]);
    f.quad(FRAME, [x0, y0, deep], [x1, y1, deep], [x1, y1, 0.1], [x0, y0, 0.1], [0, -1, 0]);
    f.quad(FRAME, [x0, y0, 0.1], [x1, y1, 0.1], [x1, y1 + 0.3, 0.1], [x0, y0 + 0.3, 0.1], [0, 0, 1]);
    f.quad(FRAME, [x0, y0 + 0.3, 0.1], [x1, y1 + 0.3, 0.1], [x1, y1 + 0.3, -0.5], [x0, y0 + 0.3, -0.5], [0, 1, 0]);
    // What the arch leaves of the rock's square hole.
    f.quad(FRAME, [x0, y0 + 0.2, 0.02], [x1, y1 + 0.2, 0.02], [x1, CROWN + 0.1, 0.02], [x0, CROWN + 0.1, 0.02], [0, 0, 1]);
  }
  for (const s of [-1, 1]) {
    f.quad(FRAME, [s * WIDE, -0.2, deep], [s * WIDE, SPRING, deep], [s * WIDE, SPRING, 0.1], [s * WIDE, -0.2, 0.1], [-s, 0, 0]);
    f.block(s * (WIDE + 0.15), -0.2, 0, 1, 0.3, -0.2, SPRING + 0.3, 0.3, FRAME);
    f.block(s * 0.14, deep, 0, 1, 0.04, 0.95, 1.3, 0.09, SEAM); // a handle
    for (const y of [0.25, 1.55, 2.6]) f.block(s * 0.98, deep, 0, 1, 1.75, y, y + 0.08, 0.04, DOOR);
    for (const y of [0.5, 2.2]) f.block(s * 1.88, deep, 0, 1, 0.12, y, y + 0.22, 0.07, SEAM);
  }
  f.block(0, deep, 0, 1, 0.03, 0, CROWN - 0.02, 0.012, SEAM);
  p.limb([2.75, -0.2, 0.22], [2.75, 2.5, 0.22], 0.08, 0.08, PIPE, 8); p.limb([2.75, 2.5, 0.22], [2.75, 2.75, -0.6], 0.08, 0.08, PIPE, 8);
}

/** Netting laid over the rock up to the wall, from where the ground begins to rise: strands both ways aslant. */
function net(f, ground) {
  const from = -21, to = -LONG - 0.5, step = 0.4, half = 0.011, rows = 12;
  // The lower edge (v = 0) lies where the rock starts to rise, further from the street towards the south; the upper one (v = 1) on the slope.
  const at = (x, v) => { const south = to - x, z = -0.3 - 0.11 * south - v * (2.3 - 0.06 * south); return [x, ground(x, z) + 0.1, z]; };
  const strand = (x0, v0, x1, v1) => {
    const a = at(x0, v0), b = at(x1, v1), level = v0 === v1, out = (q, s) => (level ? [q[0], q[1] + s * half, q[2] - s * half] : [q[0] + s * half, q[1], q[2]]);
    f.quad(WIRE, out(a, -1), out(a, 1), out(b, 1), out(b, -1), [0, 1, 1]);
  };
  for (let i = 0; from + i * step < to; i++) for (let j = 0; j < rows; j++) for (const s of [-1, 1]) {
    const x = from + (i + ((j % 2 === 0) === (s > 0) ? 0 : 0.5)) * step; // zigzags that meet: a net of diamonds
    strand(x, j / rows, x + (s * step) / 2, (j + 1) / rows);
  }
  for (const v of [0, 1]) for (let x = from; x < to; x += 1) for (const o of [0, 0.012]) strand(x, v + o, Math.min(x + 1, to), v + o);
}
