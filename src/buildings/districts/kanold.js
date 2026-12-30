// Between Mölndalsån and the motorway north of Liseberg: the parking house with its open deck, and the long roof of the offices beside it. And the house by the motorway inside the park, cut into its
// hall and four smaller roofs by pipeline/blocks/liseberg_by_the_road.py. Outlines and heights off the city's base map, roofs, bays and cars off its aerial photo of 2025.
// Guesses: all walls of the parking house and of the house in the park, of which no photo was found; that one is pink like the low house beside it.
import { INDUSTRY, WOOD } from '../styles.js';
import { houseAt, keepDecks, settleHouses } from './settle.js';

const CONCRETE = '#a5a39c', SHADE = '#3b3c3c';

// The deck in metres: u east along its north side, v south from it.
const NW = [1661.9, 1205.9], EAST = [0.9905, -0.138], SOUTH = [0.1327, 0.9912];
const at = (u, v) => [NW[0] + EAST[0] * u + SOUTH[0] * v, NW[1] + EAST[1] * u + SOUTH[1] * v].map((c) => Math.round(c * 100) / 100);
const field = (skin, u0, v0, u1, v1, more) => ({ at: [at(u0, v0), at(u1, v0), at(u1, v1), at(u0, v1)].flat(), skin, ...more });
const LINE = 0.1, PAINT = { walls: 0.03 };
/** The lines between `n` bays side by side from u0 to u1, and between those above one another from v0 to v1. */
const across = (n, u0, u1, v0, v1) => Array.from({ length: n + 1 }, (_, i) => u0 + ((u1 - u0) * i) / n).map((u) => field('pale', u - LINE / 2, v0, u + LINE / 2, v1, PAINT));
const down = (n, u0, u1, v0, v1) => [{ ...field('pale', u0, v0, u1, v1 + (v1 - v0) / n, PAINT), rows: n + 1, fill: (LINE * n) / (v1 - v0) }];
const arrow = (u, v, long, wide) => field('pale', u - long / 2, v - wide / 2, u + long / 2, v + wide / 2, PAINT);

// Columns in front of the open storeys, down to the ground, along the four walls: these are not quite square to one another.
const CORNERS = [NW, [1710, 1199.2], [1716.3, 1248.3], [1668.5, 1255.2]], POST = 0.2, OUT = 0.15;
const COLUMNS = CORNERS.flatMap(([ax, az], i) => {
  const [bx, bz] = CORNERS[(i + 1) % 4], long = Math.hypot(bx - ax, bz - az), dx = (bx - ax) / long, dz = (bz - az) / long;
  const by = (along, out) => [ax + dx * along + dz * out, az + dz * along - dx * out].map((c) => Math.round(c * 100) / 100);
  return Array.from({ length: 7 }, (_, k) => POST + ((long - 2 * POST) * k) / 6)
    .map((m) => ({ at: [by(m - POST, OUT), by(m + POST, OUT), by(m + POST, 0), by(m - POST, 0)].flat(), skin: 'concrete', walls: -10.4 }));
});

const DECK = [
  ...COLUMNS,
  ...across(17, 0.6, 42.2, 0.6, 5.7), ...down(16, 43, 48, 7, 44.8), ...across(16, 1.2, 37.8, 44.4, 49), // round the edge
  ...across(10, 12.8, 36.4, 12, 22.2), field('pale', 12.8, 17.1, 36.4, 17.1 + LINE, PAINT), ...across(12, 7.7, 36.2, 28.4, 38.9), field('pale', 7.7, 33.6, 36.2, 33.6 + LINE, PAINT), // two double rows in the middle
  field('straw', 7.9, 11.8, 12.6, 22.2, { walls: 0.02 }), ...across(3, 0.5, 7, 11.8, 16.6), // the yellow field, and three bays over the foot of the ramp
  // The ramp down, between low walls. It is not cut into the deck: its lower end is dark.
  field('ash', 0.8, 17, 6.8, 38, { walls: 0.02 }), field('soot', 0.8, 17, 6.8, 21.5, { walls: 0.04 }), field('concrete', 6.8, 16.8, 7.1, 38.4, { walls: 1 }), field('concrete', 0.4, 16.7, 7.1, 17, { walls: 1 }),
  ...[[18.3, 7.2], [18.4, 10.2], [22.2, 41.6], [23.4, 44]].map(([u, v]) => arrow(u, v - 0.6, 3.6, 0.35)), ...[[3.1, 26.5], [6, 24.5], [40.3, 23.4], [37.4, 25.2]].map(([u, v]) => arrow(u, v, 0.35, 2.6)),
  field('concrete', -2.3, 4.5, -0.05, 6.5, { walls: 3.1 }), field('concrete', -2.3, 4.5, -0.05, 6.5, { walls: -10.4 }), // the lift
];

const shed = (wall, more) => ({ style: INDUSTRY, plain: 1, blind: 1, gable: wall, walls: [wall], hall: 1, noPlant: 1, ...more });
export const LOOKS = {
  kanoldDeck: { ...shed(SHADE), hall: 4, bands: { col: CONCRETE, from: 0, to: 0.42 }, roof: 'flat', cap: CONCRETE, board: 1.1, deck: ['#8d8780'], paved: 1, street: 1, works: DECK },
  kanoldParkHall: shed('#b08d84', { roof: 'flat', cap: '#565d62', board: 0.2, deck: ['#62686d'] }),
  kanoldParkHouse: { style: WOOD, walls: ['#d3a196'], roof: 'hipped', pitch: 0.4, eaves: 0.3, tiles: 1 },
};

const HOUSES = [ // as in settle.js
  [1689.1, 1227.2, 'kanoldDeck', 104, 1],
  [1742.4, 1468.2, 'kanoldParkHouse', 49, 1, '#8a6a58'], [1747.3, 1476.4, 'kanoldParkHouse', 62, 1, '#a8614a'], [1752.6, 1486.7, 'kanoldParkHouse', 71, 1, '#b0684d'], [1763.5, 1482.4, 'kanoldParkHouse', 93, 1, '#8f6a59'],
  [1767.5, 1494.2, 'kanoldParkHall', 76, 1],
];

// The five that stood on the deck in the photo.
const on = [at(20, 25)[0], -at(20, 25)[1]], car = (u, v) => { const [x, z] = at(u, v); return [x, -z]; };
export const CARS = [{ on, way: [EAST[0], -EAST[1]], cars: [car(45.5, 32), car(45.5, 39.2), car(45.4, 46.6)] }, { on, way: [SOUTH[0], -SOUTH[1]], cars: [car(39.6, 46.8), car(20.8, 36.2)] }];

const OFFICE = [1717.4, 1287.3]; // under sheet of old copper, with a long skylight
const SKYLIGHT = [{ at: [1737, 1273.4, 1741.2, 1306.6, 1745.5, 1306, 1741.2, 1272.8], skin: 'glass', walls: 0.3, rise: 0.9 }];

export function settle(buildings) {
  const found = settleHouses(buildings, HOUSES, LOOKS), offices = buildings.find((b) => !b.mh && !b.look && houseAt([OFFICE], b.r[0]));
  if (offices) { offices.rc = '#b4c6b4'; offices.works = SKYLIGHT; }
  keepDecks(buildings, LOOKS);
  return found;
}
