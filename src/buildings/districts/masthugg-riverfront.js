// The river front of Masthugget: the ferry terminal with cars on the deck beside it, the parking house Koffen, and the office house with a sunken terrace beside Amerikahuset. Cut into parts by
// pipeline/blocks/masthugg_riverfront.py. Roofs, bays and cars off the city's aerial photo of 2025, outlines and heights off its base map.
// Guesses: all walls (no photo from the ground was found), and how high everything that stands on the roofs is.
import { INDUSTRY, MODERN } from '../styles.js';
import { keepDecks, settleHouses } from './settle.js';

const TOP = 14.6; // m, both decks
const CONCRETE = '#a3a19b', SHADE = '#50514f', LINE = 0.1, PAINT = { walls: 0.03 };
const round = (c) => Math.round(c * 100) / 100;

/** Metres along a roof: u from its corner `from` towards `to`, v to the right of that, both corners [east, north]. */
function frame([x, n], [x1, n1]) {
  const long = Math.hypot(x1 - x, n1 - n), e = (x1 - x) / long, s = (n1 - n) / long;
  const at = (u, v) => [round(x + e * u + s * v), round(-n - s * u + e * v)]; // east and south
  const quad = (skin, corners, more) => ({ at: corners.flatMap(([u, v]) => at(u, v)), skin, ...more });
  const field = (skin, u0, v0, u1, v1, more) => quad(skin, [[u0, v0], [u1, v0], [u1, v1], [u0, v1]], more);
  /** The lines between `count` bays side by side from u0 to u1. */
  const across = (count, u0, u1, v0, v1) => Array.from({ length: count + 1 }, (_, i) => u0 + ((u1 - u0) * i) / count).map((u) => field('pale', u - LINE / 2, v0, u + LINE / 2, v1, PAINT));
  /** The same between bays one below the other from v0 to v1. */
  const down = (count, u0, u1, v0, v1) => [{ ...field('pale', u0, v0, u1, v1 + (v1 - v0) / count, PAINT), rows: count + 1, fill: (LINE * count) / (v1 - v0) }];
  const car = (u, v) => { const [east, south] = at(u, v); return [east, -south]; };
  /** A closed stairwell of concrete, `h` metres above the ground at its top. */
  const stairs = (u0, v0, u1, v1, h, more) => ({ ring: [car(u0, v0), car(u1, v0), car(u1, v1), car(u0, v1)].flat(), h, style: INDUSTRY, blind: 1, gable: '#8f8e89', wall: '#8f8e89', cap: '#62666a', deck: '#7d7f80', noPlant: 1, ...more });
  return { quad, field, across, down, car, stairs, south: [s, -e] };
}

// The deck beside the ferry terminal, full of cars: four rows, and a wall along the middle.
const ferry = frame([-1210.8, -632.6], [-1143.5, -618.4]);
const FERRY = [
  ...ferry.across(27, 0.5, 65.9, 0.5, 5.5), ...ferry.across(20, 9.6, 58.5, 11.1, 16.1), ...ferry.across(23, 2.9, 58.4, 17, 22), ...ferry.across(24, 7.3, 65.5, 29.9, 34.9),
  ferry.field('concrete', 3, 16.4, 60, 16.7, { walls: 1 }),
];
const FERRY_STAIRS = [ferry.stairs(-4.4, 23.6, 0, 35.2, TOP + 2.9), ferry.stairs(68.9, 10.5, 72.4, 14.4, TOP + 1, { ground: 1, solid: 1 })];
const PARKED = [ // how far each car stands from the west end, row by row
  [3, 1.7, 3.9, 6.3, 8.7, 11.1, 13.5, 16, 18.5, 20.9, 23.3, 25.8, 28.2, 30.7, 33.1, 35.3, 37.7, 40.2, 42.6, 44.9, 47.6, 50, 52.2, 54.5, 57.1, 59.7, 64.4, 66.9],
  [13.6, 10.8, 13.5, 16, 18.3, 20.7, 23.2, 25.6, 27.9, 30.4, 32.8, 35.3, 40, 42.6, 45, 47.4, 49.8, 52.4, 54.8, 57.3],
  [19.6, 4.1, 7.1, 11, 13.4, 16.1, 18.4, 20.7, 23.1, 28.2, 30.6, 32.7, 35.3, 37.5, 40.1, 42.8, 45.1, 47.5, 49.9, 52.2, 54.8, 57.2],
  [32.3, 1.8, 8.5, 11.2, 13.6, 16, 18.4, 20.7, 23, 25.6, 28.1, 30.3, 32.9, 35.6, 37.6, 40.1, 42.6, 45.1, 47.4, 50, 52.5, 54.7, 59.4, 61.8, 64.3],
];
/** For features/roof-cars.js. */
export const CARS = [{ on: ferry.car(30, 10), way: ferry.south, cars: PARKED.flatMap(([v, ...us]) => us.map((u, i) => ferry.car(u, v + (((i * 7) % 5) - 2) * 0.08))) }];

// The ramp rises from the west end to the bend, between walls, just over the edge that the deck has on all sides, and down again behind it.
const ramp = frame([-1299, -770.8], [-1270.5, -765.3]), UP = { rise: 3.6, ridge: 1 };
const END = [29, -2.8 / 8.1]; // and where it meets the bend, slanting: so far at v = 0, and so much less for every metre outwards
const lane = (skin, v0, v1, walls) => ramp.quad(skin, [[0, v0], [0, v1], [END[0] + END[1] * v1, v1], [END[0] + END[1] * v0, v0]], { ...UP, walls });
const OVER_EDGE = ramp.quad('concrete', [[END[0] + END[1] * 0.3, 0.3], [END[0] + END[1] * 7.8, 7.8], [35, 6], [35, 0.3]], { rise: 0.82, ridge: 0 });
const RAMP = [lane('concrete', 0.3, 7.8, 0.02), lane('concrete', 0, 0.3, 1), lane('concrete', 7.8, 8.1, 1)];

// Koffen: bays all round and in the middle, stairs in the corners, no car on the day of the photo.
const koffen = frame([-1322.3, -738.5], [-1260.2, -726]);
const KOFFEN = [
  OVER_EDGE,
  ...koffen.across(20, 6.2, 54.5, 0.6, 5.6), ...koffen.across(16, 11.6, 52.4, 12.9, 23.3), koffen.field('pale', 11.6, 18.1, 52.4, 18.1 + LINE, PAINT), ...koffen.across(16, 7, 48, 27, 31.8),
  ...koffen.down(8, 0.2, 5.2, 7.5, 27.5), ...koffen.down(7, 57.4, 62.4, 9.5, 27),
  ...[13.4, 26.5, 34.1, 49].map((u) => koffen.field('steel', u - 0.08, 18, u + 0.08, 18.2, { walls: 6 })), // lamps
];
const KOFFEN_STAIRS = [
  ...[[55.2, 0.4, 62.6, 7.4], [0.4, 0.4, 5.6, 5.8], [-0.5, 28.6, 5, 32]].map((box) => koffen.stairs(...box, TOP + 3.5)),
  koffen.stairs(56, 31.4, 62, 35.6, TOP + 3.5, { ground: 1, solid: 1 }), // stands half outside the walls
];
const terminal = frame([-1280.3, -654.7], [-1227, -643.6]), wing = frame([-1313, -679.3], [-1276.8, -671.7]);
const TERMINAL = [
  terminal.field(['blueglass', 'paleBlue'], 16.5, 4, 36, 13.3, { walls: 0.3, rise: 1.5 }), terminal.field('cream', 12, 14.6, 38, 18, { walls: 0.1 }),
  { ...terminal.field('light', 0.8, 5, 3.6, 21, { walls: 0.1 }), rows: 14, fill: 0.4 },
  terminal.field('brown', 4.8, 4, 11, 21, { walls: 0.06 }), terminal.field('zinc', 5.2, 4.2, 10.6, 9, { walls: 2.4 }), terminal.field('zinc', 5.8, 11, 10, 13.6, { walls: 1.6 }), terminal.field('dark', 6.4, 16.6, 8, 18.2, { walls: 1.2 }), // plant on wooden decks
  terminal.field('brown', 41.5, 4, 47.4, 18.4, { walls: 0.06 }), ...[41.8, 45].map((u) => terminal.field('zinc', u, 4.4, u + 2, 7.4, { walls: 2 })), terminal.field('steel', 42, 9.4, 46.8, 11.4, { walls: 1.4 }), terminal.field('dark', 38.6, 12, 40, 14.4, { walls: 1.8 }),
];
const WING = [wing.field('ash', 0.4, 0.6, 12, 11.6, { walls: 0.05 }), wing.field('zinc', 5, 3, 7.4, 4.6, { walls: 1.2 }), wing.field('brown', 8.6, 7, 12, 10.6, { walls: 1.8 }), wing.field('light', 12.4, 0.6, 36, 11.6, { walls: 0.1, rise: 0.5 })];

// The office house: panels along the north end, two dark roofs, and a garden between them.
const office = frame([-1610.9, -777], [-1596.8, -776.7]);
const NORTH = [office.field('panel', 0.3, 0.3, 13.8, 4.6, { walls: 0.1, rise: 1.6, ridge: 1 }), office.field('sheet', 5, 5.4, 9.4, 8.6, { walls: 1.6 }), office.field('zinc', 7.2, 12.4, 9.8, 16.4, { walls: 2 })];
const GARDEN = [
  office.field('stone', 0.6, 19.2, 13.8, 43.8, { walls: 0.04 }), office.field('gullBed', 1.2, 22, 4.4, 27.6, { walls: 0.5 }), office.field('moss', -0.6, 30.5, 4, 34.4, { walls: 0.5 }), office.field('gullBed', -1.8, 37.2, 3.2, 42.4, { walls: 0.5 }),
  office.field('gullBed', 10.2, 21.4, 13.6, 32, { walls: 0.5 }), office.field('moss', 10.4, 35, 13.6, 42, { walls: 0.5 }), office.field('timber', 6, 21, 8.2, 24.2, { walls: 0.35 }),
];
const SOUTH = [office.field('zinc', 8.6, 46, 11.4, 49.2, { walls: 1.8 }), office.field('sheet', 8.4, 52, 11.6, 55.4, { walls: 1.4 })];

const deck = (works, floors, tower) => ({ style: INDUSTRY, plain: 1, blind: 1, gable: SHADE, walls: [SHADE], hall: floors, bands: { col: CONCRETE, from: 0, to: 0.42 }, roof: 'flat', cap: CONCRETE, board: 1.1, deck: ['#a09684'], paved: 1, street: 1, noPlant: 1, works, tower });
const house = (wall, cap) => (roof, works) => ({ style: MODERN, walls: [wall], roof: 'flat', cap, deck: [roof], board: 0.4, noPlant: 1, works });
const ferryHouse = house('#ccd1d3', '#dfe2e2'), officeHouse = house('#b9c4bd', '#b6cabb');
export const LOOKS = {
  riverFerryDeck: deck(FERRY, 4, FERRY_STAIRS), riverKoffen: deck(KOFFEN, 4, KOFFEN_STAIRS), riverKoffenRamp: deck(RAMP, 3),
  riverTerminal: ferryHouse('#868c93', TERMINAL), riverTerminalQuay: ferryHouse('#73776f'), riverTerminalWing: ferryHouse('#9a9e9c', WING), riverTerminalStreet: ferryHouse('#868b8b'),
  riverOfficeNorth: officeHouse('#6c7173', NORTH), riverOfficeGarden: officeHouse('#7d7a70', GARDEN), riverOfficeSouth: officeHouse('#6c7173', SOUTH), riverOfficeLink: officeHouse('#6c7173'),
};
const HOUSES = [ // as in settle.js
  [-1173.5, 645, 'riverFerryDeck'], [-1288.5, 749.9, 'riverKoffen'], [-1291.2, 772.1, 'riverKoffenRamp'],
  [-1250.9, 662.6, 'riverTerminal', 162, 1, undefined, 4], [-1252.7, 651.5, 'riverTerminalQuay', 127, 1, undefined, 3], [-1293.9, 681.6, 'riverTerminalWing', 131, 1, undefined, 3], [-1230.4, 670.6, 'riverTerminalStreet', 93, 1, undefined, 2],
  [-1603.6, 786.2, 'riverOfficeNorth', 187, 1, undefined, 5], [-1605.6, 808.3, 'riverOfficeGarden', 137, 1, undefined, 4], [-1606.5, 828.8, 'riverOfficeSouth', 187, 1, undefined, 5], [-1613.5, 784.2, 'riverOfficeLink', 41, 1, undefined, 1],
];

export function settle(buildings) {
  const found = settleHouses(buildings, HOUSES, LOOKS);
  keepDecks(buildings, LOOKS);
  return found;
}
