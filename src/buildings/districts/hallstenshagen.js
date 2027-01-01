// Hallstenshagen in Tynnered, 79 detached homes of 1969, all alike, in a checkerboard of houses and walled gardens: x -4985 to -4775, z 6405 to 6630. Their roofs run into the walls without an eave, and stand with one side
// 1.1 m higher than the other: the ridge lies across the house, nearer to the high side. Outlines, eaves and the way each roof falls are the city's survey; the ridge and its slope come from the shadows on the city's aerial
// photo of 2025, as do the dark roofs, the white edges and which walls are yellow. Upright boards and a narrow band of windows high up along the gables: a photo in the city museum's survey of modern Gothenburg, which calls the estate mostly
// yellow; in 2025 most of it is white. A guess: which house is the grey-blue one of that photo (the bluest of 2025), how long the band is, and the other windows and doors.
import { LAMELLA } from '../styles.js';
import { boxMiddle, markStores, settleHouses, store } from './settle.js';
import { signedArea } from '../shapes.js';

const WHITE = '#efede6', YELLOW = '#ecd79a', BLUE = '#c3cdd2', FRAME = '#574a42', DOOR = '#6b4a36', EDGE = '#e4e3de', ROOF = '#5a5f64';
const EAVES = 2.2, HIGHER = 1.15; // m above the lowest ground by the house: the low side, and how much higher the other one is
const LOW = 7.7, NOTCH = 5.5, SIDE = 4.2; // m from the middle: the ends with the eaves, the back of the notch at the low end, and the gables
/** The ways the roofs fall, [east, north]: the estate stands 6 degrees off the compass. */
const TO = { North: [0.115, 0.993], South: [-0.115, -0.993], East: [0.993, -0.115], West: [-0.993, 0.115] };

/** The walls of a home with its notch on the left as one looks down the roof, each from corner to corner: metres down the roof and to the left of the middle, and what is on it (see terrace.js). */
const WALLS = [
  [[LOW, -SIDE], [LOW, 0.2], [{ win: 2, u: 1, w: 2.4, y: [0.95, 1.9] }]], // the kitchen, towards the lane
  [[NOTCH, 0.2], [NOTCH, SIDE], [{ win: 1, u: 0.8, w: 0.8, y: [1, 2.1] }, { door: DOOR, u: 2.2, w: 1 }]], // three homes have a narrower notch: the door fits there, the window only in one
  [[NOTCH, SIDE], [-LOW, SIDE], [{ win: 2, u: 1.6, w: 1.8, y: [0.95, 2.1] }, { win: 3, u: 5, w: 3.6, y: [0.2, 2.2] }, { win: 1, u: 10.2, w: 1.4, y: [0.95, 2.1] }, { win: 6, u: 4, w: 6, y: [3.1, 3.8] }]], // the garden
  [[-LOW, SIDE], [-LOW, -SIDE], [{ win: 1, u: 1.1, w: 1.4, y: [1, 2.1] }, { win: 1, u: 5.9, w: 1.4, y: [1, 2.1] }]],
  [[-LOW, -SIDE], [LOW, -SIDE], [{ win: 6, u: 3.2, w: 6, y: [3.1, 3.8] }]], // towards the garden next door
];
/** Those walls of the house around (x, z) for `terrace.homes`. Where the roof falls south or east the plan is the mirror image. */
const wallsOf = ([east, north], mirrored) => ([x, z]) => WALLS.map(([from, to, parts]) => {
  const at = ([down, left]) => { const l = mirrored ? -left : left; return [x + down * east - l * north, -z + down * north + l * east]; };
  if (!mirrored) return { line: [...at(from), ...at(to)], parts };
  const long = Math.hypot(to[0] - from[0], to[1] - from[1]);
  return { line: [...at(to), ...at(from)], parts: parts.map((p) => ({ ...p, u: long - p.u - p.w })) };
});
const home = (wall, way, houses) => {
  const to = TO[way], [east, north] = to;
  return {
    style: LAMELLA, walls: [wall], gable: wall, blind: 'boards', plain: 1, sober: 1, stack: 0, lights: 0, street: 1, cap: EDGE, felt: ROOF, tiles: 1,
    roof: 'gabled', ridge: [north, -east], pitch: 0.4, steep: 1, eaves: 0.05, higher: HIGHER, falls: [-4880 + east * 9999, -6520 + north * 9999],
    terrace: { unit: 2 * LOW, white: FRAME, homes: houses.flatMap(wallsOf(to, way === 'South' || way === 'East')) },
  };
};

/** The way the roofs fall, the walls, and the middle of each house, x and z in metres. */
const HOUSES = [
  ['North', WHITE, [[-4945.2, 6438.3], [-4885.9, 6445], [-4866.2, 6447.3], [-4812.2, 6458.4], [-4948.8, 6470.3], [-4929.1, 6472.5], [-4909.3, 6474.8], [-4889.5, 6476.9], [-4835.6, 6488.1], [-4815.9, 6490.4], [-4839.4, 6522.2], [-4819.7, 6524.4], [-4946.1, 6534.6], [-4926.3, 6536.8], [-4882.6, 6549.6], [-4862.8, 6551.9], [-4843, 6554.1], [-4969.7, 6566.2], [-4949.8, 6568.5], [-4930.1, 6570.7], [-4886.2, 6581.5], [-4866.4, 6583.8], [-4880.7, 6621.5], [-4860.9, 6623.8]]],
  ['South', WHITE, [[-4800.3, 6441.7], [-4936.9, 6453.4], [-4897.4, 6457.9], [-4877.6, 6460.1], [-4843.5, 6469.1], [-4823.8, 6471.3], [-4803.9, 6473.6], [-4940.5, 6485.3], [-4920.8, 6487.7], [-4901, 6489.8], [-4847.1, 6501], [-4827.4, 6503.2], [-4807.6, 6505.5], [-4890.6, 6530.5], [-4870.7, 6532.7], [-4937.8, 6549.6], [-4917.9, 6551.9], [-4894.1, 6562.4], [-4874.3, 6564.7], [-4854.5, 6567], [-4897.7, 6594.4]]],
  ['East', WHITE, [[-4970.9, 6414], [-4973.1, 6433.9], [-4977.6, 6473.5], [-4970.5, 6499.5], [-4972.8, 6519.3], [-4975, 6539.2], [-4925.3, 6588.1], [-4927.6, 6608.1]]],
  ['West', WHITE, [[-4783.5, 6440.3], [-4785.7, 6460], [-4787.9, 6479.9], [-4797.8, 6523.5], [-4809.9, 6542.3], [-4822, 6561], [-4834.1, 6579.8], [-4846.3, 6598.5]]],
  ['North', YELLOW, [[-4925.5, 6440.6], [-4905.7, 6442.9], [-4832.1, 6456.2], [-4869.8, 6479.3], [-4859.2, 6519.9], [-4900.5, 6619.3]]],
  ['South', YELLOW, [[-4933.3, 6421.5], [-4913.6, 6423.7], [-4893.8, 6426], [-4874, 6428.3], [-4839.9, 6437.2], [-4820.1, 6439.5], [-4917.2, 6455.7], [-4851, 6534.9], [-4831.1, 6537.2], [-4877.9, 6596.6]]],
  ['East', YELLOW, [[-4975.4, 6453.7]]],
  ['South', BLUE, [[-4881.2, 6492.1]]],
];
const SUFFIX = { [WHITE]: '', [YELLOW]: 'Yellow', [BLUE]: 'Blue' };
const nameOf = (way, wall) => 'hallstens' + way + SUFFIX[wall];

const homes = Object.fromEntries(HOUSES.map(([way, wall, houses]) => [nameOf(way, wall), home(wall, way, houses)]));
export const LOOKS = {
  ...homes,
  hallstensShed: store(WHITE), hallstensShedPale: store(WHITE, '#c3c9c8'), // in the gardens; the roofs as on the photo
};

const SHED = 60; // m2 at most; the rows of garages are larger
// The box first: this is asked about every house of the city.
const ours = (x, z) => x > -5000 && x < -4750 && z > 6390 && z < 6650 && HOUSES.some(([, , houses]) => houses.some(([hx, hz]) => Math.hypot(x - hx, z - hz) < 18));

/** Sets looks and heights. Comes before westernVillas, which takes every house here that is left. Returns how many houses it found. */
export function settle(buildings) {
  const lines = HOUSES.flatMap(([way, wall, houses]) => houses.map(([x, z]) => [x, z, nameOf(way, wall), EAVES * 10, 1]));
  let found = settleHouses(buildings, lines, LOOKS);
  for (const b of buildings) {
    if (b.look in homes) b.e = b.h; // measured, so not less for the roof on top
    if (b.look || b.mh || !ours(...boxMiddle(b.r[0])) || Math.abs(signedArea(b.r[0])) > SHED * 100) continue;
    b.look = parseInt((b.k ?? '#606870').slice(1, 3), 16) > 170 ? 'hallstensShedPale' : 'hallstensShed'; b.rs = 'flat'; found++;
  }
  markStores(buildings, LOOKS);
  return found;
}
