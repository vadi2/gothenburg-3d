// The hotel by the interchange in Mölndal, 2000: five floors in terracotta render, a front that curves inwards towards the square under a roof that rises to both corners, glass at the corners and in the middle.
// Outline from the map. The front is read off a photo on its owner's page (looked at only), scaled with its width; the long sides and the back are guesses. No name on the roof or over the door.
// Beyond the city's height grid: `sea` is the ground before the door as the game draws it there. docs/reference/molndal-centre.md
import { C, paint } from '../../core/landmark-kit.js';
import { edges, lid, rect } from './facade.js';

const TERRA = paint('#ad6c54', 'ochre'), JOINT = paint('#8a5644', 0), STONE = paint('#a9a69e', 'granite'), ALU = paint('#c3c7c8', 0), FELT = paint('#6b6f71', 'roofing'), WOOD = paint('#5a3322', 'wood'), DARK = paint('#2c3033', 0);
const PANE = [paint('#54707f', 'pane'), paint('#4c6271', 'paneLit')];

// +x out of the front, to the east; z along it.
export default [{ name: 'The hotel in Mölndal', at: [2845, 5955], origin: [2883.5, 5945.5], heading: 14.5, sea: 6.7, door: [2, 0], fine: true, build }];

const HALF = 13.2, BACK = -80.8, BODY = -7, FLOOR = 3.7, EAVE = 5 * FLOOR + 0.3, FOOT = -4, N = 24;
const bow = (z) => -5.2 * (1 - (z / HALF) ** 2), crest = (z) => EAVE + 0.4 + 3 * (Math.abs(z) / HALF) ** 1.7;
const WINDOW = { frame: ALU, bar: ALU, fw: 0.08, out: 0.03, depth: 0.16, bars: [1, 0], lit: 0.45 };

function build(p, f) {
  // The long house behind the front.
  const ring = rect(BACK, BODY, -HALF, HALF); f.band(ring, FOOT, 0.25, 0.06, STONE); f.walls(ring, 0.2, EAVE, TERRA);
  edges(ring).forEach((e, i) => {
    if (i === 1) return; // behind the front
    for (let k = 0; k < 5; k++) { if (i !== 3 || k) f.row(e, Math.round(e.len / 3.4), k * FLOOR + 1.1, 1.5, 1.6, { ...WINDOW, margin: 1.2, ...(k ? {} : { skip: (n) => (i === 2 ? n > 9 : i === 0 && n < 12) }) }); if (k) f.band(ring, k * FLOOR - 0.03, k * FLOOR + 0.03, 0.02, JOINT); }
  });
  f.band(ring, EAVE - 0.05, EAVE + 0.35, 0.3, ALU); lid(f, ring, [(BACK + BODY) / 2, 0], EAVE + 0.2, FELT);
  for (const x of [-68, -45, -24]) { p.box(9, 2.3, 7, ALU, x, EAVE + 1.35, 0); p.box(9.3, 0.15, 7.3, DARK, x, EAVE + 2.55, 0); }
  front(f, p); canopy(p, f);
}

/** The curved front in upright strips: glass of the rooms at the corners and beside the middle, a wall of glass over the door, small square windows between them. */
function front(f, p) {
  const at = (i) => -HALF + (2 * HALF * i) / N, P = (i, y, d = 0) => [bow(at(i)) + d, y, at(i)], out = (i) => [1, 0, (bow(at(i)) - bow(at(i + 1))) / (at(1) - at(0))];
  for (let i = 0; i < N; i++) {
    const m = Math.abs((at(i) + at(i + 1)) / 2), glass = m > HALF - 3.2 || m < 4.4, side = m > HALF - 3.2, n = out(i);
    f.quad(STONE, P(i, FOOT, 0.05), P(i + 1, FOOT, 0.05), P(i + 1, 0.3, 0.05), P(i, 0.3, 0.05), n);
    for (let k = 0; k < 5; k++) {
      const y = k * FLOOR + 0.3, sill = k ? y + 0.55 : y, y1 = k < 4 ? y + FLOOR : 0;
      if (!glass) { f.quad(TERRA, P(i, y), P(i + 1, y), P(i + 1, y1 || crest(at(i + 1))), P(i, y1 || crest(at(i))), n); continue; }
      const top = y + FLOOR - 0.12;
      if (k) f.quad(TERRA, P(i, y - 0.12, 0.1), P(i + 1, y - 0.12, 0.1), P(i + 1, sill, 0.1), P(i, sill, 0.1), n);
      if (k === 4) { const lift = (j) => Math.max(top, crest(at(j)) - 0.75); f.quad(PANE[i % 2], P(i, sill), P(i + 1, sill), P(i + 1, lift(i + 1)), P(i, lift(i)), n); f.quad(TERRA, P(i, lift(i), 0.1), P(i + 1, lift(i + 1), 0.1), P(i + 1, crest(at(i + 1)), 0.1), P(i, crest(at(i)), 0.1), n); }
      else f.quad(PANE[(i + k) % 2], P(i, sill), P(i + 1, sill), P(i + 1, top), P(i, top), n);
      for (const j of [i, i + 1]) p.limb(P(j, sill, 0.04), P(j, k === 4 ? crest(at(j)) - 0.75 : top, 0.04), 0.045, 0.045, ALU, 4);
      if (side || k) p.limb(P(i, sill + 1.1, 0.04), P(i + 1, sill + 1.1, 0.04), 0.035, 0.035, ALU, 4);
    }
    // The edge of the roof, thin and bright, and the roof down to the house behind.
    f.quad(ALU, P(i, crest(at(i)) - 0.05, 0.55), P(i + 1, crest(at(i + 1)) - 0.05, 0.55), P(i + 1, crest(at(i + 1)) + 0.3, 0.55), P(i, crest(at(i)) + 0.3, 0.55), n); f.quad(ALU, P(i, crest(at(i)) - 0.05, 0.55), P(i + 1, crest(at(i + 1)) - 0.05, 0.55), P(i + 1, crest(at(i + 1)) - 0.05, 0), P(i, crest(at(i)) - 0.05, 0), [0, -1, 0]);
    f.quad(FELT, P(i, crest(at(i)) + 0.3, 0.55), P(i + 1, crest(at(i + 1)) + 0.3, 0.55), [BODY - 1.5, EAVE + 0.3, at(i + 1)], [BODY - 1.5, EAVE + 0.3, at(i)], [0, 1, 0]);
  }
  for (const s of [-1, 1]) for (const z of [6, 8.4]) for (let k = 1; k < 5; k++) { const n = [1, (s * 2 * 5.2 * -z) / HALF ** 2], l = Math.hypot(...n); f.window(bow(z), s * z, n[0] / l, n[1] / l, k * FLOOR + 1.3, 0.62, 0.8, { ...WINDOW, bars: [0, 0], depth: 0, out: 0.05 }); }
  // The two returns between the curve and the house: glass round the corner, then wall, up to the roof that falls back to the house.
  const under = (x) => EAVE + 0.28 + ((crest(HALF) - EAVE) * (x - BODY + 1.5)) / (0.55 - BODY + 1.5), DEEP = 0.8;
  for (const s of [-1, 1]) {
    const z = s * HALF, Q = (x, y) => [x, y, z]; f.quad(TERRA, Q(BODY, FOOT), Q(-3, FOOT), Q(-3, under(-3)), Q(BODY, under(BODY)), [0, 0, s]); f.quad(STONE, Q(-3, FOOT), Q(0, FOOT), Q(0, 0.3), Q(-3, 0.3), [0, 0, s]);
    for (let k = 0; k < 5; k++) { const y = k * FLOOR + 0.3, sill = k ? y + 0.55 : y, top = (x) => (k < 4 ? y + FLOOR - 0.12 : under(x) - DEEP), over = (x) => (k < 4 ? top(x) + 0.67 : under(x)); f.quad(PANE[k % 2], Q(-3, sill), Q(0, sill), Q(0, top(0)), Q(-3, top(-3)), [0, 0, s]); f.quad(TERRA, Q(-3, top(-3)), Q(0, top(0)), Q(0, over(0)), Q(-3, over(-3)), [0, 0, s]); p.limb(Q(-1.5, sill), Q(-1.5, top(-1.5)), 0.045, 0.045, ALU, 4); }
  }
  // The lantern of glass over the hall.
  p.box(4.2, 4, 6.6, C.glass, BODY - 0.6, EAVE + 2, 0); for (const [x, z] of [[-2.1, -3.3], [2.1, -3.3], [2.1, 3.3], [-2.1, 3.3], [2.1, 0]]) p.box(0.14, 4, 0.14, ALU, BODY - 0.6 + x, EAVE + 2, z); p.box(4.7, 0.2, 7.1, ALU, BODY - 0.6, EAVE + 4.1, 0);
}

/** The canopy tilts up from the wall over the door, boards below, hung between two dark beams; under it a drum of glass that turns. */
function canopy(p, f) {
  const x0 = bow(0), y0 = 4.3, x1 = x0 + 8, y1 = 8.4, P = (x, y, z) => [x, y, z];
  for (const [a, hex, dir] of [[0, WOOD, -1], [0.22, DARK, 1]]) f.quad(hex, P(x0, y0 + a, -2.6), P(x0, y0 + a, 2.6), P(x1, y1 + a, 3.6), P(x1, y1 + a, -3.6), [0, dir, 0]);
  f.quad(DARK, P(x1, y1, -3.6), P(x1, y1, 3.6), P(x1, y1 + 0.22, 3.6), P(x1, y1 + 0.22, -3.6), [1, 0, 0]);
  for (const s of [-1, 1]) p.limb([x0, y0 + 0.1, s * 2.7], [x1 + 0.4, y1 + 0.3, s * 3.75], 0.16, 0.16, DARK, 6);
  p.cyl(1.75, 1.75, 2.7, 16, C.glass, x0 + 1, 1.45, 0); p.cyl(1.9, 1.9, 0.35, 16, ALU, x0 + 1, 2.95, 0); for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4; p.box(0.08, 2.7, 0.08, ALU, x0 + 1 + Math.cos(a) * 1.77, 1.45, Math.sin(a) * 1.77); }
  p.box(4.4, 0.4, 9, STONE, x0 + 2, 0, 0);
}
