// The parts of Skår that skar.js leaves out: the hill of flats from 2007, the nurseries, the offices on Omvägen, the terraces' gables towards the street, the garages by Boråsleden
// and the house with shops, whose five dormers look at the roundabout. Off the city's aerial photo of 2025; see docs/reference/skar.md for what is a guess.
// Stands before skar.js in index.js: the first table that names a house decides.
import { LAMELLA } from '../styles.js';
import { settleHouses } from './settle.js';

const LIGHT = ['#e3e2dc', '#dfdcd1', '#e2dccb'];
const pale = (walls, more) => ({ style: LAMELLA, walls, tiles: 1, plain: 1, roof: 'gabled', pitch: 0.36, ...more });
/** A wide dormer with a pointed gable, flush over the eaves: gabledBay() in roofs.js, [east, north, width, tip, floors below it, height of its wall]. */
const gablet = (x, z, floors, wide, tip) => [x, -z, wide, tip, floors, 0.35];

export const LOOKS = {
  // Sankt Sigfridsgatan 83, 2007: flat dark sheet roofs, bare pale gables, balconies the whole way along the side to the woods.
  skarFlats: { style: LAMELLA, walls: ['#cfc9bb'], roof: 'flat', cap: '#5a6066', deck: ['#565e65'], fresh: 1, gable: '#c4bbaa', ends: 0.72, rail: '#d5d9d8', balcony: { cols: ['#dcdcd6'], to: [-0.97, 0.26], every: 2, from: 0, wide: 1 } },
  skarNursery: pale(['#dcd8cc'], { hall: 1 }),
  skarNurserySheet: pale(['#d8d5cb'], { hall: 1, sheet: '#5c6972', pitch: 0.3 }),
  skarOffice: pale(['#d8cfba'], { hall: 1, roof: 'hipped', pitch: 0.45, felt: '#c07a50' }),
  skarShed: { style: LAMELLA, walls: ['#c3c7c6'], roof: 'flat', cap: '#e1e3e0', deck: ['#d3d6d3'], plain: 1, hall: 2, noPlant: 1, works: [ // two skylights in line and a smoke hatch at the north end
    { at: [2359, 2182, 2360.8, 2198.8, 2364.4, 2198.8, 2362.6, 2182], skin: 'glass', walls: 0.4, rise: 0.8 }, { at: [2358, 2173.2, 2358.4, 2177.8, 2361.6, 2177.4, 2361.2, 2172.8], skin: 'glass', walls: 0.4, rise: 1 },
    { at: [2356.8, 2164, 2357.2, 2169, 2360.6, 2168.7, 2360.2, 2163.7], skin: 'white', walls: 0.8 },
  ] },
  skarWash: { style: LAMELLA, walls: ['#d3d6d6'], roof: 'flat', cap: '#dfe3e2', deck: ['#c6c9c6'], plain: 1, hall: 1 },
  skarWoodsVilla: pale(LIGHT),
  skarWoodsHipped: pale(LIGHT, { roof: 'hipped', pitch: 0.5 }),
  // Homes over shops, with five dormers in the middle of the front to the west.
  skarDormers: pale(['#ddd6c4'], { pitch: 0.42, bays: [0, 1, 2, 3, 4].map((i) => gablet(2292.6 + i * 1.45, 1841.5 + i * 3.35, 2, 2.3, 1.2)) }),
};

const HOUSES = [
  [2162, 1625, 'skarFlats'], [2149, 1590, 'skarFlats'], [2145, 1559, 'skarFlats'],
  [2342, 2324, 'skarNursery'], [2361, 2295, 'skarNursery'], [2516, 1817, 'skarNurserySheet'], [2374, 2253, 'skarOffice'], [2361, 2191, 'skarShed'], [2224, 1995, 'skarWash'],
  [2705, 1714, 'skarWoodsVilla'], [1973, 1574, 'skarWoodsVilla'], [1979, 1601, 'skarWoodsHipped'], [2301, 1847, 'skarDormers'],
];

// The terraces of Sankt Sigfridsgatan north of the church: every home has a gable of its own over the eaves to the street in the east.
const TERRACES = [
  [2217, 1530], [2218, 1535], [2220, 1541], [2221, 1546], [2223, 1551], [2224, 1556], [2226, 1562], [2227, 1567], [2229, 1572],
  [2233, 1587], [2234, 1592], [2236, 1597], [2237, 1603], [2239, 1608], [2240, 1613], [2242, 1619], [2244, 1624], [2245, 1629],
  [2249, 1644], [2251, 1649], [2252, 1654], [2254, 1659], [2255, 1665], [2256, 1670], [2258, 1675], [2259, 1681], [2261, 1686],
];
for (const [x, z] of TERRACES) {
  const look = `skarGable${x}`;
  LOOKS[look] = pale(['#dfd9c8'], { bays: [gablet(x + 4.9, z - 1.5, 2, 3.3, 1.35)] });
  HOUSES.push([x, z, look]);
}

export function settle(buildings) {
  const found = settleHouses(buildings, HOUSES, LOOKS);
  // The six rows of garages by Boråsleden are alike, pale under light sheet. A look would take their doors, so only the colour of the wall is set.
  for (const b of buildings) {
    const x = b.r[0][0] / 10, z = -b.r[0][1] / 10;
    if (b.c === 'garages' && x > 2290 && x < 2360 && z > 1960 && z < 2070) b.fc = '#cfccc2';
  }
  return found;
}
