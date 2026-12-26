// The water tower of Biskopsgården, "Blå spindeln", about 1958 by Nils Einar Eriksson: a tank clad in silvery sheet on twelve blue fins of concrete round a pale shaft.
// The circle and the height of the roof are the map's and the city's base map's; everything between is read off one photo in the city's report on the
// district's heritage (2020), good to about half a metre. docs/reference/svarte-mosse.md.
import { paint } from '../../core/landmark-kit.js';

const BLUE = paint('#6b9cb8', 'smooth'), SHADE = paint('#5d8ba6', 'smooth'), CREAM = paint('#cfc8b4', 'ochre'), PANELS = ['#c3c9cd', '#bcc3c8', '#c8cdd0'].map((c) => paint(c, 'steel'));
const JOINT = paint('#8a949b', 0), RIM = paint('#59656c', 0), FELT = paint('#59656a', 'roofing'), STEEL = paint('#7e868a', 'steel'), GRAVEL = paint('#8d857a', 'paving');

const OUT = 13.4, FINS = 12, HALF = 0.28, SHAFT = 3.2, NECK = 7;              // m from the middle, half a fin's width
const COLLAR = 19.4, SOFFIT = 21.9, BAND = [22.4, 27.7], TOP = 28.3;          // m above the ground
const INNER = [[0, 11.4], [0.35, 11.3], [0.6, 10.9], [0.8, 10.2], [0.93, 9.5], [1, 8.9]]; // how far in a fin reaches, by parts of its height
const ROUND = 72, ROWS = 6, FIRST = 7;                                        // panels round the tank and one above another; the first fin, degrees

const turn = (i, n, r, first = 0) => { const a = (i / n) * 2 * Math.PI + (first * Math.PI) / 180; return [Math.cos(a) * r, Math.sin(a) * r]; };
const circle = (x, z, r, n) => Array.from({ length: n }, (_, i) => { const [a, b] = turn(i, n, r); return [x + a, z + b]; });
/** The four corners of a fin on the ground. */
const fin = (i, inner = INNER[0][1]) => { const [c, s] = turn(i, FINS, 1, FIRST); return [[OUT, -HALF], [OUT, HALF], [inner, HALF], [inner, -HALF]].map(([r, w]) => [c * r - s * w, s * r + c * w]); };

export default [
  { name: 'Blå spindeln', at: [-4727, -1779], origin: [-4726.8, -1778.8], heading: 0, open: true, unplanted: true, build: tower,
    solids: [circle(0, 0, SHAFT, 10), ...Array.from({ length: FINS }, (_, i) => fin(i))] },
];

function tower(p, f, drop) {
  const foot = -drop - 0.5;
  p.lathe([[SHAFT, foot], [SHAFT, COLLAR], [NECK, COLLAR + 0.9], [NECK, SOFFIT]], 40, CREAM, 0, 0, 0);
  for (let i = 0; i < FINS; i++) {
    const [c, s] = turn(i, FINS, 1, FIRST), at = (r, w, y) => [c * r - s * w, y, s * r + c * w], high = (part) => (part ? part * (BAND[0] - 0.1) : foot);
    for (const w of [-HALF, HALF]) {
      const n = [-s * Math.sign(w), 0, c * Math.sign(w)];
      for (let k = 1; k < INNER.length; k++) {
        const [[a, ra], [b, rb]] = [INNER[k - 1], INNER[k]];
        f.quad(BLUE, at(OUT, w, high(a)), at(ra, w, high(a)), at(rb, w, high(b)), at(OUT, w, high(b)), n);
        if (w > 0) f.quad(SHADE, at(ra, -w, high(a)), at(ra, w, high(a)), at(rb, w, high(b)), at(rb, -w, high(b)), [-c, -0.2, -s]);
      }
    }
    f.quad(BLUE, at(OUT, -HALF, foot), at(OUT, HALF, foot), at(OUT, HALF, BAND[0]), at(OUT, -HALF, BAND[0]), [c, 0, s]);
  }
  const ring = (hex, r0, y0, r1, y1, normal, n = ROUND) => {
    for (let i = 0; i < n; i++) {
      const [a, b] = turn(i, n, 1), [d, e] = turn(i + 1, n, 1), [m, o] = turn(i + 0.5, n, 1);
      f.quad(hex, [a * r0, y0, b * r0], [d * r0, y0, e * r0], [d * r1, y1, e * r1], [a * r1, y1, b * r1], normal(m, o));
    }
  };
  const down = () => [0, -1, 0], up = () => [0, 1, 0], out = (x, z) => [x, 0, z];
  ring(SHADE, NECK - 0.02, SOFFIT, OUT - 0.05, BAND[0] - 0.35, down);
  ring(BLUE, OUT + 0.02, BAND[0] - 0.4, OUT + 0.02, BAND[0], out);
  ring(JOINT, OUT, BAND[0], OUT, BAND[1], out);
  const step = (BAND[1] - BAND[0]) / ROWS, gap = 0.035;
  for (let i = 0; i < ROUND; i++) for (let k = 0; k < ROWS; k++) {
    const r = OUT + 0.04, g = gap / r / (2 * Math.PI) * ROUND, [a, b] = turn(i + g, ROUND, r), [d, e] = turn(i + 1 - g, ROUND, r), [m, o] = turn(i + 0.5, ROUND, 1), y0 = BAND[0] + k * step + gap, y1 = y0 + step - 2 * gap;
    f.quad(PANELS[(i * 7 + k * 5) % 11 % 3], [a, y0, b], [d, y0, e], [d, y1, e], [a, y1, b], [m, 0, o]);
  }
  ring(BLUE, OUT + 0.02, BAND[1], OUT + 0.02, TOP - 0.25, out);
  ring(RIM, OUT, TOP - 0.25, OUT + 0.3, TOP - 0.25, down); ring(RIM, OUT + 0.3, TOP - 0.25, OUT + 0.3, TOP, out); ring(RIM, OUT + 0.3, TOP, OUT - 0.1, TOP, up);
  // The roof: a flat cone of felt round a sunken round hatch, a rail along the edge and the mast in the middle, with aerials
  ring(FELT, OUT - 0.1, TOP, 3.3, TOP + 0.35, up); ring(RIM, 3.3, TOP + 0.35, 3.3, TOP - 0.5, (x, z) => [-x, 0, -z], 24); ring(GRAVEL, 3.3, TOP - 0.5, 0.01, TOP - 0.5, up, 24);
  for (const y of [0.55, 1.05]) for (const face of [out, (x, z) => [-x, 0, -z]]) ring(STEEL, OUT + 0.1, TOP + y, OUT + 0.1, TOP + y + 0.05, face);
  for (let i = 0; i < ROUND; i++) { const [x, z] = turn(i, ROUND, OUT + 0.1); p.cyl(0.02, 0.02, 1.1, 4, STEEL, x, TOP + 0.55, z); }
  for (const [x, z, h] of [[-0.5, 0.3, 8], [0.5, -0.2, 10.5], [-4.6, 3, 3.6]]) {
    p.cyl(0.05, 0.09, h, 6, RIM, x, TOP + h / 2 - 0.4, z);
    for (let y = h - 1; y > Math.max(2, h * 0.35); y -= 1.7) p.cyl(0.24, 0.24, 0.16, 10, STEEL, x + (Math.round(y * 3) % 2 ? 0.3 : -0.3), TOP + y, z);
  }
  // Downpipes on two fins, as in the photo
  for (const i of [3, 5]) { const [x, z] = turn(i, FINS, OUT + 0.14, FIRST); p.cyl(0.09, 0.09, TOP - 0.3 - foot, 8, STEEL, x, (TOP - 0.3 + foot) / 2, z); }
}
