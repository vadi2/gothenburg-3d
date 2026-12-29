// Olofshöjd, student homes of 1968: some fifty houses round yards on a slope, three floors of orange-red brick over one of grey concrete. End walls
// without a window, orange-red roofs with one slope behind a high edge, 1.9 m from eaves to edge (base map; 14 degrees in the city's plan of 2016).
// Colours and floors after an air photo, docs/reference/krokslatt.md. The city museum's book, see docs/reference/chalmers-and-guldheden.md, has the rest. Which
// houses belong to it is read off the book's map.
import { LAMELLA } from '../styles.js';
import { houseAt, settleHouses } from './settle.js';

const HOME = { style: LAMELLA, walls: ['#a96f50', '#a56b4d', '#ad7454'], brick: 1, roof: 'skillion', steep: 1, pitch: 0.55, highest: 1.9, felt: '#d9764f', clay: [0.76, 0.6], trim: 1, plain: 1,
    pairs: { white: '#e4e3dd', edge: '#7d6b5c', copper: '#6b5344', door: '#2f3a38' } };
// A point far off on each side, in metres east and north: where the roofs fall to.
const SIDES = { E: [1e5, 0], W: [-1e5, 0], S: [0, -1e5], N: [0, 1e5] };
export const LOOKS = Object.fromEntries(Object.entries(SIDES).flatMap(([way, falls]) => [
  [`olofshojd${way}`, { ...HOME, falls }],
  [`olofshojd${way}Tall`, { ...HOME, falls, foot: [3.1, '#96958f'] }], // where the ground falls away, the floor of concrete stands free
  [`olofshojd${way}Band`, { ...HOME, falls, foot: [3.1, '#96958f'], pairs: { ...HOME.pairs, band: '#3a3230' } }], // and with a band of windows towards the street
]));
LOOKS.olofshojdNew = { ...HOME, falls: SIDES.E, pitch: 1, highest: 4.8, felt: '#d8875e' }; // the two of about 2020: twice as deep, so their high edge is higher

const PORCH = '#8b98a4'; // the roof colour that only they have
// The two at the south-western corner, on the photo in that book: a band of windows in the concrete, under three floors of brick.
const BAND = [[1493, 2355], [1512.9, 2376.2], [1520.4, 2364.8]];
const CORNER = '#a4705c'; // the browner tiles of the bent one, off the aerial photo of 2025
const TALL = 110; // dm, measured: four floors
// Middle of each house on the map (x east, z south, metres) by the side its roof falls to, read off the heights of both eaves in the city's base map; a third number: its measured
// height in dm to its low eaves, where the map's is more than a metre off; a fourth: its floors.
const HOUSES = {
  New: [[1546, 2258, 103], [1544, 2213, 107]],
  E: [
    [1456, 2227], [1474, 2263], [1561, 2190], [1633, 2260], [1639, 2292], [1475, 2293], [1496, 2320], [1493, 2355], [1556, 2149],
    [1495, 2166], [1481, 2133], [1540, 2117, 93], [1470, 2107],
  ],
  W: [
    [1489, 2258], [1476, 2229], [1487, 2197], [1577, 2216, 103], [1581, 2185], [1624, 2202, 110], [1635, 2229, 112], [1575, 2249, 86, 3], [1595, 2306], [1581, 2277, 80, 3], [1542, 2306],
    [1520.4, 2364.8], [1601, 2338], [1612, 2365], [1658, 2322], [1658, 2288], [1653, 2260], [1606, 2168, 101], [1574, 2147, 94], [1510, 2159], [1498, 2130], [1557, 2113, 108], [1536, 2078],
  ],
  S: [
    [1505, 2210], [1536, 2172], [1623, 2313], [1512, 2290, 87], [1506, 2070, 97], [1477, 2081, 108],
  ],
  N: [
    [1512.9, 2376.2], [1526, 2337], [1639, 2354], [1514, 2108],
  ],
};

const vents = (...at) => ({ kind: 'stack', w: 0.35, d: 0.35, up: 0.6, col: '#6f655f', at });
const hatches = (...at) => ({ kind: 'pane', w: 1.1, d: 1.1, col: '#4a4644', at });
const lights = (...at) => ({ kind: 'box', w: 0.9, d: 2.6, col: '#a3adb5', at });
/** The step in the roof along the court, from a to b: a dark line. */
const step = ([ax, az], [bx, bz]) => ({ kind: 'pane', w: Math.hypot(bx - ax, bz - az), d: 0.3, col: '#6d4636', at: [(ax + bx) / 2, (az + bz) / 2] });
/** Small vents of sheet, roof windows and hatches, and the lights over the lower strip towards the court: rows for ../slope-works.js, off the city's aerial photo of 2025, places in metres (x east, z south). */
const TOPS = [
  // the four round the court
  [1512, 2290, [step([1496, 2295.6], [1529, 2285.6]), lights(1501.5, 2297, 1508.5, 2294.9, 1515.5, 2292.8, 1522, 2290.8, 1528.4, 2288.8), vents(1502, 2290, 1504, 2289.4, 1509, 2287.8, 1511, 2287.2, 1516, 2285.7, 1518, 2285.1, 1522.8, 2283.7, 1525, 2283)]],
  [1542, 2306, [step([1535.7, 2290.2], [1546.2, 2323.4]), lights(1534.2, 2295, 1536.3, 2301.8, 1538.4, 2308.6, 1540.5, 2315.6, 1542.5, 2322), vents(1540.6, 2294.6, 1541.2, 2296.4, 1542.6, 2301.4, 1543.2, 2303.2, 1544.7, 2308.2, 1545.3, 2310, 1546.8, 2315, 1547.4, 2316.8)]],
  [1526, 2337, [step([1509.2, 2341.2], [1542.7, 2331]), lights(1513.8, 2337.3, 1520.6, 2335.2, 1527.3, 2333.1, 1534.1, 2331, 1540, 2329.2), vents(1513.4, 2342.6, 1516.7, 2341.6, 1520, 2340.6, 1524.8, 2339.1, 1526.7, 2338.5, 1531.5, 2337, 1533.4, 2336.5, 1538.2, 2335), hatches(1518, 2343.4)]],
  [1496, 2320, [step([1492.2, 2303.2], [1502.7, 2337]), lights(1496.2, 2307, 1498.4, 2314, 1500.5, 2321, 1502.6, 2327.8, 1504.6, 2334.4), vents(1490.4, 2309.5, 1491, 2311.5, 1492.4, 2316.3, 1493, 2318.3, 1494.5, 2323, 1496.4, 2329.4, 1497.1, 2331.7), hatches(1497, 2336.4),
    { kind: 'stack', w: 0.9, d: 0.9, up: 1.4, at: [1493.4, 2326] }]],
  // two of the slabs along the street
  [1475, 2293, [hatches(1472.5, 2280.9, 1475, 2285.4, 1475.1, 2287.1, 1477.2, 2289.5, 1477, 2292, 1476.7, 2293.7, 1478, 2295.4, 1479.3, 2296.2, 1479.2, 2299, 1478.7, 2300.7, 1481.2, 2303.4, 1472.8, 2291.8, 1474, 2296.2)]],
  [1493, 2355, [hatches(1490.9, 2342.6, 1493.3, 2347.4, 1493, 2349.2, 1495, 2351.6, 1495, 2354.3, 1494.9, 2356.1, 1496, 2357.9, 1497.3, 2358.2, 1497.2, 2361.1, 1497, 2363, 1499, 2366, 1491.2, 2353.9, 1492.6, 2358.7)]],
];

export function settle(buildings) {
  const found = settleHouses(buildings, Object.entries(HOUSES).flatMap(([way, list]) => list.map(([x, z, h, floors]) => [x, z, `olofshojd${way}`, h, 1, undefined, floors])), LOOKS);
  for (const b of buildings) {
    // The roofs over the doors, two floors up, are blue-grey sheet (pipeline/krokslatt-north-porch-roofs.json).
    if (b.c === 'roof' && b.rc === PORCH) b.edge = '#6c7883';
    if (!LOOKS[b.look]) continue;
    b.clay = undefined; // the paler tiles of krokslatt-tiles.js begin in the middle of these houses
    const tops = houseAt(TOPS, b.r[0])?.[2];
    if (tops) { b.tops = tops; b.panes = ''; }
    b.e = b.h; // all measured at the eaves, see isMeasured()
    if (houseAt(BAND, b.r[0])) {
      b.look += 'Band'; b.f = 4;
      if (b.h > 100) b.rc = CORNER;
    } else if (LOOKS[`${b.look}Tall`] && b.h >= TALL) { b.look += 'Tall'; b.f = 4; }
  }
  return found;
}
