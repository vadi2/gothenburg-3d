// The slabs on Krokslätts Parkgata and Hökegårdsgatan and the four long blocks of yellow brick south of them, house by house after street photos of 2024 and 2025
// and the city's aerial photos. Cut into their houses by pipeline/blocks/hokegardsgatan.py; what is seen and what is a guess: docs/reference/hokegardsgatan.md.
import { LAMELLA, WOOD } from '../styles.js';
import { nameLooks, settleHouses } from './settle.js';
import { stacksAt } from './hokegardsgatan-stacks.js';

const EAST = [0.92, -0.39], WEST = [-0.92, 0.39], SOUTH = [-0.34, -0.94]; // the way balconies and dormers face
const RED = '#8f4538', BROWN = '#5d3f33', CLAY = '#a08370', NEW = '#d8ac8f';

const slab = (wall, more) => ({ style: LAMELLA, walls: [wall], roof: 'gabled', pitch: 0.45, steep: 1, dormers: 'gables', ...more });
/** The gable above the eaves in brown boards. On such a wall the shader spreads the windows over three metres more than it has: of the five rows four are seen. */
const tipped = (wall, more) => slab(wall, { plain: 1, tip: BROWN, hall: 5, ...more });
const boards = (wall, more) => slab(wall, { style: WOOD, ...more });
const brick = (wall, more) => slab(wall, { brick: 1, ...more });
const balcony = (colour, to) => ({ balcony: { cols: [colour], every: 3, to } });
const plain = { plain: 1 }; // no balconies
/** Wide dormers of red sheet on the slope to the west, two on a whole slab. */
const boxes = (...at) => ({ boxes: { col: RED, sill: 0.7, at, wide: 3, to: WEST } }), two = boxes(0.3, 0.7);
const redRails = (wall) => slab(wall, { ...two, ...balcony('#8c2f2b', EAST) });
/** A house between two others: no windows in its gables. */
const middle = (look) => ({ ...look, dormers: undefined });

/** Entrances on the side where the ground is lowest: every floor counts from there, and the foot of the wall uphill lies in the slope. */
const downhill = (look) => ({ ...look, street: 1 });

const redDormers = slab('#d3d1c8', { ...plain, boxes: { col: RED, sill: 0.6, at: [0.17, 0.5, 0.83] } });
const cream = slab('#dcd6c3', plain), creamGlass = slab('#dcd6c3', { glazed: 1, ...balcony('#c9cdcc', WEST) });
const tan = tipped('#b8a28c', boxes(0.5)), greyGreen = slab('#97a197', plain);
const grey = boards('#a6a9a8', balcony('#999b9a', EAST)), white = boards('#dcdcd6', plain);
const yellow = boards('#cdb468', balcony('#cdb980', WEST)), paleYellow = slab('#d8c68c', plain), lemon = slab('#d3bd78', plain);
const paleBrick = brick('#bfa97e', balcony('#c4bfc4', [0.82, -0.57])), golden = brick('#bb9a58', plain);
const south = (rail, to = SOUTH) => brick('#b99c62', balcony(rail, to));

// Middle of each house (x east, z south, metres), its look and the colour of its roof; the heights are in the data. The fourth number: the height
// from the lowest ground to the eaves, in decimetres, where the entrances are there (`downhill`); the roof is as high as with the height in the data.
// The fifth: the floors on that side, where the height alone would give one less.
const { LOOKS, named } = nameLooks('hokegardsgatan', [
  // On the slope north of Krokslätts Parkgata
  [1599, 3323, paleBrick, '#a38e78'], [1576, 3352, middle(paleBrick), '#a3907c'], [1554, 3380, paleBrick, '#a28f7a'],
  [1369, 3344, golden, '#92877e'], [1396, 3369, middle(golden), '#8a7c72'], [1416, 3386, golden, '#8a7c72'],
  // On both sides of it, from the west, each slab from its north end
  [1340, 3386, redDormers, '#b1a08d'], [1331, 3410, middle(redDormers), '#b1a08d'], [1321, 3435, redDormers, '#b1a08d'],
  [1369, 3404, cream, '#9b806d'], [1359, 3427, middle(cream), '#a0826f'], [1349, 3450, cream, '#997e6b'],
  [1397, 3421, creamGlass, '#9a8371'], [1388, 3441, middle(creamGlass), '#9d8270'], [1379, 3461, creamGlass, '#957f6c'],
  [1424, 3438, tan, '#998070'], [1413, 3464, tan, CLAY],
  [1451, 3455, greyGreen, '#8c806f'], [1442, 3478, greyGreen, '#987f6b'],
  [1470, 3415, yellow, '#ba876c'], [1471, 3483, redRails('#b98566'), '#a68772'],
  [1501, 3413, white, '#b5967e'], [1494, 3431, white, '#bd9b80'],
  [1497, 3496, redRails('#c69f88'), '#b6937a'],
  [1530, 3418, grey, '#9b8471'], [1519, 3443, grey, '#9c8776'], [1531, 3511, tipped('#c9b590', two), '#ba957f'],
  [1567, 3426, downhill(yellow), '#d6ae91', 112, 4], [1560, 3444, downhill(middle(white)), '#a48371', 111, 4], [1552, 3462, downhill(white), '#a28270', 103],
  [1557, 3522, tipped('#c9ae84', two), '#be9e88'],
  [1593, 3439, paleYellow, '#bb9981'], [1582, 3466, paleYellow, '#cda58c'], [1620, 3451, lemon, '#aa8b78'], [1608, 3477, lemon, NEW],
  [1640, 3472, white, '#c09b83'], [1631, 3494, white, '#c6a28b'],
  [1585, 3531, white, '#968a7c'], [1612, 3540, white, '#a09485'], [1638, 3548, white, '#a18976'],
  // The long blocks south of them
  [1505, 3565, downhill(south('#8f3a33')), CLAY, 120], [1528, 3562, downhill(middle(south('#8f3a33'))), CLAY, 120], [1557, 3570, downhill(middle(south('#d8d5cc'))), CLAY, 120],
  [1587, 3579, downhill(south('#8f3a33')), CLAY, 119],
  [1562, 3607, south('#a8322b'), CLAY],
  [1628, 3584, downhill(south('#b5705f', [0, -1])), '#b08c79', 113, 4], [1653, 3582, downhill(middle(south('#b5705f', [0, -1]))), '#b08c79', 112, 4], [1677, 3598, downhill(brick('#b99c62', plain)), '#b08c79', 113, 4],
  [1625, 3625, south('#5f8a55', [-0.18, -0.98]), NEW], [1663, 3635, south('#5f8a55', [-0.18, -0.98]), NEW],
].map(([x, z, look, roof, h = 0, floors]) => [x, z, { ...look, ...stacksAt(x, z) }, h, 1, roof, floors]));

export { LOOKS };
export function settle(buildings) {
  const found = settleHouses(buildings, named, LOOKS);
  // The new heights stand for measured eaves, as those in the data do: else the roof would come down by a part of its own height (isMeasured in classify.js).
  for (const b of buildings) if (b.look?.startsWith('hokegardsgatan') && LOOKS[b.look].street) b.e = b.h;
  return found;
}
