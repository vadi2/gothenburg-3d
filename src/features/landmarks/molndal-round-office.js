// The round office by the interchange in Mölndal, 2016: 86 m across on leaning columns over the tram's turning loop, four floors behind a flared veil of upright fins, a floor of glass above, a thin roof that hangs out.
// Outline from the map. The parts and their heights are read off a photo of the front (looked at only), scaled with its width; how the ground floor goes on behind the columns is a guess. No sign on the roof.
// Beyond the city's height grid: `sea` is the ground as the game draws it there. docs/reference/molndal-centre.md
import { C, paint } from '../../core/landmark-kit.js';
import { curtain, edges, lid } from './facade.js';

const WHITE = paint('#d5d7d6', 0), FIN = paint('#c3c8ca', 0), SHEET = paint('#8f979c', 0), ROOF = paint('#5d6468', 'roofing'), CONCRETE = paint('#b9b7b0', 0), SOFFIT = paint('#e2e0d8', 0), FRAME = paint('#3b4146', 0);
const PANE = [paint('#43545f', 'pane'), paint('#46565f', 'paneLit')];
const N = 64, circle = (r, n = N) => Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2; return [Math.cos(a) * r, Math.sin(a) * r]; });

export default [
  { name: 'The round office in Mölndal', at: [2973, 5880], origin: [2973, 5880], heading: 0, sea: 4.9, door: [0, 42], fine: true, open: true, tall: 27, solids: [circle(35, 24), ...pairs().map(([a]) => circle(0.5, 6).map(([x, z]) => [x + a[0], z + a[2]]))], build },
];

const BASE = 5.2, UNDER = 9, FLOORS = 4, STOREY = 3.7, TOP = UNDER + FLOORS * STOREY, CROWN = TOP + 3.9, LOW = 40.6, HIGH = 43.4;

/** The feet and heads of the columns, two and two in a V. */
function pairs() {
  return Array.from({ length: 24 }, (_, i) => { const a = ((i >> 1) + 0.5) / 12 * Math.PI * 2, b = a + (i % 2 ? 0.115 : -0.115); return [[Math.cos(a + (i % 2 ? 0.018 : -0.018)) * 38, 0, Math.sin(a + (i % 2 ? 0.018 : -0.018)) * 38], [Math.cos(b) * 39.6, 9, Math.sin(b) * 39.6]]; });
}

function build(p, f) {
  // A blank drum, a floor of glass on it, and the columns before both.
  f.walls(circle(35), -3, BASE, CONCRETE); lid(f, circle(38.2), [0, 0], BASE, CONCRETE); f.band(circle(35), BASE - 0.5, BASE, 3.2, WHITE);
  for (const e of edges(circle(36))) curtain(f, e, BASE, UNDER, 3.8, 1.6, PANE, FRAME, { solid: 0.06, lit: 0.6 });
  for (const [a, b] of pairs()) p.limb([a[0], -2, a[2]], b, 0.42, 0.42, WHITE, 8);
  // Underside of the ring, and four floors: a band of sheet and a band of glass each, leaning outwards.
  const at = (y) => LOW + ((HIGH - LOW) * (y - UNDER)) / (TOP - UNDER) - 0.75, ring = (r, y) => circle(r).map(([x, z]) => [x, y, z]);
  const leaning = (y0, y1, hex) => { const a = ring(at(y0), y0), b = ring(at(y1), y1); a.forEach((v, i) => { const k = (i + 1) % N; f.quad(typeof hex === 'function' ? hex(i) : hex, v, a[k], b[k], b[i], [v[0] + a[k][0], 0, v[2] + a[k][2]]); }); };
  { const a = ring(35.9, UNDER), b = ring(LOW, UNDER); a.forEach((v, i) => f.quad(SOFFIT, v, a[(i + 1) % N], b[(i + 1) % N], b[i], [0, -1, 0])); }
  for (let k = 0; k < FLOORS; k++) {
    const y = UNDER + k * STOREY; leaning(y, y + 1.15, SHEET); leaning(y + 1.15, y + STOREY, (i) => PANE[(i * 7 + k * 5) % 3 ? 1 : 0]);
    f.band(circle(at(y) - 0.05), y - 0.1, y + 0.12, 0.85, WHITE); // the ledge that carries the fins
  }
  f.band(circle(at(TOP) - 0.05), TOP - 0.1, TOP + 0.15, 0.85, WHITE);
  // The veil: fins from ledge to ledge, denser on the sides than in front of the windows, a little turned from floor to floor.
  for (let i = 0; i < N * 3; i++) {
    const a = ((i + 0.5) / (N * 3)) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), q = (r, y, w) => [c * r - s * w, y, s * r + c * w];
    for (const w of [-0.035, 0.035]) f.quad(FIN, q(at(UNDER) + 0.12, UNDER, w), q(at(UNDER) + 0.75, UNDER, w), q(at(TOP) + 0.75, TOP, w), q(at(TOP) + 0.12, TOP, w), [-s * w, 0, c * w]);
    f.quad(FIN, q(at(UNDER) + 0.75, UNDER, -0.035), q(at(UNDER) + 0.75, UNDER, 0.035), q(at(TOP) + 0.75, TOP, 0.035), q(at(TOP) + 0.75, TOP, -0.035), [c, 0, s]);
  }
  // The floor of glass on top, set back behind a terrace, and the thin roof.
  lid(f, circle(at(TOP) + 0.75), [0, 0], TOP + 0.05, ROOF);
  for (const e of edges(circle(39.4))) curtain(f, e, TOP + 0.05, CROWN, 3.8, 1.3, PANE, FRAME, { solid: 0.08, lit: 0.6, seed: 3 });
  f.band(circle(39.4), CROWN - 0.05, CROWN + 0.3, 2.9, WHITE); lid(f, circle(42.2), [0, 0], CROWN + 0.32, ROOF);
  // Four square light courts, and the rooms for the machines between them behind a low screen that rises towards the middle.
  for (const x of [-15, 15]) for (const z of [-15, 15]) { p.box(9, 0.9, 9, FRAME, x, CROWN + 0.6, z); p.box(8.4, 0.2, 8.4, C.glass, x, CROWN + 1.1, z); }
  p.box(15, 3.2, 44, SHEET, 0, CROWN + 1.8, 0); p.box(15.6, 0.2, 44.6, FRAME, 0, CROWN + 3.5, 0); p.box(30, 2.4, 14, SHEET, 0, CROWN + 1.4, 0); p.box(30.5, 0.2, 14.5, FRAME, 0, CROWN + 2.65, 0);
}
