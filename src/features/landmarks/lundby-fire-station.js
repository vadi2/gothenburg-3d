// Lundby fire station on Herkulesgatan, by Nils Einar Eriksson: 1937, made longer in 1944 and 1968. Cream plaster under low roofs of green copper, seven gateways with folding doors, a hose tower in the yard behind.
// Plan and heights: the city's base map. Roofs, chimneys and the tower: its aerial photos of 2021, 2023 and 2025. The front: the photo on the rescue service's own page.
// Guesses: every opening on the other sides, on the wing and in the tower, and how far the roofs rise.
import { paint } from '../../core/landmark-kit.js';
import { at, edges, rect, wall } from './facade.js';
import { DOWN, UP, range } from './boards.js';
import { capitals } from './stroke-letters.js';

const PLASTER = paint('#dcdacb', 0), PLINTH = paint('#8e8d85', 0), COPPER = paint('#93b3a1', 'copper'), DARK = paint('#3d5049', 0), FRAME = paint('#e8e7e0', 0), AWNING = paint('#d9dada', 0);
const LEAF = paint('#8b9196', 0), SEAM = paint('#33383a', 0), PANE = paint('#48545b', 'enamel'), RED = paint('#a3333b', 0), CAP = paint('#8f948f', 'roofing'), WOOD = paint('#6a4a35', 'wood'), LOUVRE = paint('#5d6361', 0), CHIMNEY = paint('#6f8f80', 0), SOOT = paint('#3b3c3a', 0);

// Local frame: x along the station (north), z out of its front towards the yard (east), y = 0 before the gateways.
const EAVE = 9.5, MAIN = rect(-28.4, 28.4, -6.4, 6.4), FRONT = 6.4, BAY = rect(15.2, 18.9, 6.4, 7.9), GARAGE = rect(18.9, 27.9, 6.4, 7.9);
const WING = rect(-18.3, -6.1, -45.2, -10.7), LINK = rect(-16, -6.9, -10.7, -6.4), SHED = rect(1.1, 15.4, -12.7, -6.4), STUB = rect(-6.1, -1.9, -33, -28.6), TOWER = rect(-1.9, 4.2, -33.1, -28.2), TERRACE = rect(-33.9, -28.4, -3.8, 6.2);

export default [
  { name: 'Lundby fire station', at: [-2405, -506], origin: [-2405, -505.85], heading: 111.7, door: [5, 9], build: station, solids: [TERRACE, GARAGE] },
];

const front = (f, hex, x0, x1, y0, y1, z) => f.quad(hex, [x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z], [0, 0, 1]);

/** A gateway: four folding leaves, each with a window of two panes. */
function gate(f, x, z, w, h) {
  front(f, SEAM, x - w / 2 - 0.1, x + w / 2 + 0.1, 0, h + 0.1, z + 0.07);
  const leaf = w / 4;
  for (const i of range(4)) {
    const a = x - w / 2 + i * leaf + 0.03, b = a + leaf - 0.06, m = (a + b) / 2;
    front(f, LEAF, a, b, 0.05, h, z + 0.1);
    front(f, PANE, a + 0.13, m - 0.03, 1.5, 2.5, z + 0.115); front(f, PANE, m + 0.03, b - 0.13, 1.5, 2.5, z + 0.115);
  }
}
/** A canopy of copper: slopes from the wall at z0 to a deep edge at z1. */
function canopy(f, x0, x1, z0, z1, y) {
  f.quad(COPPER, [x0, y + 0.35, z0], [x1, y + 0.35, z0], [x1, y, z1], [x0, y, z1], UP); f.quad(DARK, [x0, y - 0.4, z0], [x1, y - 0.4, z0], [x1, y - 0.4, z1], [x0, y - 0.4, z1], DOWN);
  front(f, DARK, x0, x1, y - 0.4, y, z1);
  for (const [x, s] of [[x0, -1], [x1, 1]]) f.quad(DARK, [x, y - 0.4, z0], [x, y - 0.4, z1], [x, y, z1], [x, y + 0.35, z0], [s, 0, 0]);
}
/** A blind of pale cloth, drawn out above a window. */
const blind = (f, x0, x1, y, z) => { f.quad(AWNING, [x0, y, z], [x1, y, z], [x1, y - 0.3, z + 0.7], [x0, y - 0.3, z + 0.7], UP); f.quad(AWNING, [x0, y - 0.02, z], [x1, y - 0.02, z], [x1, y - 0.32, z + 0.7], [x0, y - 0.32, z + 0.7], DOWN); };

function station(p, f, drop) {
  const foot = -drop - 0.5, sash = { frame: FRAME, fw: 0.09, bars: [1, 0], out: 0.04 }, one = { ...sash, bars: [0, 0] };
  const house = (ring, top, skip = -1) => edges(ring).forEach((e, i) => { if (i === skip) return; wall(f, e, foot, top, PLASTER); wall(f, { ...e, a: at(e, 0, 0.04), b: at(e, e.len, 0.04) }, foot, 0.55, PLINTH); });
  house(MAIN, EAVE); house(WING, 8.1); house(LINK, 7.4); house(SHED, 3.2, 2); house(STUB, 3.5); house(TOWER, 19.4);
  house(GARAGE, 3.9, 0);

  // Roofs: low hips of copper with a dark edge, flat ones behind.
  const low = ([x0, x1, z0, z1], y, rise) => { f.hip(x0, x1, z0, z1, y, y + rise, COPPER, { over: 0.9 }); f.walls(rect(x0 - 0.9, x1 + 0.9, z0 - 0.9, z1 + 0.9), y - 0.22, y + 0.02, DARK); };
  low([-28.4, 28.4, -6.4, 6.4], EAVE, 2.5); low([-18, -6.4, -44.9, -11], 8.1, 2.1);
  for (const [[a, , c], y, hex] of [[LINK, 7.4, COPPER], [SHED, 3.2, CAP], [STUB, 3.5, CAP]]) { const [x0, z0] = a, [x1, z1] = c; p.block(x0 - 0.15, x1 + 0.15, y, y + 0.18, z0, z1, hex); }
  p.block(-2.1, 4.4, 19.4, 19.6, -33.3, -28, CAP); p.block(-0.6, 2, 19.6, 20.6, -31.8, -29.6, LOUVRE);
  const ridge = (z) => EAVE + 2.5 * (1 - Math.abs(z) / 7.3);
  for (const [x, z] of [[-22, -1.6], [-17.1, -0.5], [-4.1, -0.2], [8.7, 0.2]]) { p.block(x - 0.75, x + 0.75, ridge(z) - 0.4, 13, z - 0.45, z + 0.45, CHIMNEY); p.block(x - 0.45, x + 0.45, 13, 13.35, z - 0.25, z + 0.25, CHIMNEY); }
  p.block(18.4, 21.8, 11, 13.1, -1.6, 1, PLASTER); p.block(18.2, 22, 13.1, 13.25, -1.8, 1.2, CAP); // the room on the ridge
  p.block(23.2, 24.8, 11, 13.2, -0.6, 0.6, SOOT); p.block(23.6, 24.4, 13.2, 13.7, -0.35, 0.35, SOOT);

  // The bay with its small gable.
  const mid = 17.05, peak = (x) => 10.9 - Math.abs(x - mid) * 0.55;
  for (const [e, y] of edges([[15.2, 6.4], [18.9, 6.4], [18.9, 7.9], [mid, 7.9], [15.2, 7.9]]).slice(1).map((e) => [e, peak])) wall(f, e, foot, y, PLASTER);
  for (const s of [-1, 1]) f.quad(COPPER, [mid, 11, 8.05], [mid + s * 2.05, 9.87, 8.05], [mid + s * 2.05, 9.87, 3], [mid, 11, 3], UP);
  f.window(mid, 7.9, 0, 1, 1.45, 2.9, 1.7, { ...sash, bars: [2, 0] });
  for (const y of [4.6, 7.3]) f.window(mid, 7.9, 0, 1, y, 1.7, 1.45, sash);
  blind(f, 16, 18.1, 6.35, 7.95);

  // The front: five gateways under a canopy, two more in the part that stands forward, windows over them.
  for (const i of range(5)) { gate(f, -4.15 + i * 4.3, FRONT, 3.7, 4.3); f.window(-4.15 + i * 4.3, FRONT, 0, 1, 6.8, 1.7, 1.45, sash); }
  canopy(f, -6.3, 15.2, FRONT, 7.6, 4.9);
  for (const x of [22.1, 26]) gate(f, x, 7.9, 3.3, 3.2);
  f.window(19.6, 7.9, 0, 1, 0, 0.9, 2.2, { glass: WOOD, door: true, frame: FRAME, fw: 0.08 }); canopy(f, 18.9, 28.1, FRONT, 8.95, 3.9);
  for (const i of range(6)) for (const y of [4.6, 7.5]) f.window(20.3 + i * 1.4, FRONT, 0, 1, y, 1, 1.35, one);
  blind(f, 19.7, 27.9, 6.3, FRONT + 0.03);
  capitals(f, (u, v, d) => [23.8 + u, 6.6 + v, FRONT + 0.06 + d * 0.01], 'LUNDBY BRANDSTATION', 0.082, 0, RED);
  for (const x of [-9, -13.2, -20.2, -25]) f.window(x, FRONT, 0, 1, 6.8, 1.3, 1.5, sash);
  for (const x of [-9, -13.2, -20.2, -25]) f.window(x, FRONT, 0, 1, 3.6, 1.3, 1.4, sash);
  for (const x of [-9, -13.2]) blind(f, x - 0.9, x + 0.9, 5.25, FRONT + 0.03);
  f.window(-9, FRONT, 0, 1, 0.9, 1.1, 0.8, one);

  // The other sides.
  const [back, north, , south] = edges(MAIN);
  for (const y of [6.8, 3.8]) f.row(back, 13, y, 1.3, 1.4, { ...sash, margin: 1.2, skip: (i) => i === 3 || i === 4 }); // the link stands before these two
  for (const y of [7.3, 4.4]) f.row(north, 3, y, 1.3, 1.4, { ...sash, margin: 1 });
  f.row(south, 3, 6.8, 1.3, 1.45, { ...sash, margin: 1 }); f.window(-28.4, 1, -1, 0, 3.05, 2.6, 2.2, { ...sash, bars: [2, 0] });
  for (const x of [3.6, 8.2, 12.8]) f.window(x, -12.7, 0, -1, 0.5, 3.4, 2.3, { glass: LEAF, frame: SEAM, fw: 0.06, bars: [3, 0], door: false });
  const [end, yard, , hill] = edges(WING);
  for (const y of [2.6, 5.6]) { f.row(yard, 9, y, 1.3, 1.4, { ...sash, margin: 1, skip: (i) => y < 3 && (i === 3 || i === 4) }); f.row(hill, 9, y, 1.3, 1.4, { ...sash, margin: 1 }); f.row(end, 3, y, 1.3, 1.4, { ...sash, margin: 1 }); }
  for (const e of edges(TOWER)) { const [x, z] = at(e, e.len / 2); f.window(x, z, ...e.n, 16.6, 1.6, 1.9, { glass: LOUVRE, frame: FRAME, fw: 0.08, bars: [0, 7], door: false }); for (const y of [6, 9.4, 12.8]) f.window(x, z, ...e.n, y, 0.6, 1.1, one); }

  // The terrace at the south end, with its light roof.
  p.block(-33.9, -28.4, foot, 3, -3.8, 6.2, PLINTH);
  p.block(-30.9, -28.4, 5.85, 5.95, -3.4, 6.2, AWNING); for (const z of [-3.2, 1.4, 6]) p.block(-30.8, -30.7, 3, 5.85, z - 0.05, z + 0.05, FRAME);
}
