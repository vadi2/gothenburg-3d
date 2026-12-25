// The Botanical Garden's old glasshouses (T60): low ridged halls of glass on a foot of brick, west of the new ones by Cobe (botanical-glasshouses.js).
// Outlines and eaves from the city's base map; which way each ridge runs, the double span in the west and which slopes are whitewashed
// against the sun from the aerial photo of 2025. Guesses: how high the ridges rise above the eaves, the foot, the doors. See docs/reference/botanical-garden.md.
import { paint } from '../../core/landmark-kit.js';
import { edges, rect } from './facade.js';

const GLASS = paint('#6d827f', 'pane'), CLEAR = paint('#71888f', 'pane'), HAZY = paint('#9fb0b2', 'pane'), WHITE = paint('#e2e6e4', 0);
const FRAME = paint('#c3c8c7', 0), BRICK = paint('#8d6455', 'brick'), DOOR = paint('#59625f', 0);
const FOOT = 0.7, BAY = 2.4; // m: the brick foot; between the frame's bars

// Each span: x from and to, z from and to (local metres), rise from eaves to ridge, the paint of its two slopes: north and south of a ridge
// along x, west and east of one along z (`across`). A door stands in the middle of the front the entry names.
const hall = (name, at, heading, eave, spans, door) => ({ name: `Botanical Garden, old glasshouse ${name}`, at, origin: at, heading, door, gates: false, fine: true,
  build: (p, f, drop) => { for (const s of spans) span(p, f, drop, eave, ...s); doorway(f, spans, door); } });

export default [
  hall('by the office', [-903.5, 2680.5], -4.5, 3.9, [[-5, 5, -10.1, 10.1, 2.2, HAZY, HAZY, true]], [0, 10.1]),
  hall('with three roofs', [-878.9, 2683.1], -3.2, 3.6, [
    [-18.1, 6, -9.2, 0, 1.9, CLEAR, WHITE], [-18.1, 6, 0, 9.2, 1.9, CLEAR, WHITE], [6, 18.1, -9.2, 9.2, 2.5, HAZY, HAZY, true]], [-8, 9.2]),
  hall('in the middle', [-870.7, 2665], -3.9, 3.3, [[-13.1, 6.6, -6, 6, 2.3, CLEAR, WHITE], [6.6, 13.2, -6, 6, 2.6, CLEAR, WHITE]], [-13.1, 0]),
  hall('in the north', [-855.1, 2655.1], -3.9, 2.8, [[-14.2, 14.2, -5, 5, 1.9, HAZY, WHITE]], [-14.2, 0]),
];

function span(p, f, drop, eave, x0, x1, z0, z1, rise, one, other, across) {
  const ring = rect(x0, x1, z0, z1), top = eave + rise, bar = (a, b, w = 0.06) => p.limb(a, b, w, w, FRAME, 4);
  f.walls(ring, -drop, FOOT, BRICK); f.band(ring, FOOT - 0.06, FOOT + 0.03, 0.05, FRAME);
  f.walls(ring, FOOT, eave, GLASS);
  for (const e of edges(ring)) f.fine.grid(e, FOOT, eave, BAY / 2, 2, FRAME, 0.07, 0.04);
  // From here on `u` runs along the ridge and `v` across it.
  const at = (u, y, v) => (across ? [v, y, u] : [u, y, v]), [u0, u1, v0, v1] = across ? [z0, z1, x0, x1] : [x0, x1, z0, z1];
  const m = (v0 + v1) / 2, half = (v1 - v0) / 2, bays = Math.round((u1 - u0) / BAY);
  for (const [v, d, hex] of [[v0, -1, one], [v1, 1, other]]) {
    f.quad(hex, at(u0, eave, v), at(u1, eave, v), at(u1, top, m), at(u0, top, m), at(0, half, d * rise));
    for (let i = 0; i <= bays; i++) { const u = u0 + ((u1 - u0) * i) / bays; bar(at(u, eave + 0.04, v), at(u, top + 0.04, m)); }
    bar(at(u0, eave + 0.03, v), at(u1, eave + 0.03, v), 0.1);
    bar(at(u0, (eave + top) / 2 + 0.04, (v + m) / 2), at(u1, (eave + top) / 2 + 0.04, (v + m) / 2), 0.04);
  }
  bar(at(u0, top + 0.05, m), at(u1, top + 0.05, m), 0.12);
  for (const [u, d] of [[u0, -1], [u1, 1]]) {
    f.tri(GLASS, at(u, eave, v0), at(u, eave, v1), at(u, top, m), at(d, 0, 0));
    for (const s of [-0.5, 0, 0.5]) bar(at(u + d * 0.04, eave, m + s * half), at(u + d * 0.04, top - Math.abs(s) * rise, m + s * half), 0.05);
  }
}

function doorway(f, spans, [x, z]) {
  const n = spans.some(([x0]) => x === x0) ? [-1, 0] : [0, 1]; // in the western gable, else in the south wall
  f.window(x, z, ...n, 0.05, 1.4, 2.2, { frame: DOOR, fw: 0.08, bars: [1, 0], glass: GLASS, proud: 0.1, depth: 0.02 });
}
