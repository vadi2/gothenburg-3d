// The works by Gropegårdsgatan in Lundby, on the outlines of the city's survey (pipeline/blocks/lundby_works.py). Roofs and what stands on them: read off the city's aerial photo of 2025.
// Nobody has seen the walls: their colours are a guess, and so are the heights of what stands on the roofs. docs/reference/lundby-works.md
import { INDUSTRY, MODERN } from '../styles.js';
import { on } from './eriksberg-roofs.js';
import { keepDecks, settleHouses } from './settle.js';

const FELT = '#4a535b', BRICK = '#8a5648', SHEET = '#a4aaab';
const works = (deck, walls, more) => ({ style: INDUSTRY, walls: [walls], roof: 'flat', cap: '#7d868c', deck: [deck], noPlant: 1, ...more });
const EAST = [1, 0], SOUTH = [0, -1];

// The long hall: 38 lights side by side on either half, glass towards the west and sheet towards the east, and a strip a step higher between the halves.
const hall = on([-3312.3, -944.1], [0.879, -0.477]);
const lights = (v0, v1) => {
  const [ax, az, bx, bz, cx, cz, dx, dz] = hall('', 8.8, 237.2, v0, v1).at;
  return { at: [ax, az, dx, dz, cx, cz, bx, bz], skin: ['deepGlass', 'dark'], walls: 0.75, rise: 1.1, ridge: 0.65, rows: 38, fill: 0.57 };
};
const HALL_ROOF = [lights(7.5, 27.5), lights(34, 54.5), hall('dark', -0.5, 241, 27.5, 34, 1.9)];

// The office east of the yard and what lies between it and the hall beside it: long low lights in brown and white sheet, plant on a white base.
const yard = on([-3102.6, -913.9], [0.869, -0.494]);
const OFFICE_ROOF = [yard('landalaBrown', 46.5, 49.8, 32, 50, 2.6), yard('white', 47, 49.8, 14.5, 32, 2.6), yard('landalaBrown', 56, 59.8, 25, 50, 2.6), yard('zinc', 56, 59.3, 15, 25, 2.4), yard('white', 50.5, 55, 8, 14, 1.7)];
const BETWEEN_ROOF = [yard('landalaBrown', 30.8, 34, 36, 54, 2), yard('zinc', 36.8, 39, 36, 54, 2), yard('landalaBrown', 31.3, 34, 8, 28, 2), yard('zinc', 37.2, 39.3, 8, 28, 2), yard('slate', 29, 40, 28.5, 34.5, 3)];
const VENTS = [7.5, 16, 24.5, 32].map((v) => yard('white', 9.6, 11.2, v - 1, v + 1, 1.5));

// By Gropegårdsgatan: rooms for plant across the ridge and chillers beside them.
const long = on([-2651.3, -844.9], SOUTH);
const LONG_HALL_ROOF = [long('zinc', 27.5, 34, 5, 19.5, 3.2), long('slate', 25.5, 28.5, 8, 11, 2.4), long('steel', 29, 34, 1, 4, 2.2)];
// By the rock: a strip a step higher along the middle, and fans.
const rock = on([-2668, -894.3], [0.753, -0.658]);
const ROCK_ROOF = [rock('rose', -0.8, 24.8, 12.8, 18.5, 1.9), ...[15.2, 20, 24.8].map((u) => rock('steel', u - 1.7, u + 1.7, 20, 24.5, 2)), ...[[29, 14.8], [32, 14.8], [31.5, 19.5], [33, 21.5]].map(([u, v]) => rock('white', u - 0.6, u + 0.6, v - 0.6, v + 0.6, 1.5))];
// The low storey under sedum, and on it a dark storey, highest in the middle of its northern half. Two heads of stairs in the west.
const low = on([-2737.8, -773.5], EAST);
export const SEDUM_ROOF = [low('dark', 5.5, 41.5, 8.5, 16.5, 2.2), low('dark', 5.5, 41.5, 16.5, 67.4, 4.4), low('zinc', 14, 33.5, 35, 67.4, 5.2), low('zinc', 0.2, 5.5, 52, 58.5, 3.7), low('zinc', 1, 5.5, 33, 38, 3.7), low('slate', 41.5, 49.4, 40.3, 41.6, 1.2)];

// The process plant: sheds with low ridges side by side, white ducts between them, tanks and a tall white housing in the west.
const plant = on([-2830.6, -723.2], EAST);
const ridge = (v0, v1, u0 = 19, u1 = 50) => ({ ...plant('slate', u0, u1, v0, v1, 0.9), rise: 1.6 });
const PLANT_ROOF = [
  ridge(13.5, 19, 21, 54), ridge(23, 28, 21, 54), ridge(35.5, 41), ridge(44, 50),
  plant('white', 54.4, 55.6, 31, 56, 2.4), plant('white', 40.4, 41.6, 21, 40, 2.4), plant('white', 16, 41.6, 20.6, 21.8, 2.4), plant('white', 41.6, 54.4, 31.2, 32.4, 2.4), plant('white', 14, 15, 21.8, 44, 3.2),
  plant('cream', 17, 31, 4.8, 6, 2), plant('cream', 11, 12.2, 2.5, 9, 2), plant('cream', 17, 18.6, 6, 14.5, 2), plant('white', 0.5, 15, 17.5, 18.7, 1.5),
  plant('landalaBrown', 3.5, 10, 27, 32.6, 4.5), plant('landalaBrown', 8, 13.5, 33.5, 40, 3), plant('sheet', 2, 5.5, 19.5, 24.5, 4), plant('zinc', 26, 38, 32, 35, 3), plant('white', 42, 44.6, 34.5, 37, 2.6),
];
const PLANT_NORTH = [[-2815, -791], [-2809, -781]].map(([x, z]) => on([x, z], EAST)('steel', 0, 3, 0, 3, 2.4));

// The transformer station: a frame of brown sheet with narrow lights across it, a step above the two roofs inside it.
const frame = on([-2688.3, -556.3], [0.965, 0.261]);
const across = (u0, u1, v0, v1, rows) => [frame('landalaBrown', u0, u1, v0, v1, 1.6), { ...frame('soot', u0 + 0.4, u1 - 0.4, v0, v1, 1.66), rows, fill: 0.12 }];
const FRAME_ROOF = [...across(-0.8, 7.8, -6.8, 35.2, 16), ...across(35.8, 41.6, -6.8, 35.2, 16), frame('landalaBrown', 7.8, 35.8, -6.8, 1, 1.6), frame('landalaBrown', 7.8, 35.8, 31, 35.2, 1.6)];

// The white hall by the car park and what stands against it: a duct on the hall, a pyramid of pale green sheet, two fans on the box for plant, and the planted roof of the low house.
const duct = on([-2594.2, -613.9], [0.965, 0.261]);
const PYRAMID = [{ at: [-2590.9, -606.1, -2594.7, -621.2, -2607.1, -618.1, -2603.3, -603.2], skin: 'verdigris', walls: 0.8, rise: 3, hip: 0.5 }];
const BEDDED = [{ at: [-2609.2, -584.5, -2601, -586.6, -2610.3, -623.9, -2618.6, -621.7], skin: 'moss', walls: 0.9 }];

export const LOOKS = {
  lundbyHall: works(FELT, BRICK, { works: HALL_ROOF }),
  lundbyOffice: works('#5f7078', BRICK, { style: MODERN, brick: 1, works: OFFICE_ROOF }), lundbyBetween: works('#5f7078', SHEET, { works: BETWEEN_ROOF }),
  lundbyRepairs: works('#6c7985', SHEET, { cap: '#a85a5c', works: VENTS }), lundbyRepairsHigh: works('#6c7985', SHEET, { cap: '#a85a5c' }),
  lundbyLong: works('#505a61', SHEET, { works: LONG_HALL_ROOF }),
  lundbyRock: works('#665654', BRICK, { brick: 1, cap: '#a85a5c', works: ROCK_ROOF }), lundbyRockWing: works('#4c5862', BRICK, { brick: 1, cap: '#77554c' }),
  lundbyShed: works('#6f787e', SHEET),
  lundbyOrange: { style: INDUSTRY, walls: [BRICK], brick: 1, roof: 'gabled', pitch: 0.25, felt: '#cf7f58', tiles: 1, noPlant: 1, cells: [
    { at: [[-2760.2, -727.8], [-2760.2, -740.6], [-2754.4, -740.6], [-2754.4, -727.8]], rows: 1, cols: 1, fill: [1, 1], col: '#74828f' },
    { at: [[-2759.4, -755.5], [-2759.4, -765.2], [-2757, -765.2], [-2757, -755.5]], rows: 1, cols: 3, fill: [1, 0.9], col: '#59636b' },
  ] },
  lundbyPlant: works(FELT, SHEET, { works: PLANT_ROOF }), lundbyPlantNorth: works(FELT, SHEET, { works: PLANT_NORTH }),
  lundbyFrame: works('#6a5c50', '#6b5a50', { works: FRAME_ROOF }),
  lundbyWhite: works('#d9dbd8', '#c9cdcc', { cap: '#e4e5e2', works: [duct('white', 0, 12, -1.2, 1.2, 2.4)] }), lundbyPyramid: works('#86aa9b', '#a3b1b0', { style: MODERN, works: PYRAMID }),
  lundbyBox: works('#596066', '#a3b1b0'), lundbyBedded: works('#a9a48f', '#b9bab2', { style: MODERN, cap: '#dcdcd4', works: BEDDED }), lundbyLink: works('#dfe0dc', '#c9cdcc'),
  lundbyClay: { style: INDUSTRY, walls: [BRICK], brick: 1, roof: 'gabled', pitch: 0.2, sheet: '#c9773f', noPlant: 1 },
  lundbyGate: works('#c3c4c0', '#d8d9d5', { style: MODERN, cap: '#dfe0dc' }), lundbyStreet: works('#8f9693', '#9aa3a8', { style: MODERN, cap: '#aab1b1' }),
};

/** Middle of the box round each, x east and z south in metres. */
const HOUSES = [
  [-3192.3, -912.2, 'lundbyHall'], [-3042.2, -912.1, 'lundbyOffice'], [-3058, -921.4, 'lundbyBetween'], [-3080.8, -926.2, 'lundbyRepairs'], [-3067, -950.7, 'lundbyRepairsHigh'],
  [-2639.2, -811.7, 'lundbyLong'], [-2645.1, -895.3, 'lundbyRock'], [-2663.6, -908.9, 'lundbyRockWing'], [-2616.7, -874.4, 'lundbyShed'],
  [-2753.6, -759, 'lundbyOrange'], [-2801.8, -751.2, 'lundbyPlant'], [-2810.4, -788.4, 'lundbyPlantNorth'], [-2672.3, -575.6, 'lundbyFrame'],
  [-2583, -612.6, 'lundbyWhite'], [-2599.1, -655.4, 'lundbyClay'], [-2599, -612.2, 'lundbyPyramid'], [-2597.7, -622.8, 'lundbyBox'], [-2598.7, -631.6, 'lundbyBox'], [-2609.8, -604.2, 'lundbyBedded'],
  [-2599, -601.8, 'lundbyLink'], [-2604.5, -621.3, 'lundbyLink'],
  [-2719.3, -1072.8, 'lundbyGate'], [-2686, -1044, 'lundbyStreet'],
];

export function settle(buildings) {
  const found = settleHouses(buildings, HOUSES, LOOKS);
  keepDecks(buildings, LOOKS);
  return found;
}
