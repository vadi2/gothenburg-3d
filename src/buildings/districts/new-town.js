// Houses of 1980 to 2020: by the river and in Kvillebäcken, one by one or by the block, in the way of ../postwar.js. The ones with a shape of their own are models:
// src/features/landmarks/hisingsbron.js. Read off a photo of July 2026 from the quay east of Kaj 16.
import { LAMELLA, MODERN } from '../styles.js';
import { settlePostwar } from '../postwar.js';

const GREY = ['#565d62', '#5f6465', '#6a6c6b'], SEDUM = ['#5f5a48', '#5c6045', '#66614c'];

export const LOOKS = {
  steelBands: { style: MODERN, walls: ['#a3a7ab'], seed: 45, foot: [3.7, '#4b5155'], roof: 'flat', cap: '#8f9498' }, // bright steel between dark bands of windows
  beigeBands: { style: MODERN, walls: ['#b3a68f'], seed: 62, foot: [3.7, '#5d564c'], roof: 'flat', cap: '#8d8a84' },
  // Offices of about 1990 by Lilla Bommens torg, beside the ones modelled in src/features/landmarks/lilla-bommen.js, in the colours of those.
  quayOffice: { style: LAMELLA, fresh: 1, plain: 1, walls: ['#b8b4ac', '#cdc9c4'], foot: [4.2, '#9f978e'], roof: 'flat', cap: '#bfc4c5', deck: GREY },
  // Kvillebäcken, 2010 to 2015 (docs/reference/suburbs.md): flat roofs, some planted, pale fronts with a dark one between, tops set back.
  // `level`: ramps instead of steps at the doors (ramps.js).
  // `set`: [height, metres in from the edge, wall] of the top floor; `deck`: colours of the roof; `planted`: with sedum; `rail`: the balconies.
  kvilleWhite: { style: LAMELLA, fresh: 1, level: 1, walls: ['#dfe0dc', '#d3d6d5'], roof: 'flat', cap: '#6f777b', deck: GREY, rail: '#e6e9e8', glazed: 1, set: [3, 1.9, '#5b646a'] },
  kvilleWhiteFlat: { style: LAMELLA, fresh: 1, level: 1, walls: ['#d9dad5', '#e2e0d8'], roof: 'flat', cap: '#8b9194', deck: SEDUM, planted: 1, rail: '#e6e9e8', glazed: 1 },
  kvilleGrey: { style: LAMELLA, fresh: 1, level: 1, walls: ['#a3a9ab', '#8f969a', '#b6b9b7'], roof: 'flat', cap: '#d5d7d4', deck: SEDUM, planted: 1, rail: '#e6e9e8', glazed: 1, set: [3, 1.9, '#d9dad6'] },
  kvilleBrick: { style: LAMELLA, fresh: 1, level: 1, walls: ['#75675b', '#6a5e55'], brick: 1, roof: 'flat', cap: '#44494c', deck: GREY, rail: '#e6e9e8', glazed: 1 }, // grey-brown brick, white balconies
  kvilleDark: { style: LAMELLA, fresh: 1, level: 1, walls: ['#7a4238', '#6b7174'], roof: 'flat', cap: '#34383a', deck: GREY, rail: '#e6e9e8', glazed: 1 },
  kvilleTower: { style: LAMELLA, fresh: 1, level: 1, walls: ['#dadbd7', '#c9cdce'], roof: 'flat', cap: '#7a8286', deck: GREY, rail: '#e6e9e8', glazed: 1 },
  glasshouse: { style: MODERN, walls: ['#9aa5a8'], seed: 225, roof: 'flat', cap: '#b9bfc0', deck: SEDUM, planted: 1 }, // a long glass office along the railway
};

// Whole blocks: [west, south, east, north] in metres, the kinds of building, and the looks they take turns with.
const TURNS = ['kvilleWhite', 'kvilleGrey', 'kvilleBrick', 'kvilleWhiteFlat', 'kvilleWhite', 'kvilleDark', 'kvilleGrey'];
const PLACES = [
  { area: [-1352, 1500, -1040, 1850], kinds: ['apartments'], look: TURNS },
];

// A point inside each house (metres east and north), its look, its height in metres.
const HOUSES = [
  [264, 818, 'steelBands', 20], // five floors
  [330, 740, 'beigeBands'],
  [12, 490, 'quayOffice'],
  [20, 512, 'quayOffice'],
  [3, 587, 'quayOffice'],
  [-8, 544, 'quayOffice'],
  [-1186, 1533, 'glasshouse'],
  [-1085, 1532, 'kvilleGrey'],
  [-1104, 1606, 'kvilleWhiteFlat'],
  [-1130, 1779, 'kvilleBrick'],
  [-1060, 1737, 'kvilleTower'], // ten floors along the creek
  [-1057, 1808, 'kvilleTower'],
  [-1066, 1598, 'kvilleTower'],
  [-1319, 1824, 'kvilleTower'],
];

/** Sets look and height of the houses above, then the look of the blocks around them. Returns how many were found. */
export function settle(buildings, chance) {
  let found = settlePostwar(buildings, HOUSES);
  for (const b of buildings) {
    if (b.mh || b.look) continue;
    const x = b.r[0][0] / 10, y = b.r[0][1] / 10;
    const place = PLACES.find(({ area: [x0, y0, x1, y1], kinds }) => x >= x0 && x <= x1 && y >= y0 && y <= y1 && kinds.includes(b.c));
    if (!place) continue;
    b.look = place.look[Math.floor(chance(b) * place.look.length)];
    found++;
  }
  return found;
}
