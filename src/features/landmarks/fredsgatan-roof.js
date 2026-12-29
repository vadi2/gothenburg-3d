// The glass roof over Fredsgatan between the two halves of Kompassen (227,192). The map has two low houses across the street here; they are parts of this roof,
// three floors up. Outline and heights: the city's base map; glass, ridges and grey strips: its aerial photo of 2025. A guess: the beams below the glass.
// Local frame: L(metres along the street from the northern end, metres across from its western wall). Heights are metres above the sea.
import { paint } from '../../core/landmark-kit.js';
import { DOWN, range, UP } from './boards.js';

const GLASS = paint('#4a6070', 'pane'), WHITE = paint('#d9dcda', 0), SHEET = paint('#747b80', 'roofing'), PALE = paint('#c6c4bd', 0);
const SEA = 4, Y = (s) => s - SEA, WIDE = 6.4, LOW = 14.82, HIGH = 16.52;
const D = [0.275, 0.9614], L = (t, w, s) => { const a = -0.45 + (w / WIDE) * (7.07 + 0.0108 * t); return [D[0] * t + D[1] * a, Y(s), D[1] * t - D[0] * a]; }; // `w` of 0 to WIDE: from wall to wall of the map's houses, a hand into both

function build(p, f) {
  // Glass has an upper side only: from the street one looks through it at the sky, between the bars.
  const deck = (hex, below, t0, t1, s) => { const q = [L(t0, 0, s), L(t1, 0, s), L(t1, WIDE, s), L(t0, WIDE, s)]; f.quad(hex, ...q, UP); if (below) f.quad(below, ...q.map(([x, y, z]) => [x, y - 0.03, z]), DOWN); };
  const bar = (a, b, r = 0.05) => p.limb(a, b, r, r, WHITE, 4);
  const face = (t, s0, s1, way) => f.quad(WHITE, L(t, 0, s0), L(t, WIDE, s0), L(t, WIDE, s1), L(t, 0, s1), [D[0] * way, 0, D[1] * way]);
  // Flat glass over the northern end, white bars in it, a beam at every third.
  deck(GLASS, null, 0, 13.5, LOW); face(0, LOW - 0.35, LOW + 0.12, -1);
  for (const i of range(10)) { const t = 1.35 * (i + 1); bar(L(t, 0, LOW + 0.03), L(t, WIDE, LOW + 0.03)); if (i % 3 === 0) bar(L(t, 0, LOW - 0.2), L(t, WIDE, LOW - 0.2), 0.12); }
  for (const w of [1.6, 3.2, 4.8]) bar(L(0, w, LOW + 0.03), L(13.5, w, LOW + 0.03));
  // Closed strips on both sides of a higher part with three ridges of glass across the street.
  for (const [t0, t1] of [[13.5, 19.9], [32.4, 38.8]]) deck(SHEET, PALE, t0, t1, LOW);
  face(38.8, LOW - 0.35, LOW + 0.12, 1); face(19.9, LOW, HIGH, -1); face(32.4, LOW, HIGH, 1); face(20, LOW, HIGH, 1); face(32.3, LOW, HIGH, -1);
  const step = 12.5 / 3;
  for (const i of range(3)) {
    const t0 = 19.9 + step * i, t1 = t0 + step, m = (t0 + t1) / 2, top = HIGH + 1.3;
    for (const t of [t0, t1]) f.quad(GLASS, L(t, 0, HIGH), L(t, WIDE, HIGH), L(m, WIDE, top), L(m, 0, top), UP);
    for (const [w, way] of [[0, -1], [WIDE, 1]]) f.tri(WHITE, L(t0, w, HIGH), L(t1, w, HIGH), L(m, w, top), [D[1] * way, 0, -D[0] * way]);
    for (const w of range(6).map((k) => (WIDE * (k + 0.5)) / 6)) for (const t of [t0, t1]) bar(L(t, w, HIGH + 0.03), L(m, w, top + 0.03));
    bar(L(m, 0, top + 0.04), L(m, WIDE, top + 0.04)); bar(L(t0, 0, HIGH - 0.1), L(t0, WIDE, HIGH - 0.1), 0.12);
  }
}

export default [{ name: 'Glass roof over Fredsgatan', at: [227, 192], gone: [[231, 210]], open: true, origin: [219.6, 177.3], heading: 0, sea: SEA - 0.15, door: [8, 20], build }];
