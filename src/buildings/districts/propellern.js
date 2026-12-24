// The quarter Propellern west of Karlatornet, between Polstjärnegatan and Karlavagnsgatan, and the school at the foot of Skateberget.
// Sources: the heritage report on Karlavagnsplatsen in Göteborgs Stad's plan papers (2015, photos used as reference only) for walls, windows and years,
// the city's aerial photo of 2025 for roofs, roof lights and brick parapets, its base map for heights.
// Guesses: the walls of the three sheds in the middle (propSheet, propEternit), of the hamburger bar and of all houses of the school.
import { INDUSTRY, LAMELLA } from '../styles.js';
import { settlePostwar } from '../postwar.js';

const RED = '#866053', FELT = ['#5d6365'];
const office = (walls, more) => ({ style: LAMELLA, plain: 1, tight: 1, walls, brick: 1, stack: 0, ...more });
const hall = (walls, more) => ({ style: INDUSTRY, hall: 1, walls, roof: 'flat', cap: '#5f4a43', deck: FELT, ...more });
const school = (walls, more) => ({ style: LAMELLA, fresh: 1, plain: 1, walls, roof: 'flat', cap: '#8b9092', deck: ['#5a6064'], ...more });

export const LOOKS = {
  // Polstjärnegatan 4, 1950 and 1975, and number 6, a shipping line's office of 1956 with loading doors under it.
  propOffice: office([RED], { foot: [0.9, '#8c8882'], roof: 'flat', cap: '#6c7072', deck: ['#6f7672'] }),
  propShipping: office(['#8b6354'], { foot: [3.8, '#c3c6c4'], roof: 'flat', cap: '#4c4f51', deck: FELT }),
  // Number 8, a cold store of 1969: grey sheet with a stair in blue and a chimney of brick, the low halls round it of dark red brick.
  propCold: {
    style: LAMELLA, plain: 1, tight: 1, walls: ['#a4abad'], roof: 'flat', cap: '#565b5e', deck: FELT, tower: [
      { ring: [-1977.3, 341.6, -1971.4, 335.9, -1967.3, 339.7, -1973.5, 345.6], h: 17.9, ground: 1, wall: '#7894a0', cap: '#4f5457' },
      { ring: [-1997.4, 331.2, -1994.8, 328.4, -1992.1, 331.1, -1994.7, 333.9], h: 19, ground: 1, wall: '#775549', brick: 1, gable: '#775549', blind: 1, cap: '#5e4a45' },
    ],
  },
  propHall: hall(['#775549', '#7e5b4d'], { brick: 1 }),
  propStore: { style: LAMELLA, walls: ['#7b584b'], brick: 1, blind: 1, gable: '#7b584b', roof: 'flat', cap: '#5f4a43', deck: FELT },
  propPale: hall(['#cfcdc5'], { cap: '#9a9d9c' }),
  propEternit: hall(['#836052'], { brick: 1, roof: 'gabled', pitch: 0.2, sheet: '#a5a59c' }),
  propSheet: hall(['#a9adab'], { roof: 'gabled', pitch: 0.15, sheet: '#c9c8c3' }),
  propWhite: hall(['#b5b8b6'], { cap: '#dfe1e0', deck: ['#e3e6e7'] }),
  // Polstjärnegatan 12, two offices of the 1950s: one of yellow brick with a wing in the yard, one of red brick under a low roof of tiles.
  propYellow: office(['#a2946f'], { foot: [1, '#8f8d86'], roof: 'gabled', pitch: 0.2, sheet: '#5c6266' }),
  propYellowWing: office(['#a2946f'], { roof: 'flat', cap: '#5c6266', deck: ['#6c736d'] }),
  propRed: office(['#8a6253'], { foot: [1, '#9a968e'], roof: 'hipped', pitch: 0.36, tiles: 1, felt: '#94705a' }),
  propCorner: office(['#a09064'], { foot: [0.8, '#8f8d86'], roof: 'flat', cap: '#5c6266', deck: ['#63696c'] }), // Karlavagnsgatan 21, four floors, yellow brick
  propYard: { style: LAMELLA, plain: 1, walls: ['#c2a66c'], roof: 'gabled', pitch: 0.24, stack: 0, sheet: '#83675f' }, // number 13, plaster
  propLodge: { style: LAMELLA, plain: 1, walls: ['#e0ddd3'], roof: 'hipped', pitch: 0.45, sheet: '#4b4f52' }, // the gatekeeper's lodge
  propLodgeWing: { style: LAMELLA, plain: 1, walls: ['#b98d48'], roof: 'flat', cap: '#5b5f61', deck: FELT },
  propBurger: { style: LAMELLA, fresh: 1, plain: 1, walls: ['#4a4d50'], roof: 'flat', cap: '#6b7073', deck: ['#83898c'] },
  propHut: { style: LAMELLA, plain: 1, walls: ['#d4d5d1'], roof: 'flat', cap: '#d9dad7', deck: ['#c9ccca'] },
  // The school. Its two low houses for small children have broad white edges to the roof.
  skateLow: school(['#dcdcd6'], { cap: '#e4e5e3' }),
  skateHouse: school(['#cfcdc5']),
  skateOld: { style: LAMELLA, plain: 1, walls: ['#d5cfbf'], roof: 'hipped', pitch: 0.6, sheet: '#4f555b' },
  skateVilla: { style: LAMELLA, plain: 1, walls: ['#dfd6c0'], roof: 'gabled', pitch: 0.6, tiles: 1, felt: '#c0683a' },
};

// A point inside each house (metres east and north), its look, its height in metres (2: measured at the eaves).
const HOUSES = [
  [-1780, 341, 'propOffice', 11.3, 2], [-1823, 296, 'propOffice', 7.1, 2], [-1863, 337, 'propShipping', 14.5, 2],
  [-1982, 332, 'propCold', 16.3, 2], [-1971, 299, 'propHall', 7.8, 2],
  [-1913, 276, 'propStore', 14.3, 2], [-1890, 319, 'propHall', 6.7, 2], [-1872, 304, 'propHall', 9.8, 2],
  [-2036, 284, 'propHall', 10.1, 2], [-2007, 296, 'propHall', 9.9, 2], [-2069, 272, 'propPale'],
  [-1940, 301, 'propWhite', 5.8, 2], [-1934, 288, 'propWhite', 5.8, 2], [-1872, 284, 'propEternit', 6.2, 2], [-1853, 264, 'propSheet', 4.9, 2],
  [-2044, 222, 'propYellow', 10.3, 2], [-2035, 232, 'propYellowWing', 7.4, 2], [-2017, 182, 'propRed', 10.8, 2],
  [-1942, 97, 'propCorner', 12, 2], [-1859, 219, 'propYard'],
  [-1811, 362, 'propLodge', 3.7, 2], [-1800, 362, 'propLodgeWing', 4.2, 2],
  [-2039, 371, 'propBurger', 4.8, 2], [-1950, 195, 'propHut', 3.9, 2], [-1941, 199, 'propHut', 3.9, 2],
  [-2125, 90, 'skateLow', 3.4, 2], [-2171, 100, 'skateLow', 3.6, 2],
  [-2186, 191, 'skateHouse', 7.8, 2], [-2201, 150, 'skateHouse', 11.5, 2], [-2156, 238, 'skateHouse', 5.7, 2], [-2163, 224, 'skateHouse', 3.6, 2],
  [-2143, 228, 'skateHouse', 4.6, 2], [-2042, 156, 'skateHouse', 5.5, 2],
  [-2208, 130, 'skateOld', 11.3, 2], [-2062, 113, 'skateVilla', 6.5],
];

/** Gives every listed house its look. Returns how many were found. */
export function settle(buildings) {
  const found = settlePostwar(buildings, HOUSES);
  for (const b of buildings) if (LOOKS[b.look]) b.rc = undefined; // these roofs are known better than their colour in the sun
  return found;
}
