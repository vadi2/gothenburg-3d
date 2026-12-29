// The oval block of flats on Otterhällan, Norra Liden 1-35: two houses round one hilly yard with trees, both by Rune Lund. The eastern one is of 1969, pale concrete with
// ballast and pale slabs under a flat roof of green copper; the western one of 1977, beige and brown metal cassettes with shallow balconies, a brown terrace on its roof.
// From the city museum's "Moderna Göteborg: Centrum" (p. 208), the city's aerial photo of 2025 and its base map. Guesses stand in docs/reference/otterhallan.md.
// Local frame: x east, z south, from the middle of the yard. Heights as metres above the sea; Y() takes them to the model's own.
import { paint } from '../../core/landmark-kit.js';
import { along, field, ledge, range, UP } from './boards.js';
import { ribbons } from './ribbons.js';

const PALE = paint('#c4beb1', 'ochre'), POST = paint('#a9a69c', 0), BEIGE = paint('#b7a68c', 'enamel'), BROWN = paint('#6e5748', 0), FRONT = paint('#cbc7bd', 'ochre'), PLINTH = paint('#8d8880', 'ochre');
const COPPER = paint('#a5cdbc', 'copper'), DECK = paint('#8a7871', 'paving'), RIM = paint('#8fb3a3', 0), DARKRIM = paint('#5d4f49', 0), SHEET = paint('#a7aeb0', 'roofing'), CELL = paint('#1d232b', 0), BOX = paint('#b9b9b3', 0);

const O = [-445, 337.5], SEA = 28, Y = (s) => s - SEA, TOP = 51, FLOOR = 2.88;
// The city's outline, outside and towards the yard, clockwise from the north-east.
const OUTER = [[-409.6, 292.2], [-403.9, 297.4], [-397.5, 305.1], [-393.5, 312.8], [-391.4, 321.8], [-390.6, 332.3], [-392, 342.4], [-396, 353.3], [-401.2, 363.8], [-408.3, 372.1], [-419.4, 381.5], [-432.6, 388], [-447.3, 390.8], [-459.4, 390.9], [-472.5, 387.7],
  [-483.2, 381.8], [-490.2, 374.4], [-497, 362.3], [-499.2, 352.5], [-499.4, 340], [-496.5, 328.1], [-492.4, 318.8], [-486.3, 309.1], [-479.6, 301.5], [-471, 294.7], [-461.8, 289.5], [-449.7, 285.7], [-435.1, 284.5], [-421.8, 286.5]];
const INNER = [[-485.6, 343], [-485.1, 353.9], [-481, 362.4], [-477.7, 366.8], [-472.7, 372], [-465.1, 375.5], [-453.7, 377.4], [-440.2, 375.8], [-426.4, 369.9], [-415.8, 359.2], [-408.6, 347.8], [-405, 335.7], [-404.9, 321.7], [-410.9, 310.5], [-420, 301.9],
  [-431.6, 298.6], [-443.1, 298.8], [-454.5, 301.5], [-462.9, 306.2], [-468.6, 310.7], [-477.8, 321.7], [-480.3, 325.8], [-483.8, 334.4]];
const N = 72; // bays round the oval, 4.3 m each outside
/** Where the ray at `turn` from the yard's middle meets an outline, on a smooth curve through its corners. */
const radii = (ring) => ring.map(([x, z]) => [Math.atan2(z - O[1], x - O[0]), Math.hypot(x - O[0], z - O[1])]).sort((a, b) => a[0] - b[0]);
const reach = (list) => (turn) => {
  let sum = 0, all = 0; // a soft mean of the corners near by: the survey's own corners jump by a few decimetres
  for (const [a, r] of list) { const d = Math.atan2(Math.sin(a - turn), Math.cos(a - turn)), w = Math.exp(-((d / 0.17) ** 2)); sum += r * w; all += w; }
  return sum / all;
};
const loop = (ring) => { const r = reach(radii(ring)); return range(N).map((i) => { const a = (2 * Math.PI * i) / N; return [r(a) * Math.cos(a), r(a) * Math.sin(a)]; }); };
const OUT = loop(OUTER), IN = loop(INNER);
const WEST = (i) => { const a = (360 * (i + 0.5)) / N; return a > 104 && a < 238; }; // the house of 1977; the joints as in the aerial photo

function build(p, f, drop) {
  const foot = -drop, at = (ring, i, s, k = 0, other = ring) => { const a = ring[(i + N) % N], b = other[(i + N) % N]; return [a[0] + (b[0] - a[0]) * k, Y(s), a[1] + (b[1] - a[1]) * k]; };
  const wall = (ring, i, sign) => { // sign: 1 outside, -1 towards the yard
    const a = ring[i], b = ring[(i + 1) % N], [s, e] = sign > 0 ? [b, a] : [a, b], len = Math.hypot(e[0] - s[0], e[1] - s[1]);
    const n = [-(e[1] - s[1]) / len, (e[0] - s[0]) / len]; // the house on the left hand from s to e
    return { P: along({ a: s, b: e, len, n }), len };
  };
  for (const [ring, sign, floors, s0] of [[OUT, 1, 8, 27.7], [IN, -1, 7, 30.6]]) range(N).forEach((i) => {
    const { P, len } = wall(ring, i, sign), west = WEST(i), hex = west ? BEIGE : PALE;
    const rows = range(floors).map((k) => ({ y: Y(s0 + FLOOR * k), h: 1.5, step: 1.45, post: west ? 0.5 : 0.12, hex: west ? BROWN : POST, from: 0, to: len, deep: 0.16, pair: 3, lit: 0.42 }));
    field(f, P, PLINTH, 0, len, foot, Y(s0 - 0.9)); ribbons(f, P, len, Y(s0 - 0.9), Y(TOP), hex, rows, i + (sign > 0 ? 0 : 100));
    // Balconies with fronts of concrete: every other bay, outside in the west and towards the yard in the east.
    if ((sign > 0) === west && i % 2) for (let k = 1; k < floors; k++) {
      const y = Y(s0 + FLOOR * k - 0.95);
      ledge(f, P, FRONT, 0.35, len - 0.35, y, y + 1.05, west ? 0.75 : 0.9);
      f.quad(FRONT, P(0.4, y + 0.1, 0.05), P(len - 0.4, y + 0.1, 0.05), P(len - 0.4, y + 0.1, 0.7), P(0.4, y + 0.1, 0.7), UP);
    }
    ledge(f, P, west ? DARKRIM : RIM, 0, len, Y(TOP - 0.15), Y(TOP + 0.25), 0.18);
  });
  // The roof: copper in the east with solar cells side by side, a terrace in the west, a strip of sheet towards the yard all round.
  const band = (hex, i, k0, k1, s) => f.quad(hex, at(OUT, i, s, k0, IN), at(OUT, i + 1, s, k0, IN), at(OUT, i + 1, s, k1, IN), at(OUT, i, s, k1, IN), UP);
  range(N).forEach((i) => {
    band(WEST(i) ? DECK : COPPER, i, 0, 0.8, TOP + 0.24); band(SHEET, i, 0.8, 1, TOP + 0.24);
    if (WEST(i) !== WEST((i + N - 1) % N)) { const a = at(OUT, i, TOP, 0, IN), b = at(OUT, i, TOP, 0.8, IN); p.limb([a[0], a[1] + 0.5, a[2]], [b[0], b[1] + 0.5, b[2]], 0.18, 0.18, DARKRIM, 4); }
    const inside = !WEST(i) && !WEST((i + N - 1) % N) && !WEST((i + 1) % N);
    if (inside && i % 3) { // two bays of cells, then a gap with a hood over a stair
      const [u0, u1] = i % 3 === 1 ? [0.12, 1] : [0, 0.88], q = (k, u) => { const a = at(OUT, i, TOP + 0.45, k, IN), b = at(OUT, i + 1, TOP + 0.45, k, IN); return a.map((v, j) => v + (b[j] - v) * u); };
      for (const [k0, k1] of [[0.12, 0.4], [0.44, 0.72]]) f.quad(CELL, q(k0, u0), q(k0, u1), q(k1, u1), q(k1, u0), UP);
    } else if (inside || i % 4 === 0) { const [x, y, z] = at(OUT, i, TOP + 0.24, 0.55, IN), [x2, , z2] = at(OUT, i + 1, TOP, 0.55, IN); p.box(1.6, 1, 1.6, BOX, (x + x2) / 2, y + 0.4, (z + z2) / 2); }
  });
}

export default [{ name: 'Otterhällan, the oval', at: [-398, 325], origin: O, heading: 0, sea: SEA - 0.15, build }];
