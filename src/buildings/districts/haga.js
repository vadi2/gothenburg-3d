// Haga: the houses that the city museum's conservation programme describes, one by one, and a rule for the rest. See docs/reference/haga.md.
import { LAMELLA, LANDSHOVDING, STONE, WOOD } from '../styles.js';
import { hash01 } from '../../core/geo.js';
import { HAGA_WALLS } from '../colours.js';
import { inside, signedArea } from '../shapes.js';
import { settleHouses } from './settle.js';

const CLAY = '#c9774f', RED = '#8a4f47';
/** Town houses of brick in four or five floors under red sheet. The seed keeps the windows plain. */
const brick = (...walls) => ({ style: STONE, walls, brick: 1, seed: 91, sheet: RED });

export const LOOKS = {
  haWood: { style: WOOD, walls: ['#e3dccd', '#cfd0cb', '#d8cdb8', '#d9c48c', '#b9bfae'], roof: 'gabled' },
  haCellar: { style: WOOD, walls: ['#d8cdb8'], foot: [2.2, '#a3957a'] },
  haLand: { style: LANDSHOVDING, walls: HAGA_WALLS },
  haRows: { style: LAMELLA, plain: 1, walls: ['#9a6652'], brick: 1, roof: 'gabled', felt: '#5b5f63' },
  haDickson: { style: LAMELLA, plain: 1, walls: ['#99624e'], brick: 1, hall: 3, tiles: 1, felt: CLAY },
  haNational: { style: STONE, walls: ['#80523f'], brick: 1, seed: 100, tiles: 1, felt: CLAY },
  haBrickRed: brick('#8a5746'),
  haBrickBrown: brick('#8b6a52'),
  haBrickTan: brick('#a5875f'),
  haFrideborg: brick('#a08560'),
  haPlaster: { style: STONE, walls: ['#d8cfb9'], sheet: RED },
  haPlaster3: { style: STONE, walls: ['#d9d2c0'], hall: 3, sheet: RED },
  haLabor: { style: STONE, walls: ['#d6cdb6'], hall: 3, sheet: '#8fae9f' },
  // New blocks of the 1980s, as tall as the old ones: plain windows in even rows. Walls and roofs read off the aerial photo.
  haNewOchre: { style: LAMELLA, walls: ['#9d8259'], brick: 1, sheet: '#8d5a52', tiles: 1, felt: '#8d5a52', balcony: { cols: ['#c9c4b8'], every: 4, court: 1, min: 6 } },
  haNewBrown: { style: LAMELLA, walls: ['#9d8259', '#a58b64'], brick: 1, tiles: 1, felt: '#75645e', balcony: { cols: ['#d3cdbd'], every: 4, court: 1, min: 6 } },
  haNewOrange: { style: LAMELLA, walls: ['#a87f52'], brick: 1, sheet: '#a9bcae', tiles: 1, felt: '#a9bcae', balcony: { cols: ['#d8d4c8'], every: 3, min: 6 } },
  haNewCream: { style: LAMELLA, walls: ['#d2c0a0'], tiles: 1, felt: CLAY, balcony: { cols: ['#d8d4c8'], every: 4, court: 1, min: 6 } },
  haRisas: { style: STONE, walls: ['#d3c8b2'], hall: 4, sheet: RED }, haRisasOld: { style: STONE, walls: ['#a98b66'], brick: 1, seed: 91, hall: 4, tiles: 1, felt: CLAY },
  haSchool: { style: LAMELLA, plain: 1, walls: ['#d3c6ad'], tiles: 1, felt: CLAY },
};

// Middle of each house on the map (x east, z south, metres), its look, its height in decimetres, and 1 where that goes over the map's.
const HOUSES = [
  // Block 2, Generalen, 1910.
  [-695, 849, 'haNational'],
  // Block 4, Majoren, 1898, and block 6, Löjtnanten, 1892: homes of the Dickson foundation, three floors with raised corners.
  [-579, 888, 'haDickson'], [-646, 928, 'haDickson'],
  // Block 5, Kaptenen, 1898: brick, each house in a shade of its own.
  [-597, 938, 'haBrickRed'], [-572, 918, 'haBrickTan'], [-575, 940, 'haBrickBrown'], [-575, 962, 'haBrickTan'], [-589, 964, 'haBrickBrown'],
  // Block 7, Fänriken, 1859 and 1860: four houses of two floors round a yard, the wash-house in the middle.
  [-733, 905, 'haRows'], [-705, 889, 'haRows'], [-688, 916, 'haRows'], [-716, 933, 'haRows'], [-710, 911, 'haRows'],
  // Landsvägsgatan: no. 4 of 1849, wood of three floors; no. 6 of 1858; the two of 1910 across the street.
  [-795, 891, 'haWood'], [-801, 956, 'haPlaster'], [-842, 984, 'haFrideborg'], [-855, 1010, 'haFrideborg'],
  // Mellangatan 9, 1864: plaster, three floors.
  [-771, 970, 'haLabor'],
  // Block 12: Haga Nygata 5 and 7 are wood; no. 9 stands on a cellar storey of yellow brick; the two that the map has too low are landshövdingehus.
  [-739, 949, 'haWood'], [-716, 956, 'haWood'], [-710, 970, 'haCellar'], [-742, 968, 'haLand', 96, 1], [-743, 996, 'haLand', 96, 1],
  [-765, 1037, 'haLand'], [-718, 1047, 'haLand'],
  // Block 13: Haga Nygata 11 (three floors), 13 and 15; Västra Skansgatan 10.
  [-672, 964, 'haWood'], [-652, 969, 'haWood'], [-632, 974, 'haWood'], [-689, 1019, 'haWood'],
  // Block 14, the school of 1988, 2 m high on the map.
  [-603, 1008, 'haSchool', 72, 1],
  // North half of block 10, 1986; block 15, 1980s; block 16, 1985, but for the corner of 1906 and the front on Linnégatan; block 17, 1983.
  [-839.2, 950.5, 'haNewOchre'], [-817.3, 1073, 'haNewCream'], [-868.7, 1048, 'haNewBrown'], [-863.6, 1071.5, 'haNewBrown'], [-877.9, 1101.3, 'haNewBrown'],
  [-882.9, 1147.3, 'haNewOrange'], [-898.5, 1166.6, 'haNewOrange'],
  // Block 18 under the hill: Risåsgatan 23 to 25, of 1935 and 1909. The car park beside them is a model of its own, landmarks/haga-car-park.js.
  [-851, 1160.9, 'haRisas'], [-844.9, 1182.8, 'haRisasOld'],
  // Block 26: Haga Nygata 14, 1887, plaster of three floors; no. 12, wood.
  [-538, 968, 'haPlaster3'], [-521, 971, 'haWood'], [-505, 969, 'haWood'],
];

// Between Järntorget, the park, Sprängkullsgatan and the hill, metres east and north.
const QUARTER = [-835, -860, -357, -785, -345, -985, -375, -1110, -480, -1240, -640, -1240, -625, -1105, -760, -1060, -835, -1110, -850, -1010, -800, -905];
const HOMES = new Set(['apartments', 'residential', undefined, null]), THREE_FLOORS = 85;

/** Sets look and height of the houses above, and makes every other low home in Haga a boarded house or a landshövdingehus. Returns how many. */
export function settle(buildings) {
  let n = settleHouses(buildings, HOUSES, LOOKS);
  for (const b of buildings) {
    if (b.look || b.mh || !HOMES.has(b.c) || b.h < 45 || b.h > 126 && !b.g) continue;
    const [x, y] = b.r[0];
    if (!inside(QUARTER, x / 10, y / 10)) continue;
    const area = Math.abs(signedArea(b.r[0])) / 100;
    if (area < 100 || area > 1000) continue;
    // A height nobody measured: as low as the houses beside it.
    if (b.g && !b.e && b.h > THREE_FLOORS) b.h = Math.round((area < 200 ? 64 : 98) + 10 * hash01(Math.abs(x * 13 + y * 7)));
    b.look = b.h < THREE_FLOORS ? 'haWood' : 'haLand'; n++;
  }
  return n;
}
