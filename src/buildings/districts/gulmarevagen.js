// Slätta Damm on Hisingen: the homes on Gulmårevägen, Tomatvägen, Rödlöksvägen and the north of Solslättsvägen. Low houses with a ridge along the street or one slope, square
// houses of two floors, and flat garages between them; white edges round every roof. Read off the aerial photo and the building survey, docs/reference/slatta-damm.md.
// Assumed, since no photo from the street was found: walls, windows and doors.
import { LAMELLA, PLAIN } from '../styles.js';
import { nameLooks, settleHouses } from './settle.js';

const FRAME = '#ecebe5', DOOR = '#6b4d3a', PANEL = '#7a6552', BRICK = '#cdc0a6';
const SOUTH = [0, -1], NORTH = [0, 1], EAST = [1, 0], WEST = [-1, 0];
const steel = { sheet: '#5f6c74' };
const shared = { style: LAMELLA, seed: 6, blind: 1, plain: 1, lights: 0, sober: 1, stack: 0, eaves: 0.3, soffit: FRAME, cap: FRAME, walls: [BRICK], brick: 1 };
const window = (u, w, panes, from, to) => ({ win: panes, u, w, y: [from, to] });
/** The front to the street in `front`, that to the garden opposite it, windows in both sides. */
const fronts = (front, unit, street, garden, side) => ({ unit, white: FRAME, alike: 1, fronts: [
  { to: front, parts: street }, { to: front.map((v) => -v), parts: garden }, { to: [front[1], front[0]], parts: side }, { to: [-front[1], -front[0]], parts: side },
] });

// The outline steps in at the garden, so these fronts are laid out in short pieces: every one has the first window, only the first one the door.
const CELL = 3.8, SIDE = [{ ...window(1.2, 1.2, 1, 1.1, 2.2), once: 1 }];
const STREET = [window(0.35, 1.6, 2, 0.95, 2.2), { door: DOOR, u: 2.5, w: 0.95, over: 1, once: 1 }], GARDEN = [window(0.6, 2.4, 3, 0.5, 2.25)];
// One floor, 11 m by 11 or 12.
const lowHome = (front) => ({ ...shared, roof: 'gabled', pitch: 0.3, ridge: EAST, tip: FRAME, terrace: fronts(front, CELL, STREET, GARDEN, SIDE) });
// One slope of sheet that rises from the street in the south to the garden, 10.3 m wide; behind it a narrower part along one side.
const slope = { ...shared, roof: 'skillion', pitch: 0.105, ridge: EAST, ...steel, terrace: fronts(SOUTH, CELL, STREET, GARDEN, SIDE) };
// Two floors, 9 m along the street and 10 deep, the ridge along the street.
const highHome = (front, more) => ({ ...shared, roof: 'gabled', pitch: 0.2, ridge: [Math.abs(front[1]), Math.abs(front[0])], tip: FRAME, ...more, terrace: fronts(front, 8.6,
  [{ door: DOOR, u: 1, w: 0.95, over: 1 }, window(3, 1, 1, 1.2, 2.2), window(5.4, 2.2, 2, 0.9, 2.2),
    { board: PANEL, raised: 1, u: 0.6, w: 7.4, y: [3.5, 5.1] }, window(0.9, 1.9, 2, 3.7, 4.9), window(3.6, 1.2, 1, 3.7, 4.9), window(5.6, 1.9, 2, 3.7, 4.9)],
  [window(0.8, 3, 3, 0.4, 2.25), window(5.2, 2, 2, 0.9, 2.2), { board: PANEL, raised: 1, u: 0.6, w: 7.4, y: [3.5, 5.1] }, window(0.9, 1.9, 2, 3.7, 4.9), window(5.2, 1.9, 2, 3.7, 4.9)],
  [window(3.6, 1, 1, 3.8, 4.8)]) });
const pair = { ...highHome(NORTH), terrace: { ...highHome(NORTH).terrace, alike: 0, unit: 8.1 } }; // two homes under one roof
const flat = { style: PLAIN, plain: 1, walls: ['#bfb7a4'], roof: 'flat', noPlant: 1 }, garage = (front) => ({ ...flat, gates: front });

// The middle of each house, x east and z south in metres.
const HOUSES = [
  ...[[-1501, -2537], [-1488, -2536], [-1475, -2535], [-1448, -2539]].map((p) => [...p, lowHome(SOUTH)]),
  ...[[-1505, -2512], [-1491, -2511], [-1478, -2510], [-1440, -2516], [-1426, -2519], [-1414, -2521]].map((p) => [...p, lowHome(NORTH)]),
  [-1459, -2510, pair],
  ...[[-1686, -2534], [-1674, -2532], [-1662, -2528], [-1651, -2525], [-1639, -2522], [-1595, -2515], [-1583, -2513]].map((p) => [...p, slope]),
  ...[[-1627, -2519], [-1611, -2517]].map((p) => [...p, highHome(SOUTH)]),
  ...[[-1562, -2537], [-1563, -2524], [-1564, -2512], [-1562, -2499]].map((p) => [...p, highHome(EAST, steel)]),
  ...[[-1530, -2535], [-1532, -2519], [-1532, -2508], [-1536, -2497]].map((p) => [...p, highHome(WEST)]),
  // Garages beside the houses, their doors to the street.
  ...[[-1562, -2531], [-1563, -2518], [-1565, -2505]].map((p) => [...p, garage(EAST)]),
  ...[[-1495, -2536], [-1482, -2535], [-1509, -2537], [-1516, -2534], [-1603, -2515], [-1589, -2512]].map((p) => [...p, garage(SOUTH)]),
  ...[[-1498, -2512], [-1485, -2512], [-1470, -2510], [-1448, -2512], [-1433, -2517], [-1420, -2520], [-1517, -2516], [-1518, -2502]].map((p) => [...p, garage(NORTH)]),
  // Sheds in the gardens.
  ...[[-1574, -2534], [-1572, -2519], [-1573, -2507], [-1469, -2499], [-1485, -2500], [-1498, -2500], [-1446, -2501], [-1431, -2506], [-1418, -2509], [-1642, -2536], [-1623, -2530], [-1611, -2528], [-1599, -2526], [-1587, -2524]].map((p) => [...p, flat]),
];

const { LOOKS, named } = nameLooks('gulmarevagen', HOUSES);
export { LOOKS };
export const settle = (buildings) => settleHouses(buildings, named, LOOKS);
