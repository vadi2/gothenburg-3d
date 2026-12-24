// The covered walkway from the lift tower beside the medical library to the hospital, high above the lanes and tram tracks of Per Dubbsgatan.
// After the air photo in the city's plan for the street (docs/reference/post-war-buildings.md): a narrow grey box with a flat roof, on slim
// pairs of steel legs beside the tracks, on the platform and on the slope. No photo from the street was found: the band of windows is a guess.
// Its own frame: x along the walkway from the tower, z west, y = 0 on the street.
import { paint } from '../../core/landmark-kit.js';
import { edges, rect } from './facade.js';
import { onWall } from './on-wall.js';

const flat = (hex) => paint(hex, 0);
const SHEET = flat('#87919a'), SEAM = flat('#6d767e'), ROOF = paint('#9ba1a6', 'roofing'), EDGE = flat('#6a7278'), BELLY = flat('#757c81'), STEEL = flat('#a3a9ad'), FOOT = flat('#8c8a85');
const FROM = -0.8, TO = 55.5, HALF = 1.5;        // it ends inside the houses on both sides
const FLOOR = 7.2, TOP = 10.3;                   // m above the street: its underside and the edge of its roof. Not measured: trams and wires pass below
const LEGS = [[10.4, 1.4], [26.3, 1.9], [36.3, 1.9]]; // how far along, and how far the feet stand from the middle
const BOX = rect(FROM, TO, -HALF, HALF);

function walkway(p, f) {
  p.prism(BOX, FLOOR, TOP, SHEET, ROOF);
  for (const z of [-HALF, HALF]) {
    p.block(FROM, TO, FLOOR - 0.35, FLOOR + 0.06, z - 0.14, z + 0.14, EDGE);              // the beams that carry it
    p.block(FROM, TO, TOP - 0.05, TOP + 0.14, z - 0.12, z + 0.12, EDGE);
  }
  for (let x = 1.5; x < TO - 2; x += 3) p.block(x - 0.07, x + 0.07, FLOOR - 0.22, FLOOR, -HALF, HALF, BELLY); // and those across
  edges(BOX).forEach((e, i) => {
    if (e.len < 10) return;
    const w = onWall(f, e, 0, 2401 + i), n = Math.round(w.len / 1.5);
    for (let k = 0; k < n; k++) { // sheets with a seam between them, and one pane above each
      const a = (w.len * k) / n, b = (w.len * (k + 1)) / n;
      w.quad(SEAM, a - 0.02, a + 0.02, FLOOR + 0.06, TOP - 0.05, 0.012);
      w.pane(a + 0.05, b - 0.05, FLOOR + 1.15, FLOOR + 2.4, { d: 0.05, depth: 0.03, frame: EDGE, lit: 0.8, blinds: 0, bar: 0.07 });
    }
  });
  for (const [x, out] of LEGS) {
    p.block(x - 0.16, x + 0.16, FLOOR - 0.65, FLOOR - 0.3, -HALF - 0.15, HALF + 0.15, STEEL);
    for (const s of [-1, 1]) {
      const g = p.ground(x, s * out);
      p.limb([x, g - 0.3, s * out], [x, FLOOR - 0.4, s * (HALF - 0.1)], 0.15, 0.15, STEEL, 10);
      p.block(x - 0.3, x + 0.3, g - 0.5, g + 0.16, s * out - 0.3, s * out + 0.3, FOOT);
    }
  }
}

export default [
  { name: 'Walkway over Per Dubbsgatan', at: [-337, 2620], origin: [-344.2, 2593.5], heading: -73.2, door: [22, 0], open: true, fine: true,
    solids: LEGS.flatMap(([x, out]) => [-1, 1].map((s) => rect(x - 0.3, x + 0.3, s * out - 0.3, s * out + 0.3))), build: walkway },
];
