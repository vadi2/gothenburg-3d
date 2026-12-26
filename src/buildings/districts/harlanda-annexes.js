// What is built onto the houses of Härlanda: verandas, wings and terraces over a room, class `annexe` in pipeline/harlanda-annexes.json. Outline and height
// are the city's survey, the kind of roof and its colour the aerial photo of 2025; that the walls are those of the house is a guess. docs/reference/harlanda.md
import { FLAT, GABLED, houseBeside, sloped, wayOut } from './grimmered-annexes.js';
import { LOOKS as HOUSES } from './harlanda.js';
import { boxMiddle, houseAt } from './settle.js';

// Those with one slope: x and z of the middle, and the point it falls towards, metres east and south.
const LEAN = [[3232, -1088, 3230, -1094], [3327, -1090, 3329, -1085], [3337, -1075, 3339, -1069], [3344, -1058, 3346, -1053], [3357, -1096, 3359, -1090], [3402, -1061, 3408, -1062], [3371, -986, 3365, -987], [3381, -989, 3387, -989], [3315, -846, 3316, -852]];

const ROOFS = { flat: FLAT, gabled: sloped(GABLED), ...Object.fromEntries(LEAN.map(([x, z, fx, fz]) => [`${x},${z}`, sloped({ roof: 'skillion', pitch: 0.3, falls: [fx, -fz] })])) };
const nameOf = (house, wall, roof) => `${house} annexe ${wall} ${roof}`;
/** Houses are built in a worker, which only knows looks that stand here: one for each house's walls and each roof. */
export const LOOKS = Object.fromEntries(Object.entries(HOUSES).filter(([, h]) => h.walls).flatMap(([house, { style, walls }]) => walls.flatMap((wall, i) => Object.entries(ROOFS).map(([roof, more]) => [
  nameOf(house, i, roof), { style, plain: 1, walls: [wall], ...more }]))));

const FREE = 1.5; // m before a house's doors, and as wide as a door: else the side of an annexe cuts through one

/** Gives each annexe the walls of the house it stands against, in place of what grimmered-annexes.js gave it. Runs after both that and harlanda.js. Returns how many it found. */
export function settle(buildings, chance) {
  const houses = buildings.filter((b) => HOUSES[b.look]?.walls);
  let found = 0;
  for (const b of buildings) {
    if (b.c !== 'annexe') continue;
    const house = houseBeside(b, ...boxMiddle(b.r[0]), houses, () => true);
    if (!house) continue;
    const { walls } = HOUSES[house.look], lean = houseAt(LEAN, b.r[0]);
    b.look = nameOf(house.look, Math.floor(chance(house) * walls.length), lean ? `${lean[0]},${lean[1]}` : b.rs);
    if (b.rs === 'gabled') b.way = wayOut(b.r[0], house.r[0]);
    house.room = FREE;
    found++;
  }
  return found;
}
