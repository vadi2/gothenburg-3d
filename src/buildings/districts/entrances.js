// Gives houses the doors that OpenStreetMap knows on their walls (pipeline/entrances.py), and those under the canopies of the city's base map (pipeline/canopy_doors.py); where neither has any, some are set by hand.
import CANOPY from './entrances-canopy.js';
import MAPPED from './entrances-mapped.js';
import { ringBounds } from '../../core/geo.js';
import { Grid } from '../../core/spatial.js';
import { inside } from '../shapes.js';

const NEAR = 0.8; // m between a mapped door and the wall
const UNDER = 4.5; // m: the nearest mapped door within this of a canopy is the door under it, and the canopy was measured
const SHORT = 5; // m of wall: a shorter one often has no room for a door. A house whose doors all are in such walls keeps the ones it had.
const LOW = 30; // dm: a house no higher than that has no room over a mapped door, and keeps its own
const NO_HOUSE = new Set(['garage', 'shed', 'service']); // these have doors or openings of their own kind
const TERRACES = new Set(['ltTerrace']); // a door may open onto these
const STAIRWELLS = new Set(['ltDark', 'ltDarkEast', 'ltDarkSouth', 'ltDarkSolar']); // slabs with a door in every stairwell, of which the map knows only those in one end
// [x, z] on a wall. Guesses, because nobody has mapped these: in the middle of the wall towards the street or the path, which the city's aerial photo of 2025 shows.
const BY_HAND = [
  [848.7, 2007.0], [1158.4, 1967.2], [1169.6, 1986.0], [889.5, 2091.6], [898.5, 2110.4], [907.6, 2129.2], // Gibraltargatan and Meijerbergsgatan
  [1206.7, 1667.5], [1211.5, 1682.1], [1215.4, 1694.1], // Eklandagatan 23 to 27, one for each of the three stairs that the roof shows
  [1225.8, 1729.5], [1232.7, 1750.9], // Eklandagatan 33, on a photo, and 35
  [776.0, 1739.0], [744.1, 1759.1], [659.5, 1581.6], [677.0, 1414.5], [744.0, 1447.5], [747.6, 1426.0], [684.5, 1402.0], // brick blocks in Nedre Johanneberg
  [551.6, 1800.2], [575.5, 1787.3], [627.8, 1770.2], // physics and the low wing behind it
  [621.1, 2266.7], [662.1, 2362.2], // the glazed passage through the school of architecture
  [139.6, 2322.6], [152.0, 2334.9], [152.0, 2352.2], // the house round a yard at Doktor Saléns gata: a guess, beside the balconies
  [144.0, 2394.1], [149.0, 2406.5], [156.9, 2422.7], [165.6, 2434.8], [176.3, 2445.4], // the brick row at Doktor Saléns gata, to the street: between its balconies
  [191.4, 2890.0], [212.9, 2918.3], [157.8, 2892.4], // the stair towers at Syster Estrids gata, and the western end of the northernmost slab
  [150.4, 2259.2], // the row of classrooms at Guldhedsskolan, to the school yard
  [2229.4, 3096.3], // the printing works on Grafiska vägen: the shop under the dark roof; the way in through the porch is part of features/landmarks/krokslatt-printers.js
  // Norra Guldheden, slabs with paths or porches along the south or west front, between the balconies of two homes where it has any
  [-141.5, 1860.5], [-132.1, 1875.1], [-170.5, 1817.1], [-161.4, 1830.8], [-87.9, 1911.0], [-72.3, 1916.8], [62.4, 1879.6], [75.8, 1885.7], [88.7, 1891.6], [13.7, 1855.4], [26.3, 1862.0],
  [-251.4, 1898.5], [-251.8, 1910.4], [-252.2, 1922.6], [-227.6, 1935.4], [-227.9, 1947.2], [-228.1, 1959.3], [-203.5, 1972.1], [-203.6, 1983.9], [-203.7, 1996.1],
  [-73.6, 1734.9], [-99.4, 1729.2], [-16.1, 1709.6], [-15.1, 1724.2], [2.4, 1768.8], [-11.6, 1774.3], [-50.5, 1952.7], // towers at Raketgatan and Reutersgatan: not where bays and balconies stand on the north side
  [1130.1, 2271.5], [1126.5, 2258.5], // the pavilions by the roundabout on Eklandagatan
  [1389.2, 1496.95], [1378.7, 1491.2], // the high shed at Södra vägen: to its yard and in the gable where no other shed stands (T65)
  [1825.6, 1884.9], // the stair tower at Vörtgatan, beside the footbridge
  // Krokslätt north of z 2300 (T65). The five slabs across the slope: a path runs along one long wall of each. One of them has a mapped door, and the others keep its distance from the corner.
  [1277.3, 2015.0], [1290.7, 2019.1], [1304.7, 2023.3],
  [1252.3, 2044.1], [1266.3, 2048.3], [1279.7, 2052.4], [1293.7, 2056.6],
  [1312.0, 2001.7], [1298.1, 1997.5], [1284.8, 1993.5], [1270.9, 1989.3],
  [1322.6, 1968.2], [1308.6, 1964.0], [1295.1, 1959.9], [1281.1, 1955.8],
  [1333.6, 1934.5], [1319.3, 1930.0], [1305.6, 1925.8], [1291.3, 1921.3],
  [1739.0, 2266.3], // the white house whose yard has a new shed at its door
  [1474.7, 1926.5], // Utlandagatan, behind the brick slab
  // Eklandagatan's rows, to the street and to the yard
  [1204.6, 1378.3], [1189.1, 1379.2], [1205.5, 1398.5], [1190.2, 1399.3], [1206.5, 1418.8], [1191.2, 1419.6], [1209.3, 1480.4], [1194.3, 1481.2],
  [1231.0, 1393.3], [1246.0, 1393.1], [1231.8, 1414.6], [1246.8, 1414.3], [1269.3, 1518.5], [1267.6, 1503.2], [1161.3, 1492.2], [1175.8, 1491.3],
  [1344.4, 1489.3], [1325.8, 1491.2], // beside the shop
  // Krokslätt (T53)
  [1699.9, 2444.0], [1704.2, 2463.7], [1708.1, 2482.0], // the long brick house's side to the drive
  [2005.1, 3154.0], // on the yard side, under the stairs' own roof
  [2042.9, 2807.5], // the northern one of the three black offices: its end towards Mölndalsvägen
  [1626.4, 3223.8], // the hut on Mäster Bengtsgatan, from its yard
  [1250.5, 3174.5], [1061.8, 3167.7], [1638.2, 3126.7], [1872.8, 2999.2], [1353.7, 2561.4], // villas: the free wall nearest to the street or the drive
  [3549.2, -789.8], [3742.0, -757.9], [3593.0, -570.8], [3577.6, -554.2], // villas in Kålltorp whose door opened onto a shed
  [3319.2, -699.3], [3334.2, -699.7], [3341.7, -700.0], [3346.4, -700.1], // a row in Härlanda (T74), under canopies too large and too high for canopy_doors.py to be sure of
  [3272.1, -624.5], // the white villa behind the slab in Härlanda: its side to the street; the canopy is over a door in its end
  [3139.6, -722.2], // flats in Härlanda, towards the street only: the door in the back opened onto a neighbour's fence
  [3463.0, -473.0], // at its steps and the gap in its fence
  [3873.0, -534.4], // the long flats behind the school: from the paved yard, not from the rock behind it
  [-2762.0, 1752.9], // the white house on Seglaregatan: behind the railing that the city's survey has at its wall
  [-3411.3, 1880.5], // Klippan's flats by the empty yard: from the lane, where no photo shows it; their gable is closed
  [158.3, 1336.7], [164.3, 1354.2], [170.5, 1372.1], [176.6, 1389.8], // Kapellgången, to the court: where the planted beds along the wall leave a gap
  [158.5, 1381.2], [163.9, 1396.9], // and to the lane, where the game had them
  [293.5, 1636.2], [305.9, 1655.3], [314.2, 1668.1], [326.5, 1687.1], [335.6, 1701.1], [346.3, 1717.6], [356.8, 1733.8], [271.3, 1654.9], // the yard between Landalagatan's two long houses: where its paths end, seven at the eastern house and one at the western
  [349.1, 1507.2], // the fish shop at Kapellplatsen, under its awning
  [614.4, 2558.2], // the care home on Doktor Allards gata, towards the turning place
  [-491.5, 2585.4], [-576.6, 2770.5], [-769.3, 2415.7], [-352.1, 2545.5], // Sahlgrenska: the first by the canopy towards the street, the others where the game had them, now on the ground
  // Free walls of houses whose door opened onto the next house or stood behind a hedge or a fence
  [433.9, 1740.8], [-336.8, 2479.9], [443.8, 2292.8], // the low wing at Hugo Grauers gata, Medicinarlängan, Furugatan
  [2476.3, 4140.3], [2482.4, 4103.9], // an office and a restaurant by the works in Mölndal
  [-609.8, 378.4], [-387.0, 587.0], // two houses by Kungshöjd: to Stora Badhusgatan and Arsenalsgatan, not above a wall that holds the ground
  [240.0, -1450.2], // the recycling hall on Ringön: beside the pallets that the aerial photo of 2025 shows along its wall, not behind them
  [-1532.5, 2314.0], [-1264.0, 2847.7], [609.7, 3681.9], // the house by the seals in the park, a villa at its southern edge, one by Toltorpsgatan
  [4230.7, -860.6], // the low hall behind the high one in Björkekärr: its real door is down in a pit that the game's ground does not have, so here it is where the ground is lowest
  // the roundhouse in Sävenäs: engine gates evenly along the inner walls, but not where a track ends: those gates are in features/turntable.js (their number is a guess: the walls lie in the shadow of the roof)
  [3076.4, -1988.6], [3080.4, -1987.5], [3084.6, -1986.8], [3088.9, -1986.9], [3093.2, -1987.3], [3097.2, -1988.2], [3101.3, -1990.0], [3105.3, -1992.2], [3108.6, -1994.8], [3111.6, -1997.6], [3114.3, -2000.9], [3116.5, -2004.4],
];

// Mapped doors the game can't have: in a wall too low for one on the ground (mapped-doors.js), and in a corner, of one house or between two, where it would open onto a wall or get one on either side.
const TOO_LOW = [[1212.7, 2180.1]], CORNER = [[1012.1, 2755], [432.9, 1752.4], [-340.1, 2482.3]];
// Mapped doors on a wall that a model stands before: landmarks/linsen.js has this one, 2 m further out.
const MODELLED = [[705.2, 2114.7]];
// Canopies in Härlanda where the wall stands behind what is built onto the house (harlanda-annexes.js).
const BUILT_OVER = [[3371.4, -983.1], [3218.9, -654.7]];
const DROPPED = [...TOO_LOW, ...CORNER, ...MODELLED, ...BUILT_OVER];

export const LOOKS = {};
export function settle(buildings) {
  const pairs = (lists) => Object.values(lists).flatMap((v) => v.flatMap((_, i) => (i % 2 ? [] : [[v[i] / 10, v[i + 1] / 10]])));
  const measured = pairs(CANOPY), mapped = new Set(pairs(MAPPED));
  for (const [x, z] of measured) {
    let twin = null, least = UNDER;
    for (const m of mapped) { const far = Math.hypot(m[0] - x, m[1] - z); if (far < least) { least = far; twin = m; } }
    mapped.delete(twin);
  }
  return giveDoors(buildings, [...mapped, ...measured, ...BY_HAND].flat());
}

/** `doors`: [x, z, x, z, ...] in metres, each on a wall. Every house that gets one has these doors and no others; as `field` 'pathDoors' only the walls that get one do, see path-doors.js (in the middle of a bay each, or with `b.exactDoors` where they are listed). `low`, `short`: other limits than LOW and SHORT. */
export function giveDoors(buildings, doors, field = 'doors', { low = LOW, short = SHORT } = {}) {
  let west = Infinity, east = -Infinity, north = Infinity, south = -Infinity;
  for (let i = 0; i < doors.length; i += 2) { west = Math.min(west, doors[i]); east = Math.max(east, doors[i]); north = Math.min(north, doors[i + 1]); south = Math.max(south, doors[i + 1]); }
  const reach = 200; // no house is longer than that
  const near = buildings.filter((b) => { const x = b.r[0][0] / 10, z = -b.r[0][1] / 10; return !b.mh && b.c !== 'roof' && !TERRACES.has(b.look) && x > west - reach && x < east + reach && z > north - reach && z < south + reach; });
  const BESIDE = NEAR * 20, boxes = new Grid(400); // dm: only the few houses beside a door are looked at closely
  for (const b of near) {
    const { minx, minz, maxx, maxz } = ringBounds(b.r[0]), box = [minx - BESIDE, minz - BESIDE, maxx + BESIDE, maxz + BESIDE]; // its z is y here
    boxes.insert({ b, box }, ...box);
  }
  const own = new Map(), room = new Map(); // for each house: its doors, and the longest wall that has one
  for (let i = 0; i < doors.length; i += 2) {
    if (DROPPED.some(([x, z]) => Math.hypot(x - doors[i], z - doors[i + 1]) < 0.5)) continue;
    const x = doors[i] * 10, y = -doors[i + 1] * 10;
    const beside = boxes.at(x, y).filter(({ box: [x0, y0, x1, y1] }) => x > x0 && x < x1 && y > y0 && y < y1).map(({ b }) => b);
    let best = null, house = null;
    for (const b of beside) for (const r of b.r) {
      const w = wallAt(r, x, y);
      if (w && (!best || w.far < best.far)) { best = w; house = b; }
    }
    // Houses stand on both sides of the wall: a door from one into the other, which nobody sees.
    if (!best || [-1, 1].every((side) => beside.some((b) => holds(b, best.x + best.nx * side * NEAR * 10, best.y + best.ny * side * NEAR * 10)))) continue;
    own.set(house, [...(own.get(house) ?? []), doors[i], doors[i + 1]]);
    room.set(house, Math.max(room.get(house) ?? 0, best.L));
  }
  for (const [b, list] of own) if (!NO_HOUSE.has(b.c) && !STAIRWELLS.has(b.look) && b.h > low && room.get(b) >= short) b[field] = list;
  return 0; // it sets no looks
}

const holds = (b, x, y) => b.r.every((r, q) => inside(r, x, y) === !q);

/** The wall of the ring `r` that a door at (x, y) stands in, both in decimetres: { far: how far off, more at a corner and beyond it; L: its length in metres; x, y: the place on it; nx, ny: across it }. Null if there is none. */
function wallAt(r, x, y) {
  let best = null;
  for (let i = 0; i < r.length; i += 2) {
    const k = (i + 2) % r.length, dx = r[k] - r[i], dy = r[k + 1] - r[i + 1], l = Math.hypot(dx, dy);
    if (!l) continue;
    const along = ((x - r[i]) * dx + (y - r[i + 1]) * dy) / (l * l), m = Math.min(1, Math.max(0, along));
    const px = r[i] + dx * m, py = r[i + 1] + dy * m, off = Math.hypot(px - x, py - y), far = off + (Math.min(along, 1 - along) * l > 3 ? 0 : NEAR * 5);
    if (off < NEAR * 10 && (!best || far < best.far)) best = { far, L: l / 10, x: px, y: py, nx: dy / l, ny: -dx / l };
  }
  return best;
}
