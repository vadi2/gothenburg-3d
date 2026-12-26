// Godhems Backe on Godhemsberget, 138 rented flats in three houses for Wallenstam by Krook & Tjäder: one house that winds up between the rock and the wood, broken up into parts that each
// have the roof and the walls in a colour of their own, with glazed stairs between them and open galleries towards the rock, one along the street and one across behind it.
// docs/reference/godhemsberget.md says what is seen where, and what is assumed. The fronts are drawn in godhems-art.js, the outline is cut in pipeline/blocks/godhems_backe.py.
import { LAMELLA, MODERN } from '../styles.js';
import { houseAt, keepDecks, settleHouses } from './settle.js';

const GREEN = '#8a8a7a', CREAM = '#cdc6ae', PALE = '#d8d3c4', OCHRE = '#c0924a', BLUE = '#a3adb3', COPPER = '#5b6a6b', WHITE = '#e4e7e5', SAND = '#dcbd84', DECK = '#a69c8d';
const PLATES = { [GREEN]: '#626459', [CREAM]: '#a39f8f', [PALE]: '#aeab9f', [BLUE]: '#7f8990' };
const base = (wall, more) => ({ style: LAMELLA, fresh: 1, plain: 1, sober: 1, walls: [wall], ...more });
const ridged = (wall, sheet, more) => base(wall, { sheet, tiles: 1, joined: [7, 0.55, 2], upright: wall === OCHRE ? SAND : wall, lights: 0, ...more });
const deck = (wall, more) => base(wall, { roof: 'flat', deck: [DECK], cap: '#77736a', noPlant: 1, ...more });
const front = (to, wall, n, more) => ({ kind: 'godhemFront', to, min: 5, wall, plate: PLATES[wall], n, ...more });
const galleries = (to, n, more) => ({ kind: 'godhemGalleries', to, min: 1.5, wall: CREAM, n, ...more });
const stairs = (to) => ({ kind: 'godhemStairs', to, min: 3, hex: OCHRE });
/** A stack of balconies towards the street round the part `u` of the wall. */
const street = (u) => ({ to: [1, 0.08], u, w: 3, deep: 1.4, rail: '#4a4642' });
/** A lift tower of green sheet, 3 metres square, beside the galleries round (x, z), its sides along [e, n]. */
const lift = (x, z, [e, n], h) => ({ ring: [[-1.5, -1.5], [1.5, -1.5], [1.5, 1.5], [-1.5, 1.5]].flatMap(([u, v]) => [x + e * u - n * v, -z + n * u + e * v]), h, ground: 1, wall: '#7f9f90', gable: '#7f9f90', blind: 1, noPlant: 1, deck: '#7f9f90', cap: COPPER });

// The ways the walls look, [east, north], of the curved house's three stretches: towards the wood, and towards the rock.
const NE = [0.79, 0.61], ENE = [0.9, 0.44], E = [0.97, 0.24], back = ([e, n]) => [-e, -n], NW = [-0.61, 0.79];

export const LOOKS = {
  godhemTerrace: deck(PALE, { art: [front(NE, PALE, 6, { rail: 1 }), front(NW, PALE, 6, { rail: 1 }), galleries(back(NE), 6, { rail: 1 })], tower: lift(-2022.8, 1491.4, [0.61, -0.79], 22.4) }),
  godhemGreenLow: ridged(GREEN, COPPER, { art: [front(NE, GREEN, 7), galleries(back(NE), 7, { lid: 1 })] }),
  godhemStairsLow: ridged(OCHRE, SAND, { art: [stairs(ENE), galleries(back(ENE), 7, { drop: -0.9, lid: 1 })] }),
  godhemGarden: deck(PALE, { art: [front(ENE, PALE, 7, { rail: 1 }), galleries(back(ENE), 7, { rail: 1 })],
    tower: { ring: [-2000.6, -1503.6, -1996.6, -1505.5, -1998.9, -1510.5, -2002.9, -1508.6], h: 22.9, style: MODERN, seed: 255, wall: '#b9c6c6', cap: '#5b6664', noPlant: 1 },
    pyramid: { at: [-1999.8, 1507.1], half: [2.7, 2.1], rise: 1.1, way: [0.42, -0.91], from: 22.9 } }),
  godhemWhiteLow: ridged(CREAM, WHITE, { art: [front(ENE, CREAM, 7), galleries(back(ENE), 7, { lid: 1 })] }),
  godhemStairsHigh: ridged(OCHRE, SAND, { art: [stairs(E), galleries(back(E), 7, { drop: 0.3, lid: 1 })] }),
  godhemGreenHigh: ridged(GREEN, COPPER, { art: [front(E, GREEN, 7), galleries(back(E), 7, { lid: 1 })] }),
  godhemWhiteHigh: ridged(CREAM, WHITE, { gable: CREAM, art: [front(E, CREAM, 7), galleries(back(E), 7, { lid: 1 })], tower: lift(-1996.6, 1545.3, [0.24, -0.97], 23) }),
  godhemStreetGreen: ridged(GREEN, COPPER, { art: [front([1, 0.08], GREEN, 5, { doors: [8.4] }), front([-1, -0.08], GREEN, 5)], dress: { stacks: [0.8].map(street) } }),
  godhemStreetWhite: ridged(CREAM, WHITE, { art: [front([1, 0.08], CREAM, 5, { fh: 2.78, doors: [13.7] }), front([-1, -0.08], CREAM, 5, { fh: 2.78 })], dress: { stacks: [0.12, 0.88].map(street) } }),
  godhemAcross: base(CREAM, { roof: 'gabled', sheet: WHITE, sheetBy: { col: '#7f9bb8', at: [[-1983, 1540]] }, lights: 0, gable: CREAM, art: [front([0.08, 1], BLUE, 7), front([-0.08, -1], CREAM, 7), front([1, -0.08], CREAM, 7, { doors: [6.4] })] }),
};

// Middle of each part on the map (x east, z south, metres), its look, its height to the eaves in decimetres, its floors, how high its ground floor lies in the game (metres), and its doors, x, z, …
const HOUSES = [
  [-2014.5, 1487.1, 'godhemTerrace', 179, 6, 21.8, []],
  [-2007.8, 1495.7, 'godhemGreenLow', 203, 7, 21.8, []],
  [-2004.1, 1501.2, 'godhemStairsLow', 212, 7, 20.9, [-1999.8, 1498.9]],
  [-2000.8, 1507.6, 'godhemGarden', 207, 7, 21.8, []],
  [-1996, 1517.5, 'godhemWhiteLow', 204, 7, 24.7, []],
  [-1993.3, 1523.5, 'godhemStairsHigh', 200, 7, 27.9, [-1988.5, 1522.3]],
  [-1991, 1530.3, 'godhemGreenHigh', 203, 7, 27.6, []],
  [-1988.3, 1540.8, 'godhemWhiteHigh', 203, 7, 27.6, []],
  [-1965.5, 1560.7, 'godhemStreetGreen', 145, 5, 30.9, [-1960.4, 1560.2]],
  [-1963.8, 1582.8, 'godhemStreetWhite', 139, 5, 31.4, [-1958.7, 1582.4]],
  [-1982.7, 1559.8, 'godhemAcross', 203, 7, 30.2, [-1974, 1558.9]],
];

/** The height of their ground floors, by the levels of the roof edges in the city's base map: the middle of each part and metres. */
export const FLOORS = HOUSES.map(([x, z, , , , floor]) => [x, z, floor]);

export function settle(buildings) {
  const found = settleHouses(buildings, HOUSES.map(([x, z, look, h, floors]) => [x, z, look, h, 1, undefined, floors]), LOOKS);
  for (const b of buildings) {
    const house = LOOKS[b.look] && houseAt(HOUSES, b.r[0]);
    if (house) { b.e = b.h; b.floor = house[5]; b.exact = 1; b.doors = house[6]; b.pathDoors = undefined; } // measured at the eaves, see isMeasured()
  }
  keepDecks(buildings, LOOKS, /^godhem/);
  return found;
}
