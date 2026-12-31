// Annedal's estate of the 1970s between Övre Husargatan and Seminariegatan.
// What is known and what is assumed about each house: docs/reference/annedal.md.
import { LAMELLA } from '../styles.js';
import { houseAt, settleHouses } from './settle.js';

const WHITE = '#e4e5e2', STEEL = '#8199a2', SLATE = '#47535b', BLACK = '#3f454a', PALE = '#d3dbde', TIN = '#94564a';
/** Brown brick with a level band of yellow at the windows of every floor, balconies clad in white sheet on the long sides. */
const banded = (more) => ({
  style: LAMELLA, walls: ['#6a584f'], brick: 1, bands: { col: '#a3916c', from: 0.3, to: 0.82 }, roof: 'hipped', pitch: 0.25,
  balcony: { cols: [WHITE], every: 3, from: 2, long: 1 }, ...more,
});
const PLAIN = '#a5946f', screened = (more) => ({ style: LAMELLA, walls: [PLAIN], brick: 1, balcony: { cols: [WHITE], every: 3, from: 1, long: 1 }, piers: { col: '#553a30', every: 10, out: 1.5, from: 1 }, ...more });
const RIM = '#8f5a4c', yellow = (more) => ({ style: LAMELLA, walls: ['#a5916a'], brick: 1, foot: [3.4, '#5f4a42'], balcony: { cols: [WHITE], every: 3, from: 2, min: 14 }, ...more });

export const LOOKS = {
  // Plain yellow brick, as on the photos of the same house over the shops: a screen of dark boards by every stack of balconies.
  asRed: screened({ roof: 'gabled', sheet: TIN }),
  asMauve: screened({ roof: 'hipped', pitch: 0.22, sheet: '#7b6a66' }),
  asLow: { style: LAMELLA, plain: 1, walls: [PLAIN], brick: 1, hall: 1, roof: 'flat', cap: '#4a3a35' },
  asSteel: banded({ sheet: STEEL }),
  asSlate: banded({ sheet: SLATE, stack: 0 }),
  asBlack: banded({ sheet: BLACK }),
  asPale: banded({ sheet: PALE }),
  asLink: banded({ roof: 'flat', felt: '#565b5f', cap: '#6b5a50' }),
  asRedSouth: screened({ roof: 'hipped', pitch: 0.2, sheet: '#9fadb6' }),
  // Mostly yellow, round a yard. The two arms have a hipped roof whose lower part is grey and whose upper part is red (TOPS); between them it is low and grey inside a red rim.
  asYellow: yellow({ roof: 'hipped', pitch: 0.25, sheet: '#5f686b', cap: RIM, noPlant: 1, stack: 0 }),
  asYellowLow: yellow({ roof: 'flat', felt: '#5f686b', cap: RIM }),
  asSchool: { style: LAMELLA, plain: 1, walls: ['#6b5146'], brick: 1, roof: 'gabled', tiles: 1, felt: '#7d5b50' },
};

// Middle of each house on the map (x east, z south, metres), its look, and its height in decimetres where the map only guesses it.
const HOUSES = [
  // Along Övre Husargatan, and the two behind it.
  [-583.7, 1577.7, 'asRed'], [-645, 1671, 'asRedSouth'], [-605.4, 1609.5, 'asLow'], [-542.7, 1599.7, 'asMauve'], [-574.3, 1654.1, 'asMauve'],
  [-606.6, 1706.3, 'asPale'], [-632.9, 1701.7, 'asLink', 60],
  // Round the playground, by the colour of their roofs.
  [-510.5, 1619.1, 'asSteel'], [-541.6, 1672.5, 'asSteel'], [-572.4, 1726.3, 'asSlate'], [-538.2, 1745.5, 'asSlate'], [-564.3, 1750.9, 'asLink'],
  [-509.8, 1763, 'asBlack'], [-475.3, 1782.6, 'asBlack'], [-501.4, 1788.1, 'asLink'],
  [-445.4, 1657, 'asPale'], [-412.3, 1676.4, 'asPale'], [-477.5, 1709.5, 'asPale'], [-443.8, 1729.8, 'asPale'],
  // Brunnsgatan: flats, the nursery school.
  [-429, 1594, 'asYellow'], [-381, 1622, 'asYellow'], [-395, 1591, 'asYellowLow'], [-417, 1591, 'asYellowLow'], [-467.2, 1622, 'asSchool', 38],
];

// Off the city's aerial photo of 2025, see ../slope-works.js: on the long red house the thirty box dormers of the attic built since 2021, all towards the street, and the chimneys along its ridge;
// on the two arms round the yard on Brunnsgatan the red upper part of the roofs, and their chimneys.
const RED = '#97604f', CHIMNEY = { kind: 'stack', w: 1.3, d: 1.3, col: '#6e4438', up: 1.1 };
const TOPS = [
  [-583.7, 1577.7, [
    { kind: 'box', w: 2.5, d: 2.6, col: TIN, at: [
      -546.3, 1504.1, -547.8, 1507.1, -549.7, 1510.1, -551.4, 1513, -556.4, 1521.3, -558.2, 1524.3, -563, 1532.3, -564.6, 1535.3, -566.3, 1538.3, -567.9, 1541.2, -577.9, 1551.4,
      -582.5, 1559.2, -584, 1562, -585.6, 1564.8, -587.3, 1567.8, -592.3, 1576.1, -594, 1579.2, -598.8, 1587.5, -600.4, 1590.2, -602.3, 1593.3, -604, 1596, -608.9, 1604.5, -610.7, 1607.5,
      -615.4, 1615.6, -617.2, 1618.6, -618.9, 1621.7, -620.6, 1624.6, -625.6, 1632.7, -627.2, 1635.7, -628.9, 1638.7] },
    { kind: 'stack', w: 0.9, d: 0.9, col: TIN, up: 0.9, at: [
      -543.1, 1508, -551.3, 1521.7, -555.5, 1528.9, -567.3, 1549, -575.1, 1556.5, -586.8, 1576.4, -591.5, 1584.7, -603.4, 1604.5, -608.8, 1613.2, -620, 1633.2, -628, 1646.5] }]],
  [-430, 1594, [{ kind: 'tiles', sheet: 1, col: RED, at: [-437.2, 1615.6, -414.7, 1577, -423.1, 1572.1, -445.6, 1610.7] }, { ...CHIMNEY, at: [-425.6, 1586.5, -428.8, 1592.6, -432.8, 1599.4] }]],
  [-381, 1622, [{ kind: 'tiles', sheet: 1, col: RED, at: [-395.6, 1639.8, -388.5, 1644, -365.7, 1605, -372.8, 1600.9] }, { ...CHIMNEY, at: [-376, 1611.9, -382.9, 1621.5, -386.2, 1626.9, -391.8, 1637.2] }]],
];

/** Sets look and height of the houses above, and what stands on their roofs. Returns how many were found. */
export const settle = (buildings) => {
  const found = settleHouses(buildings, HOUSES, LOOKS);
  for (const b of buildings) if (b.look === 'asYellow' || b.look === 'asRed') { b.tops = houseAt(TOPS, b.r[0])?.[2]; b.panes = ''; } else if (b.look === 'asSlate') b.panes = ''; // no roof windows by lot
  return found;
};
