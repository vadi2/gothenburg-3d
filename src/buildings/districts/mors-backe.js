// Mors Backe 1 to 11 on Godhemsberget (Brf Godhem), Kub Arkitekter for JM, 2004: three slabs of concrete elements on a shelf between the rock and the road along Slottsskogen.
// Long sides in ribbed grey-blue concrete with yellow window frames and balconies of milky glass, pale ends, a white top floor set back behind terraces.
// docs/reference/mors-backe.md says what is seen where, and what is assumed.
import { LAMELLA } from '../styles.js';
import { houseAt, settleHouses } from './settle.js';

const BLUE = '#7a8088', PALE = '#e6e4dd', GLASS = '#b7cfca', YELLOW = '#cf8f2e', BASE = '#56575a', STOREYS = 4, EAVES = 11.6, WIDE = 5.2, TOP = 2.6;

/** A long side `L` metres long: balconies round the places `at` (metres from the left end, seen from outside), each before a wide glazed door, and an upright window on both sides of them;
 * `doors` of the stairs. */
function side(to, L, at, doors = []) {
  const fh = EAVES / STOREYS, every = (y, h, w, places, bars) => Array.from({ length: STOREYS }, (_, k) => ({ y: k * fh + y, h, w, at: places, bars, cross: 1 }));
  const beside = at.flatMap((m) => [m - WIDE / 2 - 1.1, m + WIDE / 2 + 1.1]).filter((m) => m > 0.9 && m < L - 0.9);
  return {
    art: { kind: 'rows', to, min: L - 1, max: L + 1, wall: BLUE, foot: 0.1, frame: YELLOW, rows: [...every(1.2, 2.15, 3.4, at, 3), ...every(1.55, 1.4, 1, beside, 1), { y: 1.2, h: 2.3, w: 1.2, at: doors, bars: 1, cross: 1, frame: '#9a9da1' }] },
    stacks: at.map((m) => ({ to, min: L - 1, max: L + 1, u: m / L, w: WIDE, deep: 1.7, rail: GLASS })),
  };
}
/** A lift tower of 4 by 3.6 m round (x, z), its long sides along `way`, [east, north]. */
function lift(x, z, [e, n], h) {
  const at = (u, v) => [x + e * u - n * v, -z + n * u + e * v];
  return { ring: [[-2, -1.8], [2, -1.8], [2, 1.8], [-2, 1.8]].flatMap(([u, v]) => at(u, v)), h, wall: PALE, gable: PALE, blind: 1, noPlant: 1, cap: PALE };
}
/** `garage`: the side where the ground lies a floor or two lower, by the road: a plain dark wall there. */
const slab = (garage, sides, lifts) => ({
  style: LAMELLA, fresh: 1, plain: 1, walls: [PALE], roof: 'flat', felt: '#565b62', cap: '#d5d8d8', foot: [0.5, BASE], set: [TOP, 1.8, PALE], noPlant: 1,
  art: [{ kind: 'rows', to: garage, wall: BASE, foot: -8, top: 0.1, rows: [] }, ...sides.map((s) => s.art)], dress: { stacks: sides.flatMap((s) => s.stacks) }, tower: lifts.map((l) => lift(...l, EAVES + TOP + 1.3)),
});
const EAST = [0.94, -0.33], WEST = [-0.94, 0.33], SOUTHEAST = [0.79, -0.62], NORTHWEST = [-0.79, 0.62], LONG = [0.33, 0.94], TURNED = [0.62, 0.79];

export const LOOKS = {
  morsNorth: slab(EAST, [side(EAST, 46.8, [6, 17.5, 29.5, 41]), side(WEST, 32.9, [6, 17, 27.5], [11.5, 22.2]), side(WEST, 13.8, [6.9])], [[-1989.1, 1949.7, LONG], [-1987, 1976.5, LONG]]),
  morsMiddle: slab(EAST, [side(EAST, 45.6, [6, 17, 28.5, 39.5]), side(WEST, 45.6, [6, 17, 28.5, 39.5], [11.5, 34])], [[-1998.5, 2009, LONG], [-2006.1, 2030.8, LONG]]),
  morsSouth: slab(SOUTHEAST, [side(SOUTHEAST, 45.8, [6, 17, 28.5, 39.5]), side(NORTHWEST, 31.4, [6, 16, 25.5], [11, 20.7]), side(NORTHWEST, 14.4, [7.2])], [[-2024.4, 2063.5, TURNED], [-2046.5, 2075.2, TURNED]]),
};

// Middle of each house on the map (x east, z south, metres), its look, and its doors in the yard, between the balconies: x, z, x, z, …
const HOUSES = [
  [-1987.1, 1962.7, 'morsNorth', [-1993.9, 1964, -1997.5, 1974.1]],
  [-2006.4, 2017, 'morsMiddle', [-2009.1, 2004, -2016.6, 2025.2]],
  [-2036.4, 2069.5, 'morsSouth', [-2032.1, 2056.1, -2038.1, 2063.8]],
];

/** Their ground floors lie level with the yard, 45 m over the sea in the city's base map, with the garage below them to the east: the middle of each house and the height of its floor, metres. */
export const FLOORS = HOUSES.map(([x, z]) => [x, z, 43]);

export function settle(buildings) {
  const found = settleHouses(buildings, HOUSES.map(([x, z, look]) => [x, z, look, Math.round((EAVES + TOP) * 10), 1, undefined, STOREYS + 1]), LOOKS);
  for (const b of buildings) {
    const house = LOOKS[b.look] && houseAt(HOUSES, b.r[0]);
    if (house) { b.e = b.h; b.doors = house[3]; b.floor = 43; b.exact = 1; } // measured at the eaves, see isMeasured()
  }
  return found;
}
