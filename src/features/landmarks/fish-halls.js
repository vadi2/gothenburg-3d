// Two rows of halls at the fish harbour, between Fiskhamnsgatan and Oscarsleden: dark ones round a light blue one, and east of the lane pale green folds, a black gable and a cream one.
// Outlines, eaves and canopies: the city's survey. Ridges, valleys and colours of the roofs: the city's aerial photo of 2025, the height of the ridges from their shadows on it.
// Not known: the walls. They are plain sheet in the colours of the roofs, with gates for lorries towards the harbour, where these stand on the photo, and a door and a few windows to each hall towards the road.
import { paint } from '../../core/landmark-kit.js';
import { UNLIT, at, edges, joints, rect, wall } from './facade.js';

const flat = (hex) => paint(hex, 'smooth'), sheet = (hex) => paint(hex, 'copper');
const GREEN = sheet('#a9bab3'), BLUE = sheet('#9fcbd9'), CREAM = sheet('#d3d1c4'), DARK = sheet('#5b626a'), BLACK = sheet('#55585b'), FELT = paint('#6e7276', 'roofing');
const WALLS = { green: flat('#b4bfb9'), blue: flat('#a7c6d0'), cream: flat('#d0cdc0'), dark: flat('#787e84'), black: flat('#6a6e72') };
const RIB = flat('#5f666b'), GATE = flat('#d6d9d8'), SLAT = flat('#aeb3b3'), FRAME = flat('#3b4044'), BAND = flat('#4f86a8'), PLANT = flat('#a2a5a6');

const WINDOW = { frame: FRAME, fw: 0.06, out: 0.03, bars: [1, 0], glass: UNLIT, depth: 0 };

// Local frame: x along the halls (north-east), z across them towards Oscarsleden, y = 0 on the ground, 2 m above the sea.
// Only the walls drawn here stop the bike (`open`): the map's outlines reach over the lane between the rows and the loading bays.
const at0 = { origin: [-2413, 1010.4], heading: 29.25, door: [0, 1], sea: 2, fine: true, open: true };
const WEST = [rect(-91.8, -87.3, -12.7, -7.6), rect(-87.3, -7.6, -29.4, 0), rect(-87.3, -50.4, 0, 6.2), rect(-49.6, -38.6, 0, 6.5), rect(-36.6, -26.4, 0, 6.6), rect(-26.4, -18.3, 0, 3.4), rect(-18.3, -7.5, 0, 6.7), rect(-80.1, -50.4, -32.4, -29.4)];
const EAST = [rect(-3.5, 0, -29.7, -22.4), rect(0, 54.4, -27.7, 0), rect(54.4, 69.2, -27.6, 5), rect(69.2, 91.1, -26.1, -1.5), rect(6.3, 17.1, -29.7, -27.7), rect(93.5, 104.3, -18.4, -5.8)];
export default [
  { ...at0, name: 'Fiskhamnen, the blue hall', at: [-2462, 1023], solids: WEST, tall: 11, build: west },
  { ...at0, name: 'Fiskhamnen, the green halls', at: [-2381, 978], solids: EAST, tall: 9, build: east },
];

/** The height of a roof folded along `folds`, [x, y] of its valleys and ridges; `fall`: how far it drops for every metre towards the road. */
const over = (folds, z0 = 0, fall = 0) => (x, z) => {
  const i = Math.max(1, folds.findIndex(([a]) => a >= x - 1e-6)), [a, v] = folds[i - 1], [b, w] = folds[i];
  return v + ((w - v) * (x - a)) / (b - a) - (z - z0) * fall;
};
/** A hall under such a roof, between z0 and z1, with ribbed walls from `foot` up. */
function hall(f, folds, z0, z1, foot, roof, side, fall = 0) {
  const y = over(folds, z0, fall), x0 = folds[0][0], x1 = folds.at(-1)[0];
  for (let i = 1; i < folds.length; i++) {
    const [a] = folds[i - 1], [b] = folds[i], P = (x, z) => [x, y(x, z) + 0.05, z];
    f.quad(roof, P(a, z0 - 0.25), P(b, z0 - 0.25), P(b, z1 + 0.25), P(a, z1 + 0.25), [0, 1, 0]);
    for (const [z, n] of [[z0, -1], [z1, 1]]) {
      const e = { a: [a, z], b: [b, z], len: b - a, n: [0, n] };
      wall(f, e, foot, y, side);
      f.quad(RIB, [a, y(a, z) - 0.2, z + n * 0.27], [b, y(b, z) - 0.2, z + n * 0.27], [b, y(b, z) + 0.06, z + n * 0.27], [a, y(a, z) + 0.06, z + n * 0.27], [0, 0, n]); // the edge of the roof
      f.quad(RIB, [a, y(a, z) - 0.2, z], [b, y(b, z) - 0.2, z], [b, y(b, z) - 0.2, z + n * 0.27], [a, y(a, z) - 0.2, z + n * 0.27], [0, -1, 0]); // and what one sees of it from below
    }
  }
  for (const e of edges(rect(x0, x1, z0, z1))) {
    if (e.n[0]) wall(f, e, foot, (x, z) => y(x, z) + 0.05, side);
    joints(f.fine, e, foot, (x, z) => y(x, z) - 0.2, RIB, f.holes(e), 1.2);
  }
}
/** A low part with a flat roof. */
function low(f, [[x0, z0], , [x1, z1]], foot, top, side) {
  for (const e of edges(rect(x0, x1, z0, z1))) { wall(f, e, foot, top, side); f.block(...at(e, e.len / 2), ...e.n, e.len + 0.1, top - 0.25, top + 0.08, 0.05, RIB); f.back(...at(e, e.len / 2, -0.02), ...e.n, e.len, top, top + 0.08, RIB); joints(f.fine, e, foot, top - 0.25, RIB, f.holes(e), 1.2); }
  f.quad(FELT, [x0, top, z0], [x1, top, z0], [x1, top, z1], [x0, top, z1], [0, 1, 0]);
}
/** Gates of white slats for lorries, on the side towards the harbour. */
const gates = (f, p, z, list, tall = 3.85) => {
  for (const x of list) {
    const y = p.ground(x, z - 1);
    f.block(x, z, 0, -1, 3.9, y, y + tall + 0.15, 0.06, FRAME);
    f.block(x, z, 0, -1, 3.6, y, y + tall, 0.09, GATE);
    for (let k = 1; k * 0.55 < tall; k++) f.fine.block(x, z, 0, -1, 3.6, y + k * 0.55, y + k * 0.55 + 0.03, 0.1, SLAT);
  }
};
/** Doors and windows towards the road. */
const front = (f, p, z, doors, windows) => {
  for (const x of doors) { const y = p.ground(x, z + 1); f.block(x, z, 0, 1, 1.15, y, y + 2.2, 0.06, FRAME); f.block(x, z, 0, 1, 0.95, y + 0.03, y + 2.1, 0.09, GATE); }
  for (const x of windows) f.window(x, z, 0, 1, 1.1, 1.8, 1.1, WINDOW);
};

function west(p, f, drop) {
  const foot = -drop - 0.3;
  // Windows first: the ribs of the walls stop at them.
  front(f, p, 6.2, [-66], [-78, -75, -72, -62, -59, -56]);
  front(f, p, 6.5, [-44], [-47, -41]);
  front(f, p, 6.6, [-31.5], [-34.3, -28.8]);
  front(f, p, 6.7, [-13], [-16, -10]);
  front(f, p, 3.4, [-22.3], []);
  for (const z of [-24, -21.5, -17, -14.5]) f.window(-87.3, z, -1, 0, 1.1, 1.8, 1.1, WINDOW); // an entrance under a canopy at the western end
  f.block(-87.3, -19.3, -1, 0, 1.15, p.ground(-88.3, -19.3), p.ground(-88.3, -19.3) + 2.2, 0.06, FRAME);
  p.block(-88.5, -87.3, 2.2, 2.35, -25.3, -15.6, DARK);
  // The dark hall: two folds, a lower strip along the harbour, and a flat part beside the blue one.
  hall(f, [[-87.3, 6.7], [-81, 8.3], [-74.8, 6.7], [-68.5, 8.3], [-62.3, 6.7]], -22.2, 0, foot, DARK, WALLS.dark);
  low(f, rect(-87.3, -62.3, -29.4, -22.2), foot, 3.8, WALLS.dark);
  low(f, rect(-80.1, -54, -32.4, -29.4), foot, 3.6, WALLS.dark);
  low(f, rect(-54, -50.4, -32.4, -29.4), foot, 6.4, WALLS.dark);
  low(f, rect(-62.3, -50.4, -29.4, 0), foot, 6.7, WALLS.dark);
  low(f, WEST[0], foot, 6.7, WALLS.dark);
  low(f, rect(-80.9, -50.4, 0, 6.2), foot, 4.7, WALLS.dark);
  low(f, rect(-87.3, -80.9, 0, 4), foot, 4.6, WALLS.dark);
  // The blue one: a flat roof, and out of its southern part rise six folds.
  low(f, rect(-50.4, -7.6, -27.8, 0), foot, 7.7, WALLS.blue);
  const w = 39.4 / 6;
  hall(f, Array.from({ length: 13 }, (_, i) => [-47 + (i * w) / 2, i % 2 ? 11.4 : 9.9]), -19.5, -0.02, 7.6, BLUE, WALLS.blue);
  low(f, rect(-26.4, -18.3, 0, 3.4), foot, 10.2, WALLS.blue);
  low(f, WEST[3], foot, 2.6, WALLS.dark);
  low(f, rect(-36.6, -26.4, 0, 6.6), foot, 3.7, WALLS.dark);
  low(f, rect(-18.3, -7.5, 0, 6.7), foot, 3.6, WALLS.dark);
  // Over the loading bays: one long canopy, blue along its edge. Its posts stand between the gates.
  p.block(-50.4, -7.7, 5.05, 5.3, -33, -27.8, BLUE);
  p.block(-50.5, -7.6, 4.8, 5.35, -33.1, -33, BAND);
  for (const x of [-50.2, -43, -29, -15, -7.9]) p.block(x - 0.1, x + 0.1, foot, 5.05, -32.9, -32.7, RIB);
  for (const z of [-14.5, -10.5, -6.5]) p.box(1.7, 1.3, 2.2, PLANT, -48.9, 8.35, z);
  p.box(4.5, 1.8, 1.4, PLANT, -69.2, 8.2, -10.5);
  p.box(1.8, 1.4, 3.2, PLANT, -55.3, 7.4, -13);
  gates(f, p, -27.8, [-46, -40, -34, -24, -18, -12]);
  gates(f, p, -29.4, [-84], 3.1);
}

function east(p, f, drop) {
  const foot = -drop - 0.3;
  // Windows first: the ribs of the walls stop at them.
  front(f, p, 0, [9, 32.5], [3, 6, 15, 18, 27, 38, 45, 48]);
  front(f, p, 5, [58], [62, 65]);
  front(f, p, -1.5, [80], [74, 77, 84, 87]);
  hall(f, [[0, 4.9], [6, 7.6], [12, 4.9], [17.5, 7.4], [23.5, 4.9], [32.5, 9], [42, 4.9], [48, 7.6], [54.4, 4.9]], -27.7, 0, foot, GREEN, WALLS.green);
  hall(f, [[54.4, 7.7], [61.8, 10.7], [69.2, 7.7]], -27.6, 5, foot, BLACK, WALLS.black, 3.2 / 32.6);
  hall(f, [[69.2, 5.9], [80.1, 9.1], [91.1, 5.9]], -26.1, -1.5, foot, CREAM, WALLS.cream);
  const slope = over([[69.2, 5.9], [80.1, 9.1], [91.1, 5.9]]); // a long strip of old roof windows
  f.quad(FELT, [73.6, slope(73.6, 0) + 0.08, -23.5], [74.7, slope(74.7, 0) + 0.08, -23.5], [74.7, slope(74.7, 0) + 0.08, -3.5], [73.6, slope(73.6, 0) + 0.08, -3.5], [0, 1, 0]);
  low(f, EAST[0], foot, 3.3, WALLS.cream);
  low(f, rect(6.3, 17.1, -29.7, -27.7), foot, 3.1, WALLS.green);
  low(f, EAST[5], foot, 3.3, WALLS.dark); // a low house beside the cream hall, and the canopy between them
  p.block(91.1, 93.5, 3, 3.15, -18, -5.8, DARK);
  p.block(-0.8, 0, 2.2, 2.35, -22.4, 0, GREEN); // a narrow canopy along the lane
  gates(f, p, -27.7, [3, 21, 28, 36, 45, 51]);
  gates(f, p, -29.7, [11.7], 2.5);
  gates(f, p, -27.6, [58, 65.5]);
  gates(f, p, -26.1, [74, 85]);
}
