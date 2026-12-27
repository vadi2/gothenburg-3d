// What is built onto the villas of Grimmered: porches, garages, verandas and balcony rooms, class `annexe`, and glazed ones, `conservatory`
// (pipeline/grimmered-sheds.json north of z 3650, pipeline/grimmered-west-sheds.json south and west of that). That list says which roofs are
// `gabled`, with a ridge straight out from the house, and which `flat`, without a raised edge; grimmered-wings.js has the others.
// Outline, height and roof are measured or seen in the city's aerial photo of 2025; that the walls are those of the house is a guess (docs/reference/grimmered.md).
import { Color, SRGBColorSpace } from 'three';
import { Grid } from '../../core/spatial.js';
import { toSegment } from '../shapes.js';
import { boxMiddle, houseAt } from './settle.js';
import { LOOKS as VILLAS, PAINT, WHITE } from './grimmered.js';
import { LAMELLA, MODERN, WOOD } from '../styles.js';
import { ALONG, SLOPING } from './grimmered-wings.js';

export const FLAT = { roof: 'flat', cap: '#dcdad3', board: 0.22, noPlant: 1, stack: 0, plain: 1 };
const PAINTS = [...WHITE, ...Object.values(PAINT).flat()];
const BRICKS = [...VILLAS.grimmeredTanBrick.walls, ...VILLAS.grimmeredRedBrick.walls, ...VILLAS.grimmeredBrickRow.walls];

// Those under tiles, x and z of the middle in metres, and the point their one slope falls towards, both east and south.
const TILED = [
// table>
  [-4055, 3595, -4061, 3601], [-3875, 3104, -3876, 3112], [-3873, 3124, -3872, 3131], [-3821, 3397, -3826, 3390], [-3820, 3440, -3815, 3433], [-3943, 3514, -3949, 3511],
  [-3625, 3213, -3617, 3216], [-3707, 3320, -3707, 3311], [-3779, 3442, -3774, 3442], [-3784, 3447, -3783, 3452], [-3667, 3458, -3661, 3458], [-3759, 3465, -3754, 3467],
  [-3624, 3560, -3619, 3568], [-3565, 3189, -3570, 3190], [-3595, 3396, -3598, 3391],
// <table
];

// Three with a roof of another shape, seen in the photo: two turrets, with a window on every floor in the sides that are wide enough and their way in through the house, and a wing of two floors. How steep they are is a guess, and so are the windows.
const SHAPED = [
  [-3632, 3381, { roof: 'pyramidal', pitch: 1, tight: 1, shut: 1, sober: 2 }],
  [-3573, 3072, { roof: 'pyramidal', pitch: 1.4, tight: 1, shut: 1, sober: 2 }],
  [-3872, 3588, { roof: 'gabled', pitch: 0.5, ridge: [1, 0] }],
];
export const GABLED = { roof: 'gabled', pitch: 0.4 }; // how steep is a guess
const UNDER_SLOPES = [...[...TILED, ...SLOPING].map(([x, z, fx, fz]) => [x, z, { roof: 'skillion', pitch: 0.4, falls: [fx, -fz] }]), ...SHAPED];

export const sloped = (roof) => ({ stack: 0, sober: 1, plain: 1, lights: 0, ...roof });

/** A paint as extrude.js mutes it on the house itself, which has the colour in `fc` and not in a look. */
export const muted = (c) => { const { h, s, l } = new Color(c).getHSL({}, SRGBColorSpace); return `#${new Color().setHSL(h, Math.min(s, 0.42), Math.min(0.82, Math.max(0.3, l)), SRGBColorSpace).getHexString()}`; };
/** One look for each paint and brick, `name` and the colour, with the roof `roof`. Houses are built in a worker, which only knows looks that stand here. */
const inEveryWall = (name, roof) => Object.fromEntries([
  ...PAINTS.map((c) => [name + c, { style: WOOD, walls: [muted(c)], ...roof }]),
  ...VILLAS.grimmeredRowRed.walls.map((c) => [name + c, { style: WOOD, walls: [c], ...roof }]), // a look has it, which is not muted
  ...BRICKS.map((c) => [name + c, { style: LAMELLA, walls: [c], brick: 1, ...roof }]),
]);
const slopedName = ([x, z]) => `annexe${x},${z}`;

export const LOOKS = {
  ...inEveryWall('annexe', FLAT),
  ...inEveryWall('annexe-gabled', sloped(GABLED)),
  ...inEveryWall('annexe-flat', sloped({ roof: 'flat', noPlant: 1 })),
  ...Object.assign({}, ...UNDER_SLOPES.map((s) => inEveryWall(slopedName(s), sloped(s[2])))),
  conservatory: { style: MODERN, walls: ['#e4e3dc'], seed: 255, roof: 'flat', cap: '#eceae4', board: 0.18, noPlant: 1 },
};

const REACH = 60, NEXT = 2; // m, at most: from the first corner of a house to the middle of what is built onto it, and between their walls

/** Gives every annexe the walls of the house it stands against. Runs after grimmered.js, which paints the houses. Returns how many it found. */
export function settle(buildings, chance) {
  const annexes = buildings.filter((b) => !b.look && b.c === 'annexe'), painted = new Grid(REACH);
  for (const b of buildings) {
    const paints = VILLAS[b.look]?.walls, paint = paints ? paints[Math.floor(chance(b) * paints.length)] : b.fc, x = b.r[0][0] / 10, z = -b.r[0][1] / 10;
    if (paint && LOOKS[`annexe${paint}`]) painted.insert({ x, z, paint, r: b.r[0] }, x - REACH, z - REACH, x + REACH, z + REACH);
  }
  for (const b of annexes) {
    const [x, z] = boxMiddle(b.r[0]), under = houseAt(UNDER_SLOPES, b.r[0]);
    const { wall = WHITE[0], way } = wallBeside(b, x, z, painted);
    b.look = (under ? slopedName(under) : b.rs ? `annexe-${b.rs}` : 'annexe') + wall;
    if (b.rs === 'gabled') b.way = houseAt(ALONG, b.r[0])?.[2] ?? way;
    b.rs = under ? under[2].roof : b.rs ?? 'flat';
  }
  const glazed = buildings.filter((b) => !b.look && b.c === 'conservatory');
  for (const b of glazed) { b.look = 'conservatory'; b.rs = 'flat'; }
  return annexes.length + glazed.length;
}

/** The colour of the walls of the nearest house that has one of the paints above, and the way straight out from its wall, east and north. */
function wallBeside(annexe, x, z, painted) {
  let best = NEXT, wall, beside;
  for (const { x: hx, z: hz, paint, r } of painted.at(x, z)) {
    if (Math.hypot(hx - x, hz - z) > REACH) continue;
    for (let i = 0; i < annexe.r[0].length; i += 2) for (let v = 0; v < r.length; v += 2) {
      const w = (v + 2) % r.length, d = toSegment(annexe.r[0][i] / 10, annexe.r[0][i + 1] / 10, r[v] / 10, r[v + 1] / 10, r[w] / 10, r[w + 1] / 10);
      if (d < best) { best = d; wall = paint; beside = r; }
    }
  }
  return { wall, way: beside && wayOut(annexe.r[0], beside) };
}

/** The nearest of `houses` against which `annexe` stands, whose middle is at (x, z): for districts that have the walls of the house by its look. */
export function houseBeside(annexe, x, z, houses) {
  let best = NEXT, beside;
  for (const b of houses) {
    const r = b.r[0];
    if (Math.hypot(r[0] / 10 - x, -r[1] / 10 - z) > REACH) continue;
    for (let i = 0; i < annexe.r[0].length; i += 2) for (let v = 0; v < r.length; v += 2) {
      const w = (v + 2) % r.length, d = toSegment(annexe.r[0][i] / 10, annexe.r[0][i + 1] / 10, r[v] / 10, r[v + 1] / 10, r[w] / 10, r[w + 1] / 10);
      if (d < best) { best = d; beside = b; }
    }
  }
  return beside;
}

/** Square to the side of `ring` whose middle is nearest to the outline `house`. */
export function wayOut(ring, house) {
  let best = Infinity, way;
  for (let i = 0; i < ring.length; i += 2) {
    const k = (i + 2) % ring.length, dx = ring[k] - ring[i], dy = ring[k + 1] - ring[i + 1], x = ring[i] + dx / 2, y = ring[i + 1] + dy / 2;
    for (let v = 0; v < house.length; v += 2) {
      const w = (v + 2) % house.length, d = toSegment(x, y, house[v], house[v + 1], house[w], house[w + 1]), long = Math.hypot(dx, dy);
      if (d < best && long > 10) { best = d; way = [dy / long, -dx / long]; }
    }
  }
  return way;
}
