// Annedal's estate of the 1970s between Övre Husargatan and Seminariegatan, and the two blocks across the street at Linnégatan's south end.
// What is known and what is assumed about each house: docs/reference/annedal.md.
import { LAMELLA, STONE } from '../styles.js';
import { settleHouses } from './settle.js';

const RED = '#8f4a40', WHITE = '#e4e5e2', STEEL = '#8199a2', SLATE = '#5a666d', BLACK = '#3f454a', PALE = '#d3dbde';
/** Brown brick with a level band of yellow at the windows of every floor, balconies clad in white sheet on the long sides. */
const banded = (more) => ({
  style: LAMELLA, walls: ['#6a584f'], brick: 1, bands: { col: '#a3916c', from: 0.3, to: 0.82 }, roof: 'hipped', pitch: 0.25,
  balcony: { cols: [WHITE], every: 3, from: 2, long: 1 }, ...more,
});
const PLAIN = '#a5946f', screened = (more) => ({ style: LAMELLA, walls: [PLAIN], brick: 1, balcony: { cols: [WHITE], every: 3, from: 1, long: 1 }, piers: { col: '#553a30', every: 10, out: 1.5, from: 1 }, ...more });
/** Linnégatan as rebuilt in the 1980s: orange-brown brick, white balconies, a steep roof of red sheet. */
const eighties = (wall, more) => ({ style: LAMELLA, walls: [wall], brick: 1, foot: [3.4, '#a89c8a'], roof: 'gabled', sheet: RED, balcony: { cols: ['#dcd9d0'], every: 3, from: 2, min: 14 }, ...more });

export const LOOKS = {
  // Plain yellow brick, as on the photos of the same house over the shops: a screen of dark boards by every stack of balconies.
  asRed: screened({ roof: 'gabled', sheet: '#94564a' }),
  asTerraces: screened({ roof: 'flat', set: [2.8, 2, '#c8b684'], cap: '#4a3a35', felt: '#7d504a' }),
  asLow: { style: LAMELLA, plain: 1, walls: [PLAIN], brick: 1, hall: 1, foot: [3.4, PLAIN, 1], roof: 'flat', cap: '#4a3a35' },
  asSteel: banded({ sheet: STEEL }),
  asSlate: banded({ sheet: SLATE }),
  asBlack: banded({ sheet: BLACK }),
  asPale: banded({ sheet: PALE }),
  asLink: banded({ roof: 'flat', felt: '#565b5f', cap: '#6b5a50' }),
  // Mostly yellow: the house over the shops, its top floor set back behind terraces.
  asYellow: { style: LAMELLA, walls: ['#a5916a'], brick: 1, foot: [3.4, '#5f4a42'], roof: 'flat', felt: '#54585b', cap: '#6b5a50', deck: ['#a9684f'], set: [2.8, 2.2, '#ad9c78'], balcony: { cols: [WHITE], every: 3, from: 2, min: 14 } },
  asSchool: { style: LAMELLA, plain: 1, walls: ['#6b5146'], brick: 1, roof: 'gabled', tiles: 1, felt: '#7d5b50' },
  lpEighties: eighties('#93745a'),
  lpBrown: eighties('#957c62'),
  lp1904: { style: STONE, walls: ['#cdbb94'], brick: 1, seed: 91, sheet: RED, iron: 1 },
};

// Middle of each house on the map (x east, z south, metres), its look, and its height in decimetres where the map only guesses it.
const HOUSES = [
  // Along Övre Husargatan, and the two behind it.
  [-597.8, 1598.9, 'asRed'], [-605.4, 1609.5, 'asLow'], [-542.7, 1599.7, 'asTerraces'], [-574.3, 1654.1, 'asTerraces'],
  [-606.6, 1706.3, 'asPale'], [-632.9, 1701.7, 'asLink', 60],
  // Round the playground, by the colour of their roofs.
  [-510.5, 1619.1, 'asSteel'], [-541.6, 1672.5, 'asSteel'], [-572.4, 1726.3, 'asSlate'], [-538.2, 1745.5, 'asSlate'], [-564.3, 1750.9, 'asLink'],
  [-509.8, 1763, 'asBlack'], [-475.3, 1782.6, 'asBlack'], [-501.4, 1788.1, 'asLink'],
  [-445.4, 1657, 'asPale'], [-412.3, 1676.4, 'asPale'], [-477.5, 1709.5, 'asPale'], [-443.8, 1729.8, 'asPale'],
  // Brunnsgatan: flats, the nursery school.
  [-405.7, 1606.1, 'asYellow'], [-467.2, 1622, 'asSchool', 38],
  // Linnégatan south of Olivedalsgatan: Slottsskogsledet, all of 1985 but for two houses of 1904, and the block north of it.
  [-794.5, 1664, 'lpBrown'], [-775.7, 1643, 'lpBrown'], [-743.2, 1665, 'lpBrown'], [-816.2, 1758.6, 'lpEighties'],
  [-774.3, 1753.1, 'lp1904'], // its neighbour with the round corner is in SEEN (../colours.js), for the tower,
];

/** Sets look and height of the houses above. Returns how many were found. */
export const settle = (buildings) => settleHouses(buildings, HOUSES, LOOKS);
