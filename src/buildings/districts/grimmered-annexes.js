// What is built onto the villas of Grimmered north of z 3650: porches, garages, verandas and balcony rooms, class `annexe`, and glazed ones, `conservatory` (pipeline/grimmered-sheds.json).
// Outline, height and roof are measured or seen in the city's aerial photo of 2025; that the walls are those of the house is a guess (docs/reference/grimmered.md).
import { toSegment } from '../shapes.js';
import { boxMiddle } from './settle.js';
import { LOOKS as VILLAS, PAINT, WHITE } from './grimmered.js';
import { LAMELLA, MODERN, WOOD } from '../styles.js';

const FLAT = { roof: 'flat', cap: '#dcdad3', board: 0.22, noPlant: 1, stack: 0, plain: 1 };
const tiled = (falls) => ({ roof: 'skillion', pitch: 0.4, falls, stack: 0, sober: 1, plain: 1, lights: 0 });
const PAINTS = [...WHITE, ...Object.values(PAINT).flat()];
const BRICKS = [...VILLAS.grimmeredTanBrick.walls, ...VILLAS.grimmeredRedBrick.walls, ...VILLAS.grimmeredBrickRow.walls];
const ROW = VILLAS.grimmeredRowRed.walls[0]; // a paint of its own

// Those under tiles, x and z of the middle in metres, and the point their one slope falls towards, both east and south.
const TILED = [
// table>
  [-4055, 3595, -4061, 3601], [-3875, 3104, -3876, 3112], [-3873, 3124, -3872, 3131], [-3821, 3397, -3826, 3390], [-3820, 3440, -3815, 3433], [-3943, 3514, -3949, 3511],
  [-3625, 3213, -3617, 3216], [-3707, 3320, -3707, 3311], [-3779, 3442, -3774, 3442], [-3784, 3447, -3783, 3452], [-3667, 3458, -3661, 3458], [-3759, 3465, -3754, 3467],
  [-3624, 3560, -3619, 3568], [-3565, 3189, -3570, 3190], [-3595, 3396, -3598, 3391],
// <table
];

/** One look for each paint and brick, `name` and the colour, with the roof `roof`. Houses are built in a worker, which only knows looks that stand here. */
const inEveryWall = (name, roof) => Object.fromEntries([
  ...[...PAINTS, ROW].map((c) => [name + c, { style: WOOD, walls: [c], ...roof }]),
  ...BRICKS.map((c) => [name + c, { style: LAMELLA, walls: [c], brick: 1, ...roof }]),
]);
const tiledName = ([x, z]) => `annexe${x},${z}`;

export const LOOKS = {
  ...inEveryWall('annexe', FLAT),
  ...Object.assign({}, ...TILED.map((t) => inEveryWall(tiledName(t), tiled([t[2], -t[3]])))),
  conservatory: { style: MODERN, walls: ['#e4e3dc'], seed: 255, roof: 'flat', cap: '#eceae4', board: 0.18, noPlant: 1 },
};

const REACH = 60, NEXT = 2; // m: between the middles of a house and what is built onto it, and between their walls, at most

/** Gives every annexe the walls of the house it stands against. Runs after grimmered.js, which paints the houses. Returns how many it found. */
export function settle(buildings, chance) {
  const annexes = buildings.filter((b) => !b.look && b.c === 'annexe');
  for (const b of annexes) {
    const [x, z] = boxMiddle(b.r[0]), under = TILED.find(([tx, tz]) => Math.abs(tx - x) < 1 && Math.abs(tz - z) < 1);
    b.look = (under ? tiledName(under) : 'annexe') + (wallBeside(b, x, z, buildings, chance) ?? WHITE[0]);
    b.rs = under ? 'skillion' : 'flat';
  }
  const glazed = buildings.filter((b) => !b.look && b.c === 'conservatory');
  for (const b of glazed) { b.look = 'conservatory'; b.rs = 'flat'; }
  return annexes.length + glazed.length;
}

/** The colour of the walls of the nearest house that has one of the paints above. */
function wallBeside(annexe, x, z, buildings, chance) {
  let best = NEXT, wall;
  for (const b of buildings) {
    const paints = VILLAS[b.look]?.walls, paint = paints ? paints[Math.floor(chance(b) * paints.length)] : b.fc, r = b.r[0];
    if (!paint || !LOOKS[`annexe${paint}`] || Math.hypot(r[0] / 10 - x, -r[1] / 10 - z) > REACH) continue;
    for (let i = 0; i < annexe.r[0].length; i += 2) for (let v = 0; v < r.length; v += 2) {
      const w = (v + 2) % r.length, d = Math.abs(toSegment(annexe.r[0][i] / 10, annexe.r[0][i + 1] / 10, r[v] / 10, r[v + 1] / 10, r[w] / 10, r[w + 1] / 10));
      if (d < best) { best = d; wall = paint; }
    }
  }
  return wall;
}
