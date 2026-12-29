// The square Friskväderstorget and the school north of it, Sjumilaskolan of 1964, in Norra Biskopsgården (T59): looks for biskopsgarden.js. The walls are drawn by friskvader-art.js.
// The school is cut into its parts by pipeline/blocks/sjumilaskolan.py. What was read off which photo, and what is a guess: docs/reference/biskopsgarden-photos.md.
import { LAMELLA } from '../styles.js';

const EAST = [1, 0], WEST = [-1, 0], SOUTH = [0, -1], NORTH = [0, 1];
const FLOOR = 2.79; // m, between the rows of windows on both slabs
const up = (from, n) => Array.from({ length: n }, (_, i) => Math.round((from + i * FLOOR) * 100) / 100);
const stairs = (from, n) => Array.from({ length: n }, (_, i) => from + i * 22);

// The long slab: seven rows of windows in red-brown frames over the shops, the ground 5 m lower behind it.
const PANEL = '#d3d5cf', RED = '#ad7c6e', GROOVE = '#8a5d52', CONCRETE = '#a2a29b';
const red = { fill: RED, rib: GROOVE, sash: '#b58677' }, seven = up(5.1, 7), LONG_STAIRS = stairs(14.2, 7);
const long = { kind: 'bands', wall: PANEL, group: [3, 0.98, 0.62], ...red, joints: '#b4b6b0', pipes: 22 };
export const FRISK_LONG = {
  blind: 1, gable: PANEL, plain: 1, raised: 1.1, // the shops stand level with the square, which lies higher than the middle of the ground round the house
  art: [
    { ...long, to: WEST, rows: seven, skip: LONG_STAIRS.map((m) => [m - 5.1, m + 2.6]) },
    { kind: 'staircases', to: WEST, at: LONG_STAIRS, y0: 3.5, rows: seven, wall: PANEL, ...red },
    { kind: 'shoprow', to: WEST, at: LONG_STAIRS, roof: '#4a4f52' },
    { ...long, to: EAST, rows: [[2.1, 0.6], ...seven], foot: [CONCRETE, 3.2] },
    { kind: 'gablestrip', to: SOUTH, min: 10, col: '#c3c6c1', wall: PANEL, strip: [[5.3, 8.1, 3], [8.4, 10, 2]], rows: seven, y0: 3.3, ...red, cells: [[0.15, 5.05, 3.9, 23.8], [10.3, 13.45, 3.9, 23.8]] },
    { kind: 'shoprow', to: SOUTH, min: 10 },
    { kind: 'gablestrip', to: NORTH, min: 10, col: '#b9beb9', wall: PANEL, strip: [[5, 7.8, 3], [8.3, 9.9, 2]], rows: seven, foot: [CONCRETE, 3], ...red },
  ],
};

// The short slab: nine rows counted from the eaves, white windows between pale blue boards, dark blue where the ground falls away under them.
const PALE = '#dadeda', BLUE = '#4f7194', BOARDS = '#8fa2ba';
const blue = { fill: BOARDS, rib: '#7a8da6', sash: '#e6e8e6' }, below = up(2.2, 9), nine = below.map((y) => -y), SHORT_STAIRS = stairs(13.5, 3);
const short = { kind: 'bands', wall: PALE, group: [2, 0.88, 1.5], ...blue, rows: below, under: 1, foot: [BLUE, 0.9], joints: '#bfc4c1', pipes: 23.5 };
const shortEnd = { kind: 'gablestrip', min: 10, col: '#c9cdc6', wall: PALE, strip: [[5.6, 7.3, 2], [8.9, 10.6, 2]], rows: nine, foot: [BLUE, 0.9], ...blue };
export const FRISK_SHORT = {
  blind: 1, plain: 1, gable: PALE,
  art: [
    { ...short, to: WEST, skip: SHORT_STAIRS.map((m) => [m - 5.1, m + 2.6]) }, { kind: 'staircases', to: WEST, at: SHORT_STAIRS, door: 1, rows: nine, wall: PALE, ...blue },
    { ...short, to: EAST }, { ...shortEnd, to: SOUTH }, { ...shortEnd, to: NORTH, corner: [BLUE, 11, 3.6] },
  ],
};

/** The shop, one floor of brick; its way in, in the north-east, is a guess. */
const market = { kind: 'market', col: '#ae7e66' };
export const FRISK_MARKET = {
  style: LAMELLA, walls: ['#ae7e66'], brick: 1, plain: 1, blind: 1, gable: '#ae7e66', roof: 'hipped', sheet: '#757b7d', pitch: 0.16, steep: 1, stack: 0, lights: 0,
  art: [{ ...market, to: EAST, doors: [44.5, 49.5] }, ...[WEST, SOUTH, NORTH].map((to) => ({ ...market, to }))],
};

// The school: ochre plaster, level rows of windows, roofs of felt that are vaulted on the larger parts. Rows count from the eaves.
const OCHRE = '#d2bd8a', FELT = '#666b6f', RENDER = '#e2e2dc', LID = '#b9ad8c';
const windows = (to, rows, more) => ({ kind: 'bands', to, wall: OCHRE, under: 1, rows, h: 1.4, group: [3, 0.92, 1.05], sash: '#e4e2da', ...more });
const school = (art, more) => ({ style: LAMELLA, walls: [OCHRE], blind: 1, gable: OCHRE, plain: 1, sober: 1, stack: 0, lights: 0, noPlant: 1, roof: 'flat', felt: FELT, cap: '#8a8c88', art, ...more });
/** Under a vault that rises `pitch` times half its width; `ridge`: the way it runs, [east, north], if not along the longer side. */
const vault = (pitch, ridge, sheet = FELT) => ({ roof: 'round', pitch, steep: 1, sheet, eaves: 0.3, ridge, ...(sheet === FELT && { pasted: 1 }) });
const ALONG = [0.15, 0.99], ACROSS = [0.99, -0.15];
const gym = (art, more) => school(art, { walls: [RENDER], gable: RENDER, ...more });
const high = (to, doors) => windows(to, [[0.95, 1.2]], { doors, wall: RENDER, group: [4, 1, 0.5] });

/** [x, z, look] of every part. */
export const SCHOOL = [
  [-4442.3, -2119.3, school([ // the long wing east of the school street, two floors there and three behind
    windows(WEST, [1.3, 4.45], { skip: [[75.5, 87.8, 0]] }), { kind: 'cigars', to: WEST, at: [4.2, 28.6, 53.2], wall: OCHRE }, windows(EAST, [1.3, 4.45, 7.5]), windows(NORTH, [1.3, 4.45], { group: [2, 0.92, 2.6], a: 1.5, b: 1.5 }),
  ], vault(0.15))],
  [-4450.2, -2065.9, school([windows(SOUTH, [2, 5.2, 8.2], { group: [3, 0.92, 2.2], a: 2, b: 2 }), windows(EAST, [2, 5.2, 8.2], { group: [2, 0.92, 1.4] })], vault(0.15, ALONG))], // its southern end is higher
  [-4461.2, -2090.6, school([windows(SOUTH, [1.35], { group: [2, 0.8, 0.7] }), windows(NORTH, [1.35], { group: [2, 0.8, 0.7] }), { kind: 'underside', to: NORTH, hex: LID, deep: 7.4 }], { ...vault(0.3, ACROSS, '#a9c6b6'), hangs: 1 })], // the bridge between them, under copper
  // The long wing west of the street, in three pieces under one vault: north, over the arcade, south
  [-4470.3, -2096.5, school([windows(EAST, [1.3], { min: 8 }), windows(EAST, [], { max: 8 }), windows(NORTH, [1.3], { a: 1.5, b: 1.5 }), windows(SOUTH, [])], vault(0.16, ALONG))],
  [-4471.5, -2078.9, school([windows(EAST, [1.45]), { kind: 'underside', to: EAST, hex: LID, deep: 9.2 }], { ...vault(0.16, ALONG), hangs: 1 })],
  [-4474.9, -2078.9, school([{ kind: 'bands', to: EAST, wall: '#d9cc9c', rows: [[0.62, 1.2]], group: [3, 1.02, 1.6], sash: '#e4e2da', joints: '#b8aa7c', every: 0.32 }, { kind: 'patch', to: EAST, at: [[4.3, 5.4, -1.3, 0.95, '#84524d', 0.07], [13.2, 15.4, -1.3, 0.95, '#84524d', 0.07]] }, { kind: 'pillars', to: EAST, hex: '#b9685c', out: 2.05, step: 4.4, top: 1.7 }])],
  [-4477.8, -2045.7, school([windows(EAST, [1.3, 4.4]), windows(SOUTH, [1.3], { a: 1, b: 1 }), windows(NORTH, [])], vault(0.16, ALONG))],
  // What stands on the higher ground west of it: a flat part with skylights, the canteen that was the hall, lower parts before and behind it
  [-4487.6, -2087.3, school([windows(WEST, [1.25], { group: [4, 0.95, 0.5], doors: [5] }), windows(NORTH, [1.25]), windows(SOUTH, [1.25], { b: 11 })])],
  [-4485.0, -2069.6, school([windows(WEST, [1.3], { group: [4, 0.95, 0.5] })], vault(0.18, ALONG))],
  [-4488.8, -2053.5, school([windows(WEST, [[1.7, 2.1]], { group: [4, 1, 0.5], doors: [4] }), windows(SOUTH, [[1.7, 1.2]], { b: 9 })], vault(0.2, ALONG))],
  [-4488, -2034.8, school([windows(WEST, [1.25], { doors: [8] }), windows(SOUTH, [1.25], { b: 1 })])],
  // The northern house: a wide vault and a narrow one side by side
  [-4470.5, -2156.9, school([windows(WEST, [1.35], { group: [4, 0.95, 0.5] }), windows(NORTH, [1.35]), windows(SOUTH, [1.35], { doors: [5.5] }), windows(EAST, [])], vault(0.17, ALONG))],
  [-4460.2, -2158.6, school([windows(EAST, [1.3, 4.3], { doors: [8, 36] }), windows(SOUTH, [1.3]), windows(NORTH, [1.3])], vault(0.16, ALONG))],
  // The sports halls below: the flat one of 2010, a low part, two vaulted ones of 1964 with a painting on their gables, what joins them
  [-4406.4, -2110.6, gym([high(EAST), high(WEST, [14]), high(NORTH)], { felt: '#57626b' })],
  [-4419.4, -2084, gym([windows(WEST, [1.2], { wall: RENDER, doors: [4] }), windows(SOUTH, [1.2], { wall: RENDER })], { felt: '#5b666f' })],
  [-4409, -2078.8, gym([high(WEST), high(EAST), { kind: 'mural', to: SOUTH, y0: 1, rise: 1.65, doors: [3.45, 7.65] }], vault(0.28, ALONG))],
  [-4394.9, -2076.2, gym([high(EAST), high(WEST), { kind: 'mural', to: SOUTH, y0: 2.1, rise: 1.65, doors: [3.45], turn: 1 }], vault(0.28, ALONG))],
  [-4399.6, -2081.5, gym([windows(SOUTH, [1.2], { wall: RENDER, min: 2 }), windows(EAST, [1.2], { wall: RENDER })], { felt: '#5b666f' })],
];
