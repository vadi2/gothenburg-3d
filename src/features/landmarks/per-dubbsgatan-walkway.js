// The three covered walkways of Sahlgrenska, one behind the other from Medicinareberget to the hospital: over Medicinaregatan, over the lanes and tram tracks of
// Per Dubbsgatan, and high over the square on Blå stråket. Narrow grey boxes with flat roofs. The edges of their roofs are measured (the city's base map); the round columns
// of the last one are read off their shadows in the aerial photo of 2025, the legs of the middle one off the city's plan for the street (docs/reference/post-war-buildings.md).
// No photo from the street was found: guesses are the windows, how thick the boxes are, and the legs of the first.
// Each in its own frame: x along it, y = 0 on the ground at `door`, under it.
import { paint } from '../../core/landmark-kit.js';
import { edges, rect } from './facade.js';
import { onWall } from './on-wall.js';

const flat = (hex) => paint(hex, 0);
const SHEET = flat('#87919a'), SEAM = flat('#6d767e'), ROOF = paint('#9ba1a6', 'roofing'), PALE = paint('#b3bcc2', 'roofing'), EDGE = flat('#6a7278'), BELLY = flat('#757c81'), STEEL = flat('#a3a9ad'), FOOT = flat('#8c8a85');
const FROM = -0.8;                               // m: at both ends a walkway goes that far into the house

/** `long`, `half`: length and half the width. `floor`, `top`: its underside and the edge of its roof over the ground. `legs`: [how far along, how far the feet stand from the middle], `thick`: their radius. */
function walkway({ long, half, floor, top, legs, thick = 0.15, roof = ROOF }, seed) {
  const to = long - FROM, box = rect(FROM, to, -half, half), foot = thick + 0.15;
  const feet = legs.flatMap(([x, out]) => [-1, 1].map((s) => [x, s * out]));
  const build = (p, f) => {
    p.prism(box, floor, top, SHEET, roof);
    for (const z of [-half, half]) {
      p.block(FROM, to, floor - 0.35, floor + 0.06, z - 0.14, z + 0.14, EDGE);              // the beams that carry it
      p.block(FROM, to, top - 0.05, top + 0.14, z - 0.12, z + 0.12, EDGE);
    }
    for (let x = 1.5; x < to - 2; x += 3) p.block(x - 0.07, x + 0.07, floor - 0.22, floor, -half, half, BELLY); // and those across
    edges(box).forEach((e, i) => {
      if (e.len < 10) return;
      const w = onWall(f, e, 0, seed + i), n = Math.round(w.len / 1.5);
      for (let k = 0; k < n; k++) { // sheets with a seam between them, and one pane above each
        const a = (w.len * k) / n, b = (w.len * (k + 1)) / n;
        w.quad(SEAM, a - 0.02, a + 0.02, floor + 0.06, top - 0.05, 0.012);
        w.pane(a + 0.05, b - 0.05, floor + 1.15, floor + 2.4, { d: 0.05, depth: 0.03, frame: EDGE, lit: 0.8, blinds: 0, bar: 0.07 });
      }
    });
    for (const [x] of legs) p.block(x - thick, x + thick, floor - 0.65, floor - 0.3, -half - 0.15, half + 0.15, STEEL);
    for (const [x, z] of feet) {
      const g = p.ground(x, z);
      p.limb([x, g - 0.3, z], [x, floor - 0.4, Math.sign(z) * (half - 0.1 - thick / 2)], thick, thick, STEEL, thick > 0.3 ? 18 : 10);
      p.block(x - foot, x + foot, g - 0.5, g + 0.16, z - foot, z + foot, FOOT);
    }
  };
  return { open: true, fine: true, build, solids: feet.map(([x, z]) => rect(x - foot, x + foot, z - foot, z + foot)) };
}

export default [
  { name: 'Walkway over Per Dubbsgatan', at: [-337, 2620], origin: [-344.2, 2593.5], heading: -73.2, door: [22, 0],
    ...walkway({ long: 54.7, half: 1.5, floor: 12.5, top: 15.6, legs: [[10.4, 1.4], [26.3, 1.9], [36.3, 1.9]] }, 2401) },
  { name: 'Walkway over the hospital square', at: [-332, 2685], origin: [-349.5, 2705.4], heading: 54.45, door: [26, 0],
    ...walkway({ long: 51.3, half: 1.75, floor: 15.2, top: 18.2, legs: [[17.6, 1.35], [36.3, 1.35]], thick: 0.42 }, 2411) },
  { name: 'Walkway from Medicinareberget', at: [-350, 2564], origin: [-354.3, 2541.5], heading: -80, door: [23, 0],
    ...walkway({ long: 46.5, half: 1.65, floor: 6.5, top: 9.6, legs: [[9.6, 1.5], [27, 1.5], [41.5, 1.5]], roof: PALE }, 2421) },
];
