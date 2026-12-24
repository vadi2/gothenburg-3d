// A three-axle box lorry with the tall, flat cab of the lorries built at Tuve. The cab is one skin round a rounded
// rectangle that leans back towards the roof; panes, lamps and gaps lie on that skin. As in body.js: +z = forward, +x = left.
import { Mesher, PART as P, interior } from '../../traffic/models.js';
import { BLINK, COLOR as C } from './body.js';
import { BACK as BEHIND, SIDE } from './liveries.js';

const BOX = [0xd9dad8, P.GLOSSY], RAIL = [0x9a9fa3, P.GLOSSY], GREY = [0x34383c, P.FIXED], LAMP_BACK = [0x15181b, P.GLOSSY];
const lerp = (a, b, t) => a + (b - a) * t;
const range = (n, a = 0, b = 1) => Array.from({ length: n + 1 }, (_, i) => lerp(a, b, i / n));
const steps = (list, y) => { let i = 1; while (i < list.length - 1 && y > list[i][0]) i++; const [a, b] = [list[i - 1], list[i]]; return lerp(a[1], b[1], Math.max(0, Math.min(1, (y - a[0]) / (b[0] - a[0])))); };

const F = 5.1, BACK = 2.85, R = 0.5, AXLES = [3.72, -2.35, -3.7], BED = 1.12;
const LEAN = [[0.35, 0.03], [0.6, 0], [1.25, 0], [2.0, 0.05], [3.0, 0.2], [3.4, 0.36], [3.72, 0.66]];  // how far the front lies back
const WAIST = [[0.35, 1.235], [0.7, 1.25], [2.0, 1.25], [3.0, 1.2], [3.4, 1.16], [3.72, 1.08]];          // half the width
const SCREEN = [1.98, 2.98], DOOR = [4.52, 3.32], CORNER = 0.3;

/** A steel wheel with holes round a hub. In front the disc stands out, behind, where there are two on each side, it lies deep. */
function steelWheel(m, s, z, detail, front) {
  const part = front ? P.STEERED_WHEEL : P.WHEEL, n = [8, 10, 30][detail], rim = R * 0.58, deep = front ? 0.03 : 0.15, outer = 1.24, as = ([hex]) => [hex, part];
  m.centre = [s * (outer - 0.14), R, z];
  const turn = (profile, look, c = n) => m.grid(c, profile.length - 1, (i, j) => {
    const k = (i / c) * 2 * Math.PI * -s, [q, x] = profile[j];
    return [s * (outer - x), R + Math.sin(k) * q, z + Math.cos(k) * q];
  }, look);
  const tyre = [0x17171a, part], steel = [0xa3a8ab, part], wide = front ? 0.3 : 0.56;
  if (!detail) { turn([[R, wide], [R, 0.01], [rim, 0]], tyre); turn([[rim, 0], [0.001, 0.03]], steel); m.centre = [0, 0, 0]; return; }
  turn(detail === 2 ? [[rim, wide], [R, wide - 0.03], [R, 0.03], [R * 0.97, 0.006], [R * 0.8, 0], [rim * 1.05, 0.012], [rim, 0.03]] : [[R, wide], [R, 0.02], [rim, 0.02]], tyre);
  turn(detail === 2 ? [[rim, 0.03], [rim * 0.95, 0.035], [rim * 0.9, deep + 0.05]] : [[rim, 0.02], [rim * 0.9, deep + 0.05]], steel);
  turn([[rim * 0.9, deep + 0.05], [0.17, deep], [0.13, deep]], steel);
  turn([[0.13, deep], [0.115, front ? 0.0 : 0.02], [0.09, front ? -0.01 : 0.01], [0.001, front ? -0.01 : 0.01]], as(C.HOUSING), detail === 2 ? 18 : 6);
  if (detail === 2) for (let k = 0; k < 10; k++) {
    const a = (k / 10) * 2 * Math.PI, at = (b, q, x) => [s * (outer - x), R + Math.sin(b) * q, z + Math.cos(b) * q];
    m.grid(8, 1, (i, j) => { const b = (i / 8) * 2 * Math.PI, r = j ? 0.001 : 0.02; return at(a + Math.cos(b) * s * r / 0.215, 0.215 + Math.sin(b) * r, deep + 0.012); }, as(C.GAP)); // a hole
    m.bar(at(a + 0.3, 0.15, deep + 0.004), at(a + 0.3, 0.15, deep - 0.022), 0.011, as(C.CHROME), 6);                                                                      // a nut
  }
  m.centre = [0, 0, 0];
}

export function* buildLorry(THREE, spec, detail) {
  const m = new Mesher(), near = detail === 2, both = { mirror: true }, pick = (...a) => a[detail];

  // ---------- the cab: a = 0 middle of the front, 1 start of the corner, 2 end of it, 3 rear edge
  const skin = (a, y, out = 0) => {
    const w = steps(WAIST, y), f = F - steps(LEAN, y), k = w - CORNER, bow = 0.07;
    if (a <= 1) return [a * k, y, f + out - bow * a * a];
    if (a <= 2) { const q = (a - 1) * Math.PI / 2; return [k + (CORNER + out) * Math.sin(q), y, f - bow - CORNER + (CORNER + out) * Math.cos(q)]; }
    return [w + out, y, lerp(f - bow - CORNER, BACK, a - 2)];
  };
  const side = (z) => 2 + (F - 0.37 - z) / (F - 0.37 - BACK); // a of a place on the side, near the belt
  const arch = (z) => { const d = z - AXLES[0], r = R + 0.09; return Math.abs(d) < r ? R + Math.sqrt(r * r - d * d) : 0; };
  const PILLAR = [1.55, 1.95], w0 = side(DOOR[0]), w1 = side(3.52);
  const as = [...range(pick(1, 1, 5)), ...range(pick(1, 1, 6), 1, PILLAR[0]).slice(1), ...range(pick(1, 1, 4), PILLAR[0], 2).slice(1),
    ...[...range(pick(4, 6, 14), 0, Math.PI).map((q) => side(AXLES[0] + Math.cos(q) * (R + 0.089))), w0, w1, 3].sort((p, q) => p - q).filter((v, i, l) => v > 2.01 && (i === 0 || v - l[i - 1] > 1e-3))];
  const ys = pick([0.36, 1.1, SCREEN[0], SCREEN[1], 3.4, 3.72], [0.36, 1.1, SCREEN[0], SCREEN[1], 3.4, 3.72], [0.36, 0.42, 0.7, 1.12, 1.5, 1.9, SCREEN[0], 2.3, 2.65, 2.9, SCREEN[1], 3.15, 3.4, 3.58, 3.68, 3.72]);
  const pane = (i, j) => { const a = (as[i] + as[i + 1]) / 2, y = (ys[j] + ys[j + 1]) / 2; return y > SCREEN[0] && y < SCREEN[1] && (a < PILLAR[0] || (a > w0 && a < w1)); };
  const point = (i, j) => { const p = skin(as[i], ys[j]); return [p[0], as[i] > 2 ? Math.max(p[1], Math.min(arch(p[2]), 1.12)) : p[1], p[2]]; };
  m.grid(as.length - 1, ys.length - 1, point, (i, j) => (pane(i, j) ? (near ? null : C.PANE) : ys[j + 1] <= 0.71 ? GREY : C.PAINT), { mirror: true, seam: true });
  const roof = (i, j) => { const p = skin(as[i], 3.72); return [p[0] * (1 - j), 3.72 + [0, 0.05][j], p[2]]; };
  m.grid(as.length - 1, 1, roof, C.PAINT, { mirror: true, seam: true });
  m.grid(1, 1, (i, j) => [i ? 1.1 : -1.1, j ? 3.72 : 0.7, BACK], (i, j) => GREY, { inside: true });
  yield;

  const patch = (a0, a1, y0, y1, look, { ni = 4, nj = 1, out = 0.006, mirror = true } = {}) => {
    const [n, k] = near ? [ni, nj] : [Math.min(ni, 1 + detail), 1];
    m.grid(n, k, (i, j) => skin(lerp(a0, a1, i / n), lerp(y0, y1, j / k), out), look, { mirror });
  };
  // Front: a dark grille in two parts between painted edges, lamps at the corners that run up the sides.
  patch(0, 0.86, 1.2, 1.78, C.GLOSS, { nj: 4 }); patch(0, 0.86, 0.5, 1.02, C.GLOSS, { nj: 3 });
  if (detail) for (const y of [0.5, 0.86]) patch(side(4.68), side(4.36), y, y + 0.07, C.BLACK, { ni: 1 }); // steps
  if (detail) { patch(0, 1.5, 1.86, 1.97, C.GLOSS, { ni: 6 }); patch(0, 1.35, 3.03, 3.1, C.GLOSS, { ni: 6 }); }
  patch(0.9, 1.75, 0.76, 1.1, LAMP_BACK, { ni: 7, out: 0.008 });
  patch(0.95, 1.38, 0.8, 0.97, C.LENS, { ni: 4, out: 0.014 });
  patch(1.42, 1.72, 0.8, 0.88, BLINK, { ni: 3, out: 0.014 });
  if (near) {
    patch(1.56, 1.72, 0.92, 1.08, C.LENS, { ni: 3, out: 0.013 }); patch(0.95, 1.55, 1.02, 1.06, C.LENS, { ni: 6, out: 0.013 });
    for (const y of [1.3, 1.42, 1.54, 1.66, 0.6, 0.7, 0.8, 0.9]) patch(0, 0.84, y, y + 0.03, GREY, { out: 0.014 });
    patch(0, 1.98, 1.14, 1.148, C.GAP, { ni: 12, out: 0.003 }); patch(0, 1.98, 1.83, 1.838, C.GAP, { ni: 12, out: 0.003 }); // the hatch, the bumper
    const da = side(DOOR[0] + 0.06), db = side(DOOR[1]);
    for (const a of [da, db]) patch(a, a + 0.005, 1.2, 3.02, C.GAP, { ni: 1, nj: 9, out: 0.003 });
    patch(da, db, 3.02, 3.028, C.GAP, { out: 0.003 }); patch(da, db, 1.2, 1.208, C.GAP, { out: 0.003 });
    patch(side(3.52), side(3.37), 1.82, 1.87, C.BLACK, { out: 0.03 });                                                 // door handle
    for (const s of [1, -1]) {
      m.bar([s * 0.95, 1.95, F - 0.02], [s * 0.1, 2.03, F - 0.03], 0.012, C.BLACK, 5);                                  // wipers
      for (const x of [0.35, 0.8]) m.blob(s * x, 3.77, 4.2, 0.07, 0.03, 0.05, [0xffb040, P.LIT], 8);                   // lamps on the roof
    }
    m.box(0, 3.06, F - 0.17, 2.1, 0.03, 0.26, C.GLOSS, { tilt: -0.02 });                                               // sun visor
  }
  for (const s of [1, -1]) if (detail) { // mirrors on arms
    m.bar([s * 1.2, 2.85, 4.68], [s * 1.44, 2.85, 4.76], 0.022, C.BLACK, near ? 7 : 3); m.bar([s * 1.24, 2.1, 4.68], [s * 1.44, 2.12, 4.76], 0.022, C.BLACK, near ? 7 : 3);
    m.box(s * 1.45, 2.48, 4.76, 0.24, 0.84, 0.1, C.PAINT, { top: 0.94 }); m.box(s * 1.45, 2.48, 4.705, 0.2, 0.76, 0.012, C.GLOSS);
  }
  yield;

  // ---------- the box, its rails, the doors behind
  const z0 = 2.55, z1 = -5.04, mid = (z0 + z1) / 2, len = z0 - z1, top = spec.H;
  const flat = (at, look, how) => m.grid(1, 1, at, look, how), W = 1.26;
  flat((i, j) => [W, j ? top : BED, i ? z1 : z0], [BOX[0], P.SIGNED, SIDE], { mirror: true });
  flat((i, j) => [i ? W : -W, j ? top : BED, z1], [BOX[0], P.SIGNED, BEHIND], { inside: true });
  flat((i, j) => [i ? W : -W, j ? top : BED, z0], BOX);
  flat((i, j) => [i ? W : -W, top, j ? z1 : z0], BOX); flat((i, j) => [i ? W : -W, BED, j ? z1 : z0], C.BLACK, { inside: true });
  if (detail) {
    for (const s of [1, -1]) {
      for (const y of [BED + 0.05, top - 0.04]) m.box(s * 1.262, y, mid, 0.03, 0.1, len + 0.01, RAIL);
      for (const z of [z0 - 0.04, z1 + 0.04]) m.box(s * 1.262, (BED + top) / 2, z, 0.03, top - BED, 0.09, RAIL);
      if (near) for (let z = z0 - 1.2; z > z1 + 0.6; z -= 1.24) m.box(s * 1.261, (BED + top) / 2, z, 0.004, top - BED - 0.2, 0.01, [0xb4b6b6, P.GLOSSY]);
      for (const x of [0.35, 0.95]) m.bar([s * x, BED + 0.1, z1 - 0.03], [s * x, top - 0.08, z1 - 0.03], 0.016, RAIL, near ? 7 : 3);
    }
    m.box(0, (BED + top) / 2, z1 - 0.005, 0.02, top - BED - 0.1, 0.012, C.GAP);
    for (const y of [BED + 0.04, top - 0.04]) m.box(0, y, z1 - 0.005, 2.5, 0.08, 0.02, RAIL);
    // The tail lift, folded up against the doors: a ribbed plate of aluminium on two arms.
    m.box(0, BED + 0.72, z1 - 0.045, 2.36, 1.4, 0.05, RAIL);
    if (near) for (let y = BED + 0.14; y < BED + 1.38; y += 0.13) m.box(0, y, z1 - 0.072, 2.3, 0.012, 0.006, [0x787d81, P.GLOSSY]);
    for (const s of [1, -1]) m.box(s * 0.62, 0.92, z1 + 0.03, 0.09, 0.5, 0.14, C.BLACK);
    m.box(0, 3.1, z0 + 0.11, 1.7, 0.9, 0.2, [0xc9cbca, P.GLOSSY], { top: 0.94 });                                      // the cooling unit, between box and cab
  }

  // ---------- frame, tanks, side guards, mudguards
  for (const s of [1, -1]) m.box(s * 0.42, 0.95, -0.6, 0.09, 0.28, 8.7, C.BLACK);
  m.box(0, 0.8, 4.0, 1.7, 0.75, 1.9, C.UNDER); m.box(0, 1.08, mid, 2.3, 0.06, len, C.BLACK);
  for (const s of [1, -1]) {
    m.box(s * 0.98, 0.74, 1.55, 0.5, 0.6, 1.5, s > 0 ? [0x8d9296, P.GLOSSY] : GREY);
    if (near) for (const z of [1.1, 2.0]) m.box(s * 0.98, 0.74, z, 0.515, 0.615, 0.05, C.BLACK);
    if (detail) for (const y of [0.55, 0.85]) m.box(s * 1.22, y, -0.52, 0.03, 0.12, 2.2, RAIL);
    for (const z of detail ? AXLES.slice(1) : []) {
      const n = near ? 12 : 5;
      for (const inside of [false, true]) m.grid(n, 1, (i, j) => { const q = lerp(0.12, 0.88, i / n) * Math.PI, r = R + 0.08; return [s * (j ? 0.72 : 1.24), R + Math.sin(q) * r, z + Math.cos(q) * r]; }, C.BLACK, { inside: inside !== (s < 0) });
    }
    if (near) for (const z of [2.2, 0.2, -1.4, -4.6]) m.box(s * 1.262, 1.03, z, 0.02, 0.04, 0.1, [0xff9a20, P.LIT]);
    // Behind: lamps on a bar.
    m.box(s * 0.98, 0.84, -5.04, 0.52, 0.17, 0.06, LAMP_BACK);
    m.grid(1, 1, (i, j) => [s * (i === (s > 0 ? 1 : 0) ? 0.76 : 1.02), 0.78 + j * 0.12, -5.075], C.RED);
    m.grid(1, 1, (i, j) => [s * (i === (s > 0 ? 1 : 0) ? 1.05 : 1.21), 0.78 + j * 0.12, -5.075], BLINK(0, 0, s));
  }
  m.box(0, 0.55, -4.98, 2.4, 0.13, 0.08, RAIL);
  if (detail) for (const [z, y, s] of [[F + 0.016, 0.62, 1], [-5.075, 0.86, -1]]) { m.centre = [1, y, s]; m.box(0, y, z, 0.52, 0.11, 0.014, C.PLATE); m.centre = [0, 0, 0]; }
  yield;
  for (const s of [1, -1]) AXLES.forEach((z, i) => steelWheel(m, s, z, detail, i === 0));

  let glass = null;
  if (near) {
    interior(m, spec, 1.2, P.CABIN);
    m.grid(1, 1, (i, j) => [j ? 0 : 1.1, 1.75, i ? BACK : F - 0.3], C.DASH, both);
    const g = new Mesher();
    g.grid(as.length - 1, ys.length - 1, point, (i, j) => (pane(i, j) ? C.PANE : null), { mirror: true, seam: true });
    glass = g.geometry(THREE);
  }
  return { body: m.geometry(THREE), glass };
}

/** Sizes typical for a three-axle distribution lorry; 2.55 m is the widest allowed. */
export const lorry = { L: 10.2, W: 2.52, H: 3.85, axles: [AXLES[0], AXLES[1] - 0.6], tyre: R, seat: 3.85, eyes: 2.62, bulkhead: true, build: buildLorry };
