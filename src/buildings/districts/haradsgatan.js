// The slabs on Häradsgatan and Hökegårdsgatan and the four long blocks of yellow brick south of them, house by house after street photos of 2024 and 2025
// and the city's aerial photos. Cut into their houses by pipeline/blocks/haradsgatan.py; what is seen and what is a guess: docs/reference/haradsgatan.md.
import { LAMELLA, WOOD } from '../styles.js';
import { nameLooks, settleHouses } from './settle.js';

const EAST = [0.92, -0.39], WEST = [-0.92, 0.39], SOUTH = [-0.34, -0.94]; // the way balconies and dormers face
const RED = '#8f4538', BROWN = '#5d3f33', CLAY = '#a08370', NEW = '#d8ac8f';

const slab = (wall, more) => ({ style: LAMELLA, walls: [wall], roof: 'gabled', pitch: 0.45, steep: 1, dormers: 'gables', ...more });
/** The gable above the eaves in brown boards. On such a wall the shader spreads the windows over three metres more than it has: of the five rows four are seen. */
const tipped = (wall, more) => slab(wall, { plain: 1, tip: BROWN, hall: 5, ...more });
const boards = (wall, more) => ({ ...slab(wall), style: WOOD, ...more });
const brick = (wall, more) => slab(wall, { brick: 1, ...more });
const balcony = (colour, to, every = 3) => ({ balcony: { cols: [colour], every, to } });
const plain = { plain: 1 }; // no balconies
/** Two wide dormers of red sheet on the slope to the west. */
const boxes = { boxes: { col: RED, sill: 0.7, at: [0.3, 0.7], wide: 3, to: WEST } };

const redDormers = slab('#d3d1c8', { ...plain, boxes: { col: RED, sill: 0.6, at: [0.17, 0.5, 0.83] } });
const cream = slab('#dcd6c3', plain), creamGlass = slab('#dcd6c3', { glazed: 1, ...balcony('#c9cdcc', WEST) });
const tan = tipped('#b8a28c', boxes), greyGreen = tipped('#97a197');
const grey = boards('#a6a9a8', balcony('#999b9a', EAST)), white = boards('#dcdcd6', plain);
const yellow = boards('#cdb468', balcony('#cdb980', WEST)), paleYellow = slab('#d8c68c', plain), lemon = slab('#d3bd78', plain);
const paleBrick = brick('#bfa97e', balcony('#c4bfc4', [0.82, -0.57])), golden = brick('#bb9a58', plain);
const south = (rail, to = SOUTH) => brick('#b99c62', balcony(rail, to));

// Middle of each house (x east, z south, metres), its look and the colour of its roof; the heights are in the data.
const { LOOKS, named } = nameLooks('haradsgatan', [
  // North of Häradsgatan
  [1599, 3323, paleBrick, 0, 0, '#a38e78'], [1576, 3352, paleBrick, 0, 0, '#a3907c'], [1554, 3380, paleBrick, 0, 0, '#a28f7a'],
  [1369, 3344, golden, 0, 0, '#92877e'], [1396, 3369, golden, 0, 0, '#8a7c72'], [1416, 3386, golden, 0, 0, '#8a7c72'],
  // Between the two streets, from the west, each slab from its north end
  [1340, 3386, redDormers, 0, 0, '#b1a08d'], [1331, 3410, redDormers, 0, 0, '#b1a08d'], [1321, 3435, redDormers, 0, 0, '#b1a08d'],
  [1369, 3404, cream, 0, 0, '#9b806d'], [1359, 3427, cream, 0, 0, '#a0826f'], [1349, 3450, cream, 0, 0, '#997e6b'],
  [1397, 3421, creamGlass, 0, 0, '#9a8371'], [1388, 3441, creamGlass, 0, 0, '#9d8270'], [1379, 3461, creamGlass, 0, 0, '#957f6c'],
  [1424, 3438, tan, 0, 0, '#998070'], [1413, 3464, tan, 0, 0, CLAY],
  [1451, 3455, greyGreen, 0, 0, '#8c806f'], [1442, 3478, greyGreen, 0, 0, '#987f6b'],
  [1470, 3415, yellow, 0, 0, '#ba876c'], [1471, 3483, slab('#b98566', { ...boxes, ...balcony('#8c2f2b', EAST) }), 0, 0, '#a68772'],
  [1501, 3413, white, 0, 0, '#b5967e'], [1494, 3431, white, 0, 0, '#bd9b80'],
  [1497, 3496, slab('#c69f88', { ...boxes, ...balcony('#8c2f2b', EAST) }), 0, 0, '#b6937a'],
  [1530, 3418, grey, 0, 0, '#9b8471'], [1519, 3443, grey, 0, 0, '#9c8776'], [1531, 3511, tipped('#c9b590', boxes), 0, 0, '#ba957f'],
  [1567, 3426, yellow, 0, 0, '#d6ae91'], [1560, 3444, white, 0, 0, '#a48371'], [1552, 3462, white, 0, 0, '#a28270'],
  [1557, 3522, tipped('#c9ae84', boxes), 0, 0, '#be9e88'],
  [1593, 3439, paleYellow, 0, 0, '#bb9981'], [1582, 3466, paleYellow, 0, 0, '#cda58c'], [1620, 3451, lemon, 0, 0, '#aa8b78'], [1608, 3477, lemon, 0, 0, NEW],
  [1640, 3472, white, 0, 0, '#c09b83'], [1631, 3494, white, 0, 0, '#c6a28b'],
  [1585, 3531, white, 0, 0, '#968a7c'], [1612, 3540, white, 0, 0, '#a09485'], [1638, 3548, white, 0, 0, '#a18976'],
  // The long blocks south of them
  [1505, 3565, south('#8f3a33'), 0, 0, CLAY], [1528, 3562, south('#8f3a33'), 0, 0, CLAY], [1557, 3570, south('#d8d5cc'), 0, 0, CLAY], [1587, 3579, south('#8f3a33'), 0, 0, CLAY],
  [1562, 3607, south('#a8322b'), 0, 0, CLAY],
  [1628, 3584, south('#b5705f', [0, -1]), 0, 0, '#b08c79'], [1653, 3582, south('#b5705f', [0, -1]), 0, 0, '#b08c79'], [1677, 3598, brick('#b99c62', plain), 0, 0, '#b08c79'],
  [1625, 3625, south('#5f8a55', [-0.18, -0.98]), 0, 0, NEW], [1663, 3635, south('#5f8a55', [-0.18, -0.98]), 0, 0, NEW],
]);

export { LOOKS };
export const settle = (buildings) => settleHouses(buildings, named, LOOKS);
